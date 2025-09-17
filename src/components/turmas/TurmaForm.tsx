
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Turma, Professor } from "@/types";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

const formSchema = z.object({
  nome: z.string().min(2, { message: "Nome deve ter pelo menos 2 caracteres." }),
  professoresIds: z.array(z.string()).min(1, { message: "Selecione pelo menos um professor." }),
  dias: z.array(z.string()).min(1, { message: "Selecione pelo menos um dia." }),
  horario: z.string().min(1, { message: "Horário é obrigatório." }),
  nivel: z.enum(["Iniciante", "Intermediário", "Avançado"]),
  capacidadeMaxima: z.coerce.number().min(1, { message: "Capacidade deve ser maior que zero." })
});

type FormValues = z.infer<typeof formSchema>;

interface TurmaFormProps {
  initialData?: Turma;
  professores: Professor[];
  onSubmit: (values: Omit<Turma, 'id' | 'id_ct'>) => void;
  onCancel: () => void;
}

const diasSemana = [
  "Segunda-feira",
  "Terça-feira", 
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo"
];

export function TurmaForm({ initialData, professores, onSubmit, onCancel }: TurmaFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: initialData?.nome || '',
      professoresIds: initialData?.professoresIds || (initialData?.professorId ? [initialData.professorId] : []),
      dias: initialData?.dias || [],
      horario: initialData?.horario || '',
      nivel: initialData?.nivel || 'Iniciante',
      capacidadeMaxima: initialData?.capacidadeMaxima || 20
    }
  });

  const handleSubmit = (values: FormValues) => {
    const professoresSelecionados = professores.filter(p => values.professoresIds.includes(p.id));
    const turmaData: Omit<Turma, 'id' | 'id_ct'> = {
      nome: values.nome,
      professorId: values.professoresIds[0], // Para compatibilidade
      professorNome: professoresSelecionados[0]?.nome,
      professoresIds: values.professoresIds,
      professoresNomes: professoresSelecionados.map(p => p.nome),
      dias: values.dias,
      horario: values.horario,
      nivel: values.nivel,
      capacidadeMaxima: values.capacidadeMaxima
    };
    onSubmit(turmaData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="nome"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome da Turma</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Ex: Muay Thai Manhã" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="professoresIds"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Professores</FormLabel>
                <div className="space-y-2">
                  <Select 
                    onValueChange={(value) => {
                      if (!field.value.includes(value)) {
                        field.onChange([...field.value, value]);
                      }
                    }}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Adicionar professor" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {professores
                        .filter(p => p.status === 'Ativo' && !field.value.includes(p.id))
                        .map((professor) => (
                          <SelectItem key={professor.id} value={professor.id}>
                            {professor.nome} - {professor.especialidade}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  
                  {field.value.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {field.value.map((professorId) => {
                        const professor = professores.find(p => p.id === professorId);
                        return (
                          <Badge key={professorId} variant="secondary" className="flex items-center gap-1">
                            {professor?.nome}
                            <X 
                              className="h-3 w-3 cursor-pointer" 
                              onClick={() => {
                                field.onChange(field.value.filter(id => id !== professorId));
                              }}
                            />
                          </Badge>
                        );
                      })}
                    </div>
                  )}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="horario"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Horário</FormLabel>
                <FormControl>
                  <Input {...field} type="time" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="nivel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nível</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o nível" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Iniciante">Iniciante</SelectItem>
                    <SelectItem value="Intermediário">Intermediário</SelectItem>
                    <SelectItem value="Avançado">Avançado</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="capacidadeMaxima"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Capacidade Máxima</FormLabel>
                <FormControl>
                  <Input {...field} type="number" min="1" placeholder="20" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="dias"
          render={() => (
            <FormItem>
              <FormLabel>Dias da Semana</FormLabel>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {diasSemana.map((dia) => (
                  <FormField
                    key={dia}
                    control={form.control}
                    name="dias"
                    render={({ field }) => {
                      return (
                        <FormItem
                          key={dia}
                          className="flex flex-row items-start space-x-3 space-y-0"
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(dia)}
                              onCheckedChange={(checked) => {
                                return checked
                                  ? field.onChange([...field.value, dia])
                                  : field.onChange(
                                      field.value?.filter((value) => value !== dia)
                                    );
                              }}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal">
                            {dia}
                          </FormLabel>
                        </FormItem>
                      );
                    }}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onCancel} type="button">
            Cancelar
          </Button>
          <Button type="submit" className="bg-ctdavid-red hover:bg-ctdavid-red/90">
            {initialData ? 'Atualizar' : 'Criar Turma'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
