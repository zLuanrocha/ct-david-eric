
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppData } from "@/hooks/useAppData";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function RelatorioFaturamento() {
  const [mesReferencia, setMesReferencia] = useState(new Date().getMonth() + 1);
  const [anoReferencia, setAnoReferencia] = useState(new Date().getFullYear());
  const { mensalidades, produtosVendidos, getDashboardStats } = useAppData();
  const { toast } = useToast();

  const stats = getDashboardStats(mesReferencia, anoReferencia);

  const mensalidadesMes = mensalidades.filter(m => 
    m.mes === mesReferencia && 
    m.ano === anoReferencia && 
    m.statusPagamento === 'Pago'
  );

  const vendasMes = produtosVendidos.filter(v => {
    const dataVenda = new Date(v.dataVenda);
    return dataVenda.getMonth() + 1 === mesReferencia && dataVenda.getFullYear() === anoReferencia;
  });

  const totalVendas = vendasMes.reduce((sum, v) => sum + (v.valor * v.quantidade), 0);
  const faturamentoTotal = stats.totalArrecadado + totalVendas;

  const handleExport = () => {
    toast({
      title: "Exportando relatório",
      description: "Funcionalidade de exportação em desenvolvimento.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 items-center justify-between">
        <div className="flex gap-4 items-center">
          <div>
            <label className="text-sm font-medium text-ctdavid-white">Mês:</label>
            <Select value={mesReferencia.toString()} onValueChange={(value) => setMesReferencia(Number(value))}>
              <SelectTrigger className="w-40 ml-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => (
                  <SelectItem key={i + 1} value={(i + 1).toString()}>
                    {new Date(0, i).toLocaleString('pt-BR', { month: 'long' })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="text-sm font-medium text-ctdavid-white">Ano:</label>
            <Select value={anoReferencia.toString()} onValueChange={(value) => setAnoReferencia(Number(value))}>
              <SelectTrigger className="w-24 ml-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[2023, 2024, 2025].map(ano => (
                  <SelectItem key={ano} value={ano.toString()}>{ano}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button onClick={handleExport} variant="outline">
          <FileText className="mr-2 h-4 w-4" />
          Exportar PDF
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Mensalidades</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">R$ {stats.totalArrecadado.toFixed(2)}</p>
            <p className="text-xs text-ctdavid-light-gray">{mensalidadesMes.length} pagamentos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Vendas Loja</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">R$ {totalVendas.toFixed(2)}</p>
            <p className="text-xs text-ctdavid-light-gray">{vendasMes.length} vendas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Comissões</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">R$ {stats.totalComissoes.toFixed(2)}</p>
            <p className="text-xs text-ctdavid-light-gray">Total a pagar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Faturamento Total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-ctdavid-red">R$ {faturamentoTotal.toFixed(2)}</p>
            <p className="text-xs text-green-500">Receita bruta</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhamento por Fonte</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Mensalidades Pagas ({mensalidadesMes.length})</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ctdavid-gray/20">
                      <th className="text-left py-2">Aluno</th>
                      <th className="text-left py-2">Valor</th>
                      <th className="text-left py-2">Data Pagamento</th>
                      <th className="text-left py-2">Forma Pagamento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mensalidadesMes.slice(0, 10).map((mensalidade) => (
                      <tr key={mensalidade.id} className="border-b border-ctdavid-gray/10">
                        <td className="py-2">{mensalidade.alunoNome}</td>
                        <td className="py-2">R$ {mensalidade.valorFinal.toFixed(2)}</td>
                        <td className="py-2">{mensalidade.dataPagamento ? new Date(mensalidade.dataPagamento).toLocaleDateString('pt-BR') : '-'}</td>
                        <td className="py-2">{mensalidade.formaPagamento || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {mensalidadesMes.length > 10 && (
                  <p className="text-xs text-ctdavid-light-gray mt-2">
                    Mostrando 10 de {mensalidadesMes.length} registros
                  </p>
                )}
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Vendas da Loja ({vendasMes.length})</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-ctdavid-gray/20">
                      <th className="text-left py-2">Produto</th>
                      <th className="text-left py-2">Quantidade</th>
                      <th className="text-left py-2">Valor Total</th>
                      <th className="text-left py-2">Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendasMes.slice(0, 10).map((venda) => (
                      <tr key={venda.id} className="border-b border-ctdavid-gray/10">
                        <td className="py-2">{venda.produto}</td>
                        <td className="py-2">{venda.quantidade}</td>
                        <td className="py-2">R$ {(venda.valor * venda.quantidade).toFixed(2)}</td>
                        <td className="py-2">{new Date(venda.dataVenda).toLocaleDateString('pt-BR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {vendasMes.length > 10 && (
                  <p className="text-xs text-ctdavid-light-gray mt-2">
                    Mostrando 10 de {vendasMes.length} registros
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
