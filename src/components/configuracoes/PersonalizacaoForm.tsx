
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { FormValues, PersonalizacaoConfig, defaultConfig, formSchema } from "@/types/personalizacao";
import { applyTheme } from "@/utils/themeUtils";
import { IdentitySection } from "./IdentitySection";
import { PrimaryColorsSection } from "./PrimaryColorsSection";
import { FontColorsSection } from "./FontColorsSection";

export function PersonalizacaoForm() {
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [config, setConfig] = useState<PersonalizacaoConfig>(defaultConfig);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nomeCT: config.nomeCT,
      corPrincipal: config.corPrincipal,
      corSecundaria: config.corSecundaria,
      corTerciaria: config.corTerciaria,
      corFontePrincipal: config.corFontePrincipal,
      corFonteSecundaria: config.corFonteSecundaria,
    }
  });

  // Carregar configurações salvas ao montar o componente
  useEffect(() => {
    const savedConfig = localStorage.getItem('ctPersonalizacao');
    if (savedConfig) {
      const parsedConfig = JSON.parse(savedConfig);
      const fullConfig = { ...defaultConfig, ...parsedConfig };
      setConfig(fullConfig);
      setLogoPreview(fullConfig.logo || null);
      
      // Atualizar valores do formulário
      form.reset({
        nomeCT: fullConfig.nomeCT,
        corPrincipal: fullConfig.corPrincipal,
        corSecundaria: fullConfig.corSecundaria,
        corTerciaria: fullConfig.corTerciaria,
        corFontePrincipal: fullConfig.corFontePrincipal,
        corFonteSecundaria: fullConfig.corFonteSecundaria,
      });
    }
  }, [form]);

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setLogoPreview(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (values: FormValues) => {
    const newConfig: PersonalizacaoConfig = {
      nomeCT: values.nomeCT,
      corPrincipal: values.corPrincipal,
      corSecundaria: values.corSecundaria,
      corTerciaria: values.corTerciaria,
      corFontePrincipal: values.corFontePrincipal,
      corFonteSecundaria: values.corFonteSecundaria,
      logo: logoPreview || undefined,
    };

    // Salvar no localStorage
    localStorage.setItem('ctPersonalizacao', JSON.stringify(newConfig));
    setConfig(newConfig);

    // Aplicar tema imediatamente
    applyTheme(values, logoPreview || undefined);

    toast({
      title: "Personalização salva",
      description: "As configurações visuais foram aplicadas com sucesso.",
    });
  };

  const resetToDefault = () => {
    form.reset(defaultConfig);
    setLogoPreview(null);
    localStorage.removeItem('ctPersonalizacao');
    setConfig(defaultConfig);
    applyTheme(defaultConfig);
    
    toast({
      title: "Configurações resetadas",
      description: "As configurações visuais foram restauradas para o padrão.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-ctdavid-white">Personalização Visual</h3>
          <p className="text-sm text-ctdavid-light-gray">Configure a aparência do sistema</p>
        </div>
        <Button
          variant="outline"
          onClick={resetToDefault}
          className="text-ctdavid-light-gray border-ctdavid-gray/20"
        >
          Restaurar Padrão
        </Button>
      </div>

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <IdentitySection 
          register={form.register}
          errors={form.formState.errors}
          logoPreview={logoPreview}
          onLogoUpload={handleLogoUpload}
        />

        <PrimaryColorsSection register={form.register} />

        <FontColorsSection register={form.register} />

        <div className="flex justify-end">
          <Button
            type="submit"
            className="bg-ctdavid-red hover:bg-ctdavid-red/90 text-white"
          >
            Salvar Personalização
          </Button>
        </div>
      </form>
    </div>
  );
}
