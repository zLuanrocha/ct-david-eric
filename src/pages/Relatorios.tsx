
import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RelatorioTurmas } from "@/components/relatorios/RelatorioTurmas";
import { useAppData } from "@/hooks/useAppData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Relatorios() {
  const { professores, produtosVendidos } = useAppData();
  const [mesVendas, setMesVendas] = useState(new Date().getMonth() + 1);
  const [anoVendas, setAnoVendas] = useState(new Date().getFullYear());
  const { toast } = useToast();

  // Mock de lançamentos para ser usado pelos relatórios de professores
  const mockLancamentos = [
    {
      id: "1",
      professorId: "1",
      tipo: "receita" as const,
      descricao: "Aula extra",
      valor: 150,
      data: "2024-06-15"
    },
    {
      id: "2",
      professorId: "1",
      tipo: "desconto" as const,
      descricao: "Adiantamento",
      valor: 200,
      data: "2024-06-10"
    }
  ];

  const getNomeMes = (mes: number) => {
    return new Date(0, mes - 1).toLocaleString('pt-BR', { month: 'long' });
  };

  // Filtrar vendas por mês/ano
  const vendasFiltradas = produtosVendidos.filter(v => {
    const dataVenda = new Date(v.dataVenda);
    return dataVenda.getMonth() + 1 === mesVendas && dataVenda.getFullYear() === anoVendas;
  });

  const handleExportVendas = () => {
    try {
      const doc = new jsPDF();
      
      // Título
      doc.setFontSize(18);
      doc.text('Relatório de Vendas da Loja', 14, 22);
      
      // Período
      doc.setFontSize(12);
      doc.text(`Período: ${getNomeMes(mesVendas)} de ${anoVendas}`, 14, 32);
      
      // Dados resumo
      let yPos = 45;
      doc.setFontSize(14);
      doc.text('Resumo de Vendas', 14, yPos);
      yPos += 10;
      
      const totalVendas = vendasFiltradas.length;
      const faturamentoTotal = vendasFiltradas.reduce((sum, v) => sum + (v.valor * v.quantidade), 0);
      const ticketMedio = totalVendas > 0 ? faturamentoTotal / totalVendas : 0;
      
      doc.setFontSize(10);
      doc.text(`Total de Vendas: ${totalVendas}`, 14, yPos);
      doc.text(`Faturamento Total: R$ ${faturamentoTotal.toFixed(2)}`, 14, yPos + 8);
      doc.text(`Ticket Médio: R$ ${ticketMedio.toFixed(2)}`, 14, yPos + 16);
      
      // Tabela de vendas
      const tableData = vendasFiltradas.map(venda => [
        new Date(venda.dataVenda).toLocaleDateString('pt-BR'),
        venda.produto,
        venda.quantidade.toString(),
        `R$ ${venda.valor.toFixed(2)}`,
        `R$ ${(venda.valor * venda.quantidade).toFixed(2)}`
      ]);
      
      autoTable(doc, {
        head: [['Data', 'Produto', 'Quantidade', 'Valor Unit.', 'Valor Total']],
        body: tableData,
        startY: yPos + 25,
        styles: { fontSize: 9 },
        headStyles: { fillColor: [229, 57, 53] },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 50 },
          2: { cellWidth: 25 },
          3: { cellWidth: 25 },
          4: { cellWidth: 25 }
        }
      });
      
      // Salvar PDF
      doc.save(`relatorio-vendas-${getNomeMes(mesVendas)}-${anoVendas}.pdf`);
      
      toast({
        title: "PDF gerado com sucesso!",
        description: "O relatório de vendas foi exportado para download.",
      });
    } catch (error) {
      toast({
        title: "Erro ao gerar PDF",
        description: "Não foi possível exportar o relatório.",
        variant: "destructive"
      });
    }
  };

  return (
    <Layout title="Relatórios Gerenciais">
      <div className="space-y-6">
        <Tabs defaultValue="turmas" className="w-full">
          <TabsList className="bg-ctdavid-black">
            <TabsTrigger value="turmas">Dados por Turma</TabsTrigger>
            <TabsTrigger value="vendas">Vendas Loja</TabsTrigger>
          </TabsList>
          
          <TabsContent value="turmas" className="mt-4">
            <RelatorioTurmas />
          </TabsContent>

          <TabsContent value="vendas" className="mt-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Relatório de Vendas da Loja</CardTitle>
                  <Button onClick={handleExportVendas} variant="outline">
                    <FileText className="mr-2 h-4 w-4" />
                    Exportar PDF
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Filtros */}
                  <div className="flex gap-4 items-center">
                    <div>
                      <label className="text-sm font-medium text-ctdavid-white">Mês:</label>
                      <Select value={mesVendas.toString()} onValueChange={(value) => setMesVendas(Number(value))}>
                        <SelectTrigger className="w-40 ml-2 bg-ctdavid-black border-ctdavid-gray/20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 12 }, (_, i) => (
                            <SelectItem key={i + 1} value={(i + 1).toString()}>
                              {getNomeMes(i + 1)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-ctdavid-white">Ano:</label>
                      <Select value={anoVendas.toString()} onValueChange={(value) => setAnoVendas(Number(value))}>
                        <SelectTrigger className="w-24 ml-2 bg-ctdavid-black border-ctdavid-gray/20">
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

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-ctdavid-black/30 p-4 rounded-lg">
                      <h4 className="font-semibold text-ctdavid-white mb-2">Total de Vendas - {getNomeMes(mesVendas)}</h4>
                      <p className="text-2xl font-bold text-ctdavid-red">
                        {vendasFiltradas.length}
                      </p>
                      <p className="text-xs text-ctdavid-light-gray">vendas realizadas</p>
                    </div>
                    <div className="bg-ctdavid-black/30 p-4 rounded-lg">
                      <h4 className="font-semibold text-ctdavid-white mb-2">Faturamento Total</h4>
                      <p className="text-2xl font-bold text-ctdavid-red">
                        R$ {vendasFiltradas.reduce((sum, v) => sum + (v.valor * v.quantidade), 0).toFixed(2)}
                      </p>
                      <p className="text-xs text-ctdavid-light-gray">receita bruta</p>
                    </div>
                    <div className="bg-ctdavid-black/30 p-4 rounded-lg">
                      <h4 className="font-semibold text-ctdavid-white mb-2">Ticket Médio</h4>
                      <p className="text-2xl font-bold text-ctdavid-red">
                        R$ {vendasFiltradas.length > 0 ? 
                          (vendasFiltradas.reduce((sum, v) => sum + (v.valor * v.quantidade), 0) / vendasFiltradas.length).toFixed(2) : 
                          '0.00'}
                      </p>
                      <p className="text-xs text-ctdavid-light-gray">por venda</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-ctdavid-black/50">
                        <tr>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Data</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Produto</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Quantidade</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Valor Unitário</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Valor Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vendasFiltradas.map((venda) => (
                          <tr key={venda.id} className="border-t border-ctdavid-gray/20">
                            <td className="py-3 px-4 text-sm">{new Date(venda.dataVenda).toLocaleDateString('pt-BR')}</td>
                            <td className="py-3 px-4 text-sm">{venda.produto}</td>
                            <td className="py-3 px-4 text-sm">{venda.quantidade}</td>
                            <td className="py-3 px-4 text-sm">R$ {venda.valor.toFixed(2)}</td>
                            <td className="py-3 px-4 text-sm font-medium">R$ {(venda.valor * venda.quantidade).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
