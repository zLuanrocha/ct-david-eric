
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
import { Aluno, Professor, Turma } from "@/types";

const formSchema = z.object({
  nome: z.string().min(2, { message: "Nome deve ter pelo menos 2 caracteres." }),
  dataNascimento: z.string().optional(),
  dataMatricula: z.string().min(1, { message: "Data de matrícula é obrigatória." }),
  professorId: z.string().min(1, { message: "Professor é obrigatório." }),
  turmaId: z.string().min(1, { message: "Turma é obrigatória." }),
  valorMensalidade: z.coerce.number().min(0, { message: "Valor deve ser maior que zero." }),
  email: z.string().email({ message: "Email inválido." }).optional().or(z.literal("")),
  telefone: z.string().optional(),
  graduacao: z.string().optional(),
  status: z.enum(["Ativo", "Inativo"]),
  dataInativacao: z.string().optional(),
  dataRetornoAtivo: z.string().optional()
});

type FormValues = z.infer<typeof formSchema>;

interface AlunoFormProps {
  initialData?: Aluno;
  professores: Professor[];
  turmas: Turma[];
  onSubmit: (values: Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'>) => void;
  onCancel: () => void;
}

export function AlunoForm({ initialData, professores, turmas, onSubmit, onCancel }: AlunoFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: initialData?.nome || '',
      dataNascimento: initialData?.dataNascimento || '',
      dataMatricula: initialData?.dataMatricula || new Date().toISOString().split('T')[0],
      professorId: initialData?.professorId || '',
      turmaId: initialData?.turmaId || '',
      valorMensalidade: initialData?.valorMensalidade || 120,
      email: initialData?.email || '',
      telefone: initialData?.telefone || '',
      graduacao: initialData?.graduacao || '',
      status: initialData?.status || 'Ativo',
      dataInativacao: initialData?.dataInativacao || '',
      dataRetornoAtivo: initialData?.dataRetornoAtivo || ''
    },
    mode: 'all', // Validação contínua em todos os eventos (change, blur, submit)
    shouldUnregister: false, // Mantém os valores dos campos mesmo quando não são renderizados
    shouldFocusError: true
  });

  // Auto-preencher professor quando turma for selecionada
  const handleTurmaChange = (turmaId: string) => {
    const turma = turmas.find(t => t.id === turmaId);
    if (turma) {
      // Se a turma tem múltiplos professores, usa o primeiro
      const professorId = turma.professoresIds?.[0] || turma.professorId;
      if (professorId) {
        form.setValue('professorId', professorId);
      }
    }
    form.setValue('turmaId', turmaId);
  };

  const handleSubmit = (values: FormValues) => {
    const professor = professores.find(p => p.id === values.professorId);
    const turma = turmas.find(t => t.id === values.turmaId);
    
    // Obter nomes dos professores da turma
    const professoresNomes = turma?.professoresNomes || (turma?.professorNome ? [turma.professorNome] : []);
    
    const alunoData: Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'> = {
      nome: values.nome,
      dataNascimento: values.dataNascimento,
      dataMatricula: values.dataMatricula,
      professorId: values.professorId,
      professorNome: professor?.nome,
      professoresNomes: professoresNomes,
      turmaId: values.turmaId,
      turmaNome: turma?.nome,
      valorMensalidade: values.valorMensalidade,
      email: values.email || undefined,
      telefone: values.telefone || undefined,
      graduacao: values.graduacao || undefined,
      status: values.status,
      dataInativacao: values.dataInativacao || undefined,
      dataRetornoAtivo: values.dataRetornoAtivo || undefined
    };
    
    onSubmit(alunoData);
  };

  // Observa mudanças no status para mostrar/ocultar campos de data
  const watchStatus = form.watch('status');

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
            name="dataNascimento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de Nascimento (opcional)</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="dataMatricula"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de Matrícula</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="professorId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Professor</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um professor" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {professores.filter(p => p.status === 'Ativo').map((professor) => (
                      <SelectItem key={professor.id} value={professor.id}>
                        {professor.nome} - {professor.especialidade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="turmaId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Turma</FormLabel>
                <Select onValueChange={handleTurmaChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma turma" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {turmas.map((turma) => {
                      const professoresDisplay = turma.professoresNomes?.length 
                        ? turma.professoresNomes.join(' e ')
                        : turma.professorNome;
                      return (
                        <SelectItem key={turma.id} value={turma.id}>
                          {turma.nome} - {turma.horario} ({professoresDisplay})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="valorMensalidade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor da Mensalidade (R$)</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    type="number" 
                    min="0" 
                    step="0.01"
                    placeholder="120.00"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status" />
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
          
          {watchStatus === 'Inativo' && (
            <FormField
              control={form.control}
              name="dataInativacao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Inativação</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          
          {watchStatus === 'Ativo' && initialData?.status === 'Inativo' && (
            <FormField
              control={form.control}
              name="dataRetornoAtivo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Retorno (Reativação)</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>E-mail (opcional)</FormLabel>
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
                <FormLabel>Telefone (opcional)</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="(11) 99999-9999" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="graduacao"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Graduação (opcional)</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Ex: Kyu 1, Dan 2, etc." />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onCancel} type="button">
            Cancelar
          </Button>
          <Button type="submit" className="bg-ctdavid-red hover:bg-ctdavid-red/90">
            {initialData ? 'Atualizar' : 'Cadastrar Aluno'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
