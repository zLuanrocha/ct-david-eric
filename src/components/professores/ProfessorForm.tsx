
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
import { Professor } from "@/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = z.object({
  nome: z.string().min(2, { message: "Nome deve ter pelo menos 2 caracteres." }),
  email: z.string().email({ message: "Email inválido." }),
  telefone: z.string().min(10, { message: "Telefone deve ter pelo menos 10 dígitos." }),
  especialidade: z.string().min(1, { message: "Especialidade é obrigatória." }),
  percentual: z.coerce.number().min(0).max(100),
  dataContratacao: z.string(),
  status: z.enum(["Ativo", "Inativo"])
});

type FormValues = z.infer<typeof formSchema>;

interface ProfessorFormProps {
  initialData?: Professor;
  onSubmit: (values: Omit<Professor, 'id' | 'id_ct' | 'turmas'>) => void;
  onCancel: () => void;
}

export function ProfessorForm({ initialData, onSubmit, onCancel }: ProfessorFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: initialData?.nome || '',
      email: initialData?.email || '',
      telefone: initialData?.telefone || '',
      especialidade: initialData?.especialidade || '',
      percentual: initialData?.percentual || 30,
      dataContratacao: initialData?.dataContratacao || new Date().toISOString().split('T')[0],
      status: initialData?.status || 'Ativo'
    }
  });

  const handleSubmit = (values: FormValues) => {
    const professorData: Omit<Professor, 'id' | 'id_ct' | 'turmas'> = {
      nome: values.nome,
      email: values.email,
      telefone: values.telefone,
      especialidade: values.especialidade,
      percentual: values.percentual,
      dataContratacao: values.dataContratacao,
      status: values.status
    };
    onSubmit(professorData);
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
                <FormLabel>Nome Completo</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Digite o nome completo" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-mail</FormLabel>
                <FormControl>
                  <Input {...field} type="email" placeholder="email@exemplo.com" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="telefone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="(11) 99999-9999" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="especialidade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Especialidade</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Ex: Muay Thai, Jiu-Jitsu, MMA" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="percentual"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Percentual de Comissão (%)</FormLabel>
                <FormControl>
                  <Input type="number" min="0" max="100" step="1" {...field} placeholder="30" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="dataContratacao"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de Contratação</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Status</FormLabel>
                <Select 
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Ativo">Ativo</SelectItem>
                    <SelectItem value="Inativo">Inativo</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onCancel} type="button">
            Cancelar
          </Button>
          <Button type="submit" className="bg-ctdavid-red hover:bg-ctdavid-red/90">
            {initialData ? 'Atualizar Professor' : 'Cadastrar Professor'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
