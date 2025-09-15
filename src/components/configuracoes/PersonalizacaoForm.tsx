
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { IdentitySection } from "./IdentitySection";
import { supabase } from "@/integrations/supabase/client";

const formSchema = z.object({
  nomeCT: z.string().min(2, { message: "Nome do CT deve ter pelo menos 2 caracteres." }),
});

const defaultValues = {
  nomeCT: "CT David Eric"
};

type FormValues = z.infer<typeof formSchema>;

interface PersonalizacaoConfig {
  nomeCT: string;
  logo?: string;
}

export function PersonalizacaoForm() {
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [config, setConfig] = useState<PersonalizacaoConfig>({ nomeCT: "CT David Eric" });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues
  });

  // Carregar configurações do Supabase
  useEffect(() => {
    loadConfiguracoes();
  }, []);

  const loadConfiguracoes = async () => {
    try {
      const { data, error } = await supabase
        .from('configuracoes')
        .select('*')
        .eq('id_ct', 'default')
        .single();
      
      if (error && error.code !== 'PGRST116') {
        throw error;
      }
      
      if (data) {
        const loadedConfig = {
          nomeCT: data.nome_ct,
          logo: data.logo || undefined
        };
        setConfig(loadedConfig);
        setLogoPreview(data.logo);
        form.reset({ nomeCT: data.nome_ct || "CT David Eric" });
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  };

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

  const handleSubmit = async (values: FormValues) => {
    setLoading(true);
    try {
      const newConfig: PersonalizacaoConfig = {
        nomeCT: values.nomeCT,
        logo: logoPreview || undefined,
      };

      // Salvar no Supabase
      const { error } = await supabase
        .from('configuracoes')
        .upsert({
          nome_ct: values.nomeCT,
          logo: logoPreview,
          id_ct: 'default'
        });

      if (error) throw error;

      setConfig(newConfig);

      // Disparar evento para atualizar outros componentes
      window.dispatchEvent(new CustomEvent('themeUpdated', { detail: newConfig }));

      toast({
        title: "Configurações salvas",
        description: "As configurações foram salvas com sucesso.",
      });
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      toast({
        title: "Erro",
        description: "Erro ao salvar configurações.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetToDefault = async () => {
    try {
      const defaultConfig = { nomeCT: "CT David Eric" };
      
      const { error } = await supabase
        .from('configuracoes')
        .upsert({
          nome_ct: defaultConfig.nomeCT,
          logo: null,
          id_ct: 'default'
        });

      if (error) throw error;

      form.reset(defaultConfig);
      setLogoPreview(null);
      setConfig(defaultConfig);
      
      window.dispatchEvent(new CustomEvent('themeUpdated', { detail: defaultConfig }));
      
      toast({
        title: "Configurações resetadas",
        description: "As configurações foram restauradas para o padrão.",
      });
    } catch (error) {
      console.error('Erro ao resetar configurações:', error);
      toast({
        title: "Erro",
        description: "Erro ao resetar configurações.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-ctdavid-white">Identidade do CT</h3>
          <p className="text-sm text-ctdavid-light-gray">Configure a identidade visual do seu CT</p>
        </div>
        <Button
          variant="outline"
          onClick={resetToDefault}
          className="text-ctdavid-light-gray border-ctdavid-gray/20"
          disabled={loading}
        >
          Restaurar Padrão
        </Button>
      </div>

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <IdentitySection 
          register={form.register as any}
          errors={form.formState.errors}
          logoPreview={logoPreview}
          onLogoUpload={handleLogoUpload}
        />

        <div className="flex justify-end">
          <Button
            type="submit"
            className="bg-ctdavid-red hover:bg-ctdavid-red/90 text-white"
            disabled={loading}
          >
            {loading ? "Salvando..." : "Salvar Configurações"}
          </Button>
        </div>
      </form>
    </div>
  );
}
