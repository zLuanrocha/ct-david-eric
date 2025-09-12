
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Professor } from "@/types";
import { Trash2, Plus } from "lucide-react";

interface Lancamento {
  id: string;
  professorId: string;
  tipo: "receita" | "desconto";
  descricao: string;
  valor: number;
  data: string;
}

const formSchema = z.object({
  professorId: z.string().min(1, { message: "Professor é obrigatório." }),
  tipo: z.enum(["receita", "desconto"]),
  descricao: z.string().min(1, { message: "Descrição é obrigatória." }),
  valor: z.coerce.number().min(0.01, { message: "Valor deve ser maior que zero." }),
  data: z.string().min(1, { message: "Data é obrigatória." })
});

type FormValues = z.infer<typeof formSchema>;

interface LancamentoValoresProps {
  professors: Professor[];
  lancamentos: Lancamento[];
  onAdd: (lancamento: Omit<Lancamento, 'id'>) => void;
  onDelete: (id: string) => void;
}

export function LancamentoValores({ professors, lancamentos, onAdd, onDelete }: LancamentoValoresProps) {
  const [isAdding, setIsAdding] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      professorId: '',
      tipo: 'receita',
      descricao: '',
      valor: 0,
      data: new Date().toISOString().split('T')[0]
    }
  });

  const handleSubmit = (values: FormValues) => {
    onAdd({
      professorId: values.professorId,
      tipo: values.tipo,
      descricao: values.descricao,
      valor: values.valor,
      data: values.data
    });
    form.reset();
    setIsAdding(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-ctdavid-white">Lançamentos de Valores</h3>
        <Button 
          onClick={() => setIsAdding(true)}
          className="bg-ctdavid-red hover:bg-ctdavid-red/90"
        >
          <Plus size={16} className="mr-2" />
          Novo Lançamento
        </Button>
      </div>

      {isAdding && (
        <Card>
          <CardHeader>
            <CardTitle>Novo Lançamento</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="professorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Professor</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione um professor" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {professors.filter(p => p.status === 'Ativo').map((professor) => (
                              <SelectItem key={professor.id} value={professor.id}>
                                {professor.nome}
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
                    name="tipo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o tipo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="receita">Receita Adicional</SelectItem>
                            <SelectItem value="desconto">Desconto</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="descricao"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Descrição</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Ex: Aula extra, Workshop, Adiantamento..." />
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
                        <FormLabel>Valor (R$)</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="0" step="0.01" placeholder="0.00" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="data"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data</FormLabel>
                        <FormControl>
                          <Input {...field} type="date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsAdding(false)} type="button">
                    Cancelar
                  </Button>
                  <Button type="submit" className="bg-ctdavid-red hover:bg-ctdavid-red/90">
                    Adicionar Lançamento
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {lancamentos.map((lancamento) => {
          const professor = professors.find(p => p.id === lancamento.professorId);
          return (
            <div key={lancamento.id} className="bg-ctdavid-black/50 rounded-lg p-4 border border-ctdavid-gray/20">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium text-ctdavid-white">{professor?.nome}</h4>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      lancamento.tipo === 'receita' 
                        ? 'bg-green-500/20 text-green-500' 
                        : 'bg-red-500/20 text-ctdavid-red'
                    }`}>
                      {lancamento.tipo === 'receita' ? 'Receita' : 'Desconto'}
                    </span>
                  </div>
                  <p className="text-sm text-ctdavid-light-gray mb-1">{lancamento.descricao}</p>
                  <div className="flex gap-4 text-sm text-ctdavid-light-gray">
                    <span>R$ {lancamento.valor.toFixed(2)}</span>
                    <span>{new Date(lancamento.data).toLocaleDateString('pt-BR')}</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(lancamento.id)}
                  className="h-8 w-8 p-0 text-ctdavid-red hover:text-ctdavid-red"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          );
        })}

        {lancamentos.length === 0 && (
          <div className="text-center py-8 text-ctdavid-light-gray">
            <p>Nenhum lançamento registrado ainda.</p>
          </div>
        )}
      </div>
    </div>
  );
}
