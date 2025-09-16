import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppData } from "@/hooks/useAppData";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function RelatorioTurmas() {
  const [mesReferencia, setMesReferencia] = useState(new Date().getMonth() + 1);
  const [anoReferencia, setAnoReferencia] = useState(new Date().getFullYear());
  const { turmas, alunos, mensalidades, getAlunosMatriculadosPorTurma } = useAppData();
  const { toast } = useToast();

  const getNomeMes = (mes: number) => {
    return new Date(0, mes - 1).toLocaleString('pt-BR', { month: 'long' });
  };

  const handleExport = () => {
    try {
      const doc = new jsPDF();
      
      // Título
      doc.setFontSize(18);
      doc.text('Relatório de Turmas', 14, 22);
      
      // Período
      doc.setFontSize(12);
      doc.text(`Período: ${getNomeMes(mesReferencia)} de ${anoReferencia}`, 14, 32);
      
      // Dados resumo
      let yPos = 45;
      doc.setFontSize(14);
      doc.text('Resumo Geral', 14, yPos);
      yPos += 10;
      
      doc.setFontSize(10);
      doc.text(`Total de Turmas: ${turmas.length}`, 14, yPos);
      doc.text(`Alunos Matriculados: ${totalOcupadas} de ${totalVagas} vagas`, 14, yPos + 8);
      doc.text(`Ocupação Geral: ${ocupacaoGeral.toFixed(1)}%`, 14, yPos + 16);
      doc.text(`Faturamento Total: R$ ${faturamentoTotal.toFixed(2)}`, 14, yPos + 24);
      
      // Tabela de turmas
      const tableData = dadosPorTurma.map(turma => [
        turma.nome,
        turma.professorNome || 'Não definido',
        `${turma.dias.join(', ')} - ${turma.horario}`,
        `${turma.alunosMatriculados}/${turma.capacidadeMaxima}`,
        `${turma.percentualOcupacao.toFixed(1)}%`,
        turma.alunosPagantes.toString(),
        `R$ ${turma.faturamento.toFixed(2)}`,
        turma.percentualOcupacao >= 90 ? 'Lotada' :
        turma.percentualOcupacao >= 70 ? 'Cheia' :
        turma.percentualOcupacao >= 50 ? 'Média' : 'Disponível'
      ]);
      
      autoTable(doc, {
        head: [['Turma', 'Professor', 'Horário', 'Alunos', 'Ocupação', 'Pagantes', 'Faturamento', 'Status']],
        body: tableData,
        startY: yPos + 35,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [229, 57, 53] },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 25 },
          2: { cellWidth: 35 },
          3: { cellWidth: 15 },
          4: { cellWidth: 15 },
          5: { cellWidth: 15 },
          6: { cellWidth: 20 },
          7: { cellWidth: 20 }
        }
      });
      
      // Salvar PDF
      doc.save(`relatorio-turmas-${getNomeMes(mesReferencia)}-${anoReferencia}.pdf`);
      
      toast({
        title: "PDF gerado com sucesso!",
        description: "O relatório foi exportado para download.",
      });
    } catch (error) {
      toast({
        title: "Erro ao gerar PDF",
        description: "Não foi possível exportar o relatório.",
        variant: "destructive"
      });
    }
  };

  // Calcular dados por turma
  const dadosPorTurma = turmas.map(turma => {
    const alunosMatriculados = getAlunosMatriculadosPorTurma(turma.id);
    const percentualOcupacao = (alunosMatriculados / turma.capacidadeMaxima) * 100;
    
    // Calcular faturamento da turma no mês
    const mensalidadesTurma = mensalidades.filter(m => 
      m.mes === mesReferencia && 
      m.ano === anoReferencia && 
      m.statusPagamento === 'Pago'
    );
    
    const alunosDaTurma = alunos.filter(a => a.turmaId === turma.id);
    const faturamentoTurma = mensalidadesTurma
      .filter(m => alunosDaTurma.some(a => a.id === m.alunoId))
      .reduce((sum, m) => sum + m.valorFinal, 0);
    
    const alunosPagantes = mensalidadesTurma
      .filter(m => alunosDaTurma.some(a => a.id === m.alunoId))
      .length;

    return {
      ...turma,
      alunosMatriculados,
      percentualOcupacao,
      vagasDisponiveis: turma.capacidadeMaxima - alunosMatriculados,
      faturamento: faturamentoTurma,
      alunosPagantes
    };
  });

  const totalVagas = turmas.reduce((sum, turma) => sum + turma.capacidadeMaxima, 0);
  const totalOcupadas = dadosPorTurma.reduce((sum, rel) => sum + rel.alunosMatriculados, 0);
  const ocupacaoGeral = totalVagas > 0 ? (totalOcupadas / totalVagas) * 100 : 0;
  const faturamentoTotal = dadosPorTurma.reduce((sum, rel) => sum + rel.faturamento, 0);

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex gap-4 items-center justify-between">
        <div className="flex gap-4 items-center">
          <div>
            <label className="text-sm font-medium text-ctdavid-white">Mês:</label>
            <Select value={mesReferencia.toString()} onValueChange={(value) => setMesReferencia(Number(value))}>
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
            <Select value={anoReferencia.toString()} onValueChange={(value) => setAnoReferencia(Number(value))}>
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

        <Button onClick={handleExport} variant="outline">
          <FileText className="mr-2 h-4 w-4" />
          Exportar PDF
        </Button>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total de Turmas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{turmas.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Alunos Matriculados</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalOcupadas}</p>
            <p className="text-xs text-ctdavid-light-gray">de {totalVagas} vagas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Ocupação Geral</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-ctdavid-red">{ocupacaoGeral.toFixed(1)}%</p>
            <p className="text-xs text-ctdavid-light-gray">taxa de ocupação</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Faturamento - {getNomeMes(mesReferencia)}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-ctdavid-red">R$ {faturamentoTotal.toFixed(2)}</p>
            <p className="text-xs text-ctdavid-light-gray">receita das turmas</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabela detalhada */}
      <Card>
        <CardHeader>
          <CardTitle>Dados Detalhados por Turma - {getNomeMes(mesReferencia)} de {anoReferencia}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-ctdavid-black/50">
                <tr>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Turma</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Professor</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Horário</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Alunos</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Ocupação</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Pagantes</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Faturamento</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {dadosPorTurma.map((turma) => (
                  <tr key={turma.id} className="border-t border-ctdavid-gray/20">
                    <td className="py-3 px-4 text-sm font-medium">{turma.nome}</td>
                    <td className="py-3 px-4 text-sm">{turma.professorNome}</td>
                    <td className="py-3 px-4 text-sm">
                      {turma.dias.join(', ')} - {turma.horario}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {turma.alunosMatriculados}/{turma.capacidadeMaxima}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`font-medium ${
                        turma.percentualOcupacao >= 90 ? 'text-ctdavid-red' :
                        turma.percentualOcupacao >= 70 ? 'text-yellow-500' :
                        'text-green-500'
                      }`}>
                        {turma.percentualOcupacao.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{turma.alunosPagantes}</td>
                    <td className="py-3 px-4 text-sm font-medium text-green-600">
                      R$ {turma.faturamento.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        turma.percentualOcupacao >= 90 ? 'bg-ctdavid-red/20 text-ctdavid-red' :
                        turma.percentualOcupacao >= 70 ? 'bg-yellow-500/20 text-yellow-500' :
                        turma.percentualOcupacao >= 50 ? 'bg-blue-500/20 text-blue-500' :
                        'bg-green-500/20 text-green-500'
                      }`}>
                        {turma.percentualOcupacao >= 90 ? 'Lotada' :
                         turma.percentualOcupacao >= 70 ? 'Cheia' :
                         turma.percentualOcupacao >= 50 ? 'Média' : 'Disponível'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Resumos por categoria */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Resumo de Faturamento</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dadosPorTurma
                .sort((a, b) => b.faturamento - a.faturamento)
                .slice(0, 5)
                .map(turma => (
                <div key={turma.id} className="flex justify-between items-center">
                  <span className="text-sm">{turma.nome}</span>
                  <span className="text-sm font-medium text-green-600">
                    R$ {turma.faturamento.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumo de Ocupação</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3">
              <div className="bg-green-500/10 p-3 rounded-lg">
                <h4 className="font-medium text-green-500 text-sm">Baixa Ocupação (&lt;50%)</h4>
                <p className="text-xs text-ctdavid-light-gray">
                  {dadosPorTurma.filter(t => t.percentualOcupacao < 50).length} turmas
                </p>
              </div>
              <div className="bg-yellow-500/10 p-3 rounded-lg">
                <h4 className="font-medium text-yellow-500 text-sm">Ocupação Boa (50-89%)</h4>
                <p className="text-xs text-ctdavid-light-gray">
                  {dadosPorTurma.filter(t => t.percentualOcupacao >= 50 && t.percentualOcupacao < 90).length} turmas
                </p>
              </div>
              <div className="bg-ctdavid-red/10 p-3 rounded-lg">
                <h4 className="font-medium text-ctdavid-red text-sm">Turmas Lotadas (≥90%)</h4>
                <p className="text-xs text-ctdavid-light-gray">
                  {dadosPorTurma.filter(t => t.percentualOcupacao >= 90).length} turmas
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}