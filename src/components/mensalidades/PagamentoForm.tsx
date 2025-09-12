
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
import { Aluno } from "@/types";

const formSchema = z.object({
  alunoId: z.string().min(1, { message: "Aluno é obrigatório." }),
  mes: z.coerce.number().min(1).max(12, { message: "Mês deve estar entre 1 e 12." }),
  ano: z.coerce.number().min(2020, { message: "Ano deve ser válido." }),
  valor: z.coerce.number().min(0, { message: "Valor deve ser maior que zero." }),
  desconto: z.coerce.number().min(0).optional(),
  formaPagamento: z.string().min(1, { message: "Forma de pagamento é obrigatória." }),
});

type FormValues = z.infer<typeof formSchema>;

interface PagamentoData {
  alunoId: string;
  mes: number;
  ano: number;
  valor: number;
  desconto?: number;
  valorFinal: number;
  formaPagamento: string;
}

interface PagamentoFormProps {
  alunos: Aluno[];
  onSubmit: (values: PagamentoData) => void;
  onCancel: () => void;
}

export function PagamentoForm({ alunos, onSubmit, onCancel }: PagamentoFormProps) {
  const currentDate = new Date();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      alunoId: '',
      mes: currentDate.getMonth() + 1,
      ano: currentDate.getFullYear(),
      valor: 0,
      desconto: 0,
      formaPagamento: '',
    }
  });

  const watchedValues = form.watch(['valor', 'desconto']);
  const valorFinal = (watchedValues[0] || 0) - (watchedValues[1] || 0);

  const handleSubmit = (values: FormValues) => {
    const pagamentoData: PagamentoData = {
      alunoId: values.alunoId,
      mes: values.mes,
      ano: values.ano,
      valor: values.valor,
      desconto: values.desconto,
      valorFinal: valorFinal,
      formaPagamento: values.formaPagamento
    };
    
    onSubmit(pagamentoData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="alunoId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Aluno</FormLabel>
                <Select onValueChange={(value) => {
                  field.onChange(value);
                  const aluno = alunos.find(a => a.id === value);
                  if (aluno) {
                    form.setValue('valor', aluno.valorMensalidade);
                  }
                }} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um aluno" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {alunos.filter(a => a.status === 'Ativo').map((aluno) => (
                      <SelectItem key={aluno.id} value={aluno.id}>
                        {aluno.nome} - R$ {aluno.valorMensalidade.toFixed(2)}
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
            name="mes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mês</FormLabel>
                <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString()}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o mês" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => (
                      <SelectItem key={i + 1} value={(i + 1).toString()}>
                        {new Date(0, i).toLocaleString('pt-BR', { month: 'long' })}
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
            name="ano"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ano</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    type="number" 
                    min="2020"
                    max="2030"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="valor"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor Original (R$)</FormLabel>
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
            name="desconto"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Desconto (R$)</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    type="number" 
                    min="0" 
                    step="0.01"
                    placeholder="0.00"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="formaPagamento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Forma de Pagamento</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a forma de pagamento" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="PIX">PIX</SelectItem>
                    <SelectItem value="Dinheiro">Dinheiro</SelectItem>
                    <SelectItem value="Cartão">Cartão</SelectItem>
                    <SelectItem value="Transferência">Transferência</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="bg-ctdavid-black/30 p-4 rounded-md">
          <div className="text-lg font-semibold text-ctdavid-white">
            Valor Final: R$ {valorFinal.toFixed(2)}
          </div>
        </div>
        
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onCancel} type="button">
            Cancelar
          </Button>
          <Button type="submit" className="bg-ctdavid-red hover:bg-ctdavid-red/90">
            Registrar Pagamento
          </Button>
        </div>
      </form>
    </Form>
  );
}
