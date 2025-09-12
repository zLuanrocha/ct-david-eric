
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

interface Produto {
  id: string;
  nome: string;
  categoria: "Roupas" | "Acessórios" | "Suplementos";
  preco: number;
  estoque: number;
}

interface Venda {
  produto: string;
  quantidade: number;
  valor: number;
  data: string;
  cliente: string;
  formaPagamento: string;
}

const formSchema = z.object({
  produto: z.string().min(1, { message: "Produto é obrigatório." }),
  quantidade: z.coerce.number().min(1, { message: "Quantidade deve ser maior que zero." }),
  cliente: z.string().min(2, { message: "Nome do cliente é obrigatório." }),
  formaPagamento: z.string().min(1, { message: "Forma de pagamento é obrigatória." }),
  data: z.string().min(1, { message: "Data é obrigatória." })
});

type FormValues = z.infer<typeof formSchema>;

interface VendaFormProps {
  produtos: Produto[];
  onSubmit: (values: Venda) => void;
  onCancel: () => void;
}

export function VendaForm({ produtos, onSubmit, onCancel }: VendaFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      produto: '',
      quantidade: 1,
      cliente: '',
      formaPagamento: '',
      data: new Date().toISOString().split('T')[0]
    }
  });

  const watchedProduto = form.watch('produto');
  const watchedQuantidade = form.watch('quantidade');
  
  const produtoSelecionado = produtos.find(p => p.nome === watchedProduto);
  const valorTotal = produtoSelecionado ? produtoSelecionado.preco * watchedQuantidade : 0;

  const handleSubmit = (values: FormValues) => {
    const vendaData: Venda = {
      produto: values.produto,
      quantidade: values.quantidade,
      valor: valorTotal,
      data: values.data,
      cliente: values.cliente,
      formaPagamento: values.formaPagamento
    };
    
    onSubmit(vendaData);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="produto"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Produto</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um produto" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {produtos.filter(p => p.estoque > 0).map((produto) => (
                      <SelectItem key={produto.id} value={produto.nome}>
                        {produto.nome} - R$ {produto.preco.toFixed(2)} (Est: {produto.estoque})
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
            name="quantidade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantidade</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    type="number" 
                    min="1"
                    max={produtoSelecionado?.estoque || 1}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="cliente"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cliente</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Nome do cliente" />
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
          
          <FormField
            control={form.control}
            name="data"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data da Venda</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        {produtoSelecionado && (
          <div className="bg-ctdavid-black/30 p-4 rounded-md">
            <div className="flex justify-between items-center">
              <span className="text-ctdavid-light-gray">Valor unitário:</span>
              <span className="text-ctdavid-white">R$ {produtoSelecionado.preco.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-ctdavid-light-gray">Quantidade:</span>
              <span className="text-ctdavid-white">{watchedQuantidade}</span>
            </div>
            <div className="flex justify-between items-center font-semibold text-lg">
              <span className="text-ctdavid-white">Valor Total:</span>
              <span className="text-ctdavid-red">R$ {valorTotal.toFixed(2)}</span>
            </div>
          </div>
        )}
        
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onCancel} type="button">
            Cancelar
          </Button>
          <Button type="submit" className="bg-ctdavid-red hover:bg-ctdavid-red/90">
            Registrar Venda
          </Button>
        </div>
      </form>
    </Form>
  );
}
