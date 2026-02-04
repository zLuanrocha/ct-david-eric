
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
import { Mensalidade } from "@/types";

const formSchema = z.object({
  valor: z.coerce.number().min(0, { message: "Valor deve ser maior que zero." }),
  desconto: z.coerce.number().min(0).optional(),
  statusPagamento: z.enum(["Pago", "Pendente", "Atrasado"]),
  dataPagamento: z.string().optional(),
  dataVencimento: z.string().min(1, { message: "Data de vencimento é obrigatória." }),
  formaPagamento: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface EditarMensalidadeFormProps {
  mensalidade: Mensalidade;
  onSubmit: (values: Partial<Mensalidade>) => void;
  onCancel: () => void;
}

export function EditarMensalidadeForm({ mensalidade, onSubmit, onCancel }: EditarMensalidadeFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      valor: mensalidade.valor,
      desconto: mensalidade.desconto || 0,
      statusPagamento: mensalidade.statusPagamento,
      dataPagamento: mensalidade.dataPagamento || '',
      dataVencimento: mensalidade.dataVencimento,
      formaPagamento: mensalidade.formaPagamento || '',
    }
  });

  const watchedValues = form.watch(['valor', 'desconto']);
  const valorFinal = (watchedValues[0] || 0) - (watchedValues[1] || 0);

  const handleSubmit = (values: FormValues) => {
    // Extrai mês e ano da nova data de vencimento
    const dataVencimentoDate = new Date(values.dataVencimento + 'T00:00:00');
    const novoMes = dataVencimentoDate.getMonth() + 1; // getMonth() retorna 0-11
    const novoAno = dataVencimentoDate.getFullYear();

    const updatedData: Partial<Mensalidade> = {
      valor: values.valor,
      desconto: values.desconto,
      valorFinal: valorFinal,
      statusPagamento: values.statusPagamento,
      dataVencimento: values.dataVencimento,
      mes: novoMes,
      ano: novoAno,
    };

    if (values.statusPagamento === 'Pago') {
      updatedData.dataPagamento = values.dataPagamento || new Date().toISOString().split('T')[0];
      updatedData.formaPagamento = values.formaPagamento;
    } else {
      updatedData.dataPagamento = undefined;
      updatedData.formaPagamento = undefined;
    }
    
    onSubmit(updatedData);
  };

  const statusPagamento = form.watch('statusPagamento');

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="bg-ctdavid-black/30 p-4 rounded-md mb-4">
          <h4 className="font-medium text-ctdavid-white mb-2">
            Editando mensalidade de: {mensalidade.alunoNome}
          </h4>
          <p className="text-sm text-ctdavid-light-gray">
            Referência: {mensalidade.mes}/{mensalidade.ano}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            name="statusPagamento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status do Pagamento</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Pago">Pago</SelectItem>
                    <SelectItem value="Pendente">Pendente</SelectItem>
                    <SelectItem value="Atrasado">Atrasado</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="dataVencimento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data de Vencimento</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          {statusPagamento === 'Pago' && (
            <>
              <FormField
                control={form.control}
                name="dataPagamento"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data do Pagamento</FormLabel>
                    <FormControl>
                      <Input {...field} type="date" />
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
                    <Select onValueChange={field.onChange} value={field.value}>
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
            </>
          )}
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
            Atualizar Mensalidade
          </Button>
        </div>
      </form>
    </Form>
  );
}
