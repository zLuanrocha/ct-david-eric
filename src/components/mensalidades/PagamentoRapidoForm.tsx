
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { User, Calendar, DollarSign, CreditCard } from "lucide-react";
import { Aluno } from "@/types";

const formSchema = z.object({
  mes: z.coerce.number().min(1).max(12),
  ano: z.coerce.number().min(2020),
  valor: z.coerce.number().min(0),
  desconto: z.coerce.number().min(0).optional(),
  formaPagamento: z.string().min(1, { message: "Forma de pagamento é obrigatória." }),
});

type FormValues = z.infer<typeof formSchema>;

interface PagamentoRapidoFormProps {
  aluno: Aluno;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export function PagamentoRapidoForm({ aluno, onSubmit, onCancel }: PagamentoRapidoFormProps) {
  const currentDate = new Date();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mes: currentDate.getMonth() + 1,
      ano: currentDate.getFullYear(),
      valor: aluno.valorMensalidade,
      desconto: 0,
      formaPagamento: '',
    }
  });

  const watchedValues = form.watch(['valor', 'desconto']);
  const valorFinal = (watchedValues[0] || 0) - (watchedValues[1] || 0);

  const handleSubmit = (values: FormValues) => {
    const pagamentoData = {
      alunoId: aluno.id,
      mes: values.mes,
      ano: values.ano,
      valor: values.valor,
      desconto: values.desconto,
      valorFinal: valorFinal,
      formaPagamento: values.formaPagamento
    };
    
    onSubmit(pagamentoData);
  };

  const mesNome = new Date(0, form.watch('mes') - 1).toLocaleString('pt-BR', { month: 'long' });

  return (
    <Card className="bg-ctdavid-black/50 border-ctdavid-gray/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-ctdavid-white">
          <CreditCard className="h-5 w-5 text-ctdavid-red" />
          Registrar Pagamento - Modo Rápido
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Informações do Aluno */}
        <div className="bg-ctdavid-gray/10 p-4 rounded-md mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-ctdavid-light-gray" />
              <span className="font-medium text-ctdavid-white">{aluno.nome}</span>
            </div>
            <Badge variant="outline" className="bg-green-500/20 text-green-500 border-green-500/30">
              {aluno.status}
            </Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-ctdavid-light-gray">Turma: </span>
              <span className="text-ctdavid-white">{aluno.turmaNome}</span>
            </div>
            <div>
              <span className="text-ctdavid-light-gray">Professor: </span>
              <span className="text-ctdavid-white">{aluno.professorNome}</span>
            </div>
            <div>
              <span className="text-ctdavid-light-gray">Mensalidade: </span>
              <span className="text-ctdavid-white font-medium">R$ {aluno.valorMensalidade.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-ctdavid-light-gray">Cadastro: </span>
              <span className="text-ctdavid-white">{new Date(aluno.dataCadastro).toLocaleDateString('pt-BR')}</span>
            </div>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="mes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-ctdavid-white">Mês</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString()}>
                      <FormControl>
                        <SelectTrigger className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white">
                          <SelectValue placeholder="Selecione o mês" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-ctdavid-black border-ctdavid-gray/20">
                        {Array.from({ length: 12 }, (_, i) => (
                          <SelectItem key={i + 1} value={(i + 1).toString()} className="text-ctdavid-white hover:bg-ctdavid-gray/20">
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
                    <FormLabel className="text-ctdavid-white">Ano</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number" 
                        min="2020"
                        max="2030"
                        className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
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
                    <FormLabel className="text-ctdavid-white">Valor Original (R$)</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number" 
                        min="0" 
                        step="0.01"
                        className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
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
                    <FormLabel className="text-ctdavid-white">Desconto (R$)</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        type="number" 
                        min="0" 
                        step="0.01"
                        placeholder="0.00"
                        className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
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
                  <FormItem className="md:col-span-2">
                    <FormLabel className="text-ctdavid-white">Forma de Pagamento</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white">
                          <SelectValue placeholder="Selecione a forma de pagamento" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-ctdavid-black border-ctdavid-gray/20">
                        <SelectItem value="PIX" className="text-ctdavid-white hover:bg-ctdavid-gray/20">PIX</SelectItem>
                        <SelectItem value="Dinheiro" className="text-ctdavid-white hover:bg-ctdavid-gray/20">Dinheiro</SelectItem>
                        <SelectItem value="Cartão" className="text-ctdavid-white hover:bg-ctdavid-gray/20">Cartão</SelectItem>
                        <SelectItem value="Transferência" className="text-ctdavid-white hover:bg-ctdavid-gray/20">Transferência</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            {/* Resumo do Pagamento */}
            <div className="bg-gradient-to-r from-ctdavid-red/20 to-ctdavid-red/10 p-4 rounded-md border border-ctdavid-red/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-ctdavid-light-gray">Referência:</span>
                <span className="text-ctdavid-white font-medium">{mesNome} / {form.watch('ano')}</span>
              </div>
              <div className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-ctdavid-red" />
                  <span className="text-ctdavid-white font-semibold">Valor Final:</span>
                </div>
                <span className="text-ctdavid-white font-bold text-xl">R$ {valorFinal.toFixed(2)}</span>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={onCancel} type="button" className="border-ctdavid-gray/30 text-ctdavid-light-gray hover:bg-ctdavid-gray/20">
                Cancelar
              </Button>
              <Button type="submit" className="bg-ctdavid-red hover:bg-ctdavid-red/90 text-white px-6">
                <DollarSign className="mr-2 h-4 w-4" />
                Confirmar Pagamento
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
