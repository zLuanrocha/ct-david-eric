
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppData } from "@/hooks/useAppData";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function RelatorioOcupacao() {
  const { turmas, alunos, getAlunosMatriculadosPorTurma } = useAppData();
  const { toast } = useToast();

  const handleExport = () => {
    toast({
      title: "Exportando relatório",
      description: "Funcionalidade de exportação em desenvolvimento.",
    });
  };

  const relatorioPorTurma = turmas.map(turma => {
    const alunosMatriculados = getAlunosMatriculadosPorTurma(turma.id);
    const percentualOcupacao = (alunosMatriculados / turma.capacidadeMaxima) * 100;
    
    return {
      ...turma,
      alunosMatriculados,
      percentualOcupacao,
      vagasDisponiveis: turma.capacidadeMaxima - alunosMatriculados
    };
  });

  const totalVagas = turmas.reduce((sum, turma) => sum + turma.capacidadeMaxima, 0);
  const totalOcupadas = relatorioPorTurma.reduce((sum, rel) => sum + rel.alunosMatriculados, 0);
  const ocupacaoGeral = totalVagas > 0 ? (totalOcupadas / totalVagas) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-semibold text-ctdavid-white">Relatório de Ocupação por Turma</h3>
        <Button onClick={handleExport} variant="outline">
          <FileText className="mr-2 h-4 w-4" />
          Exportar PDF
        </Button>
      </div>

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
            <CardTitle className="text-sm">Capacidade Total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalVagas}</p>
            <p className="text-xs text-ctdavid-light-gray">vagas disponíveis</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Alunos Matriculados</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalOcupadas}</p>
            <p className="text-xs text-ctdavid-light-gray">vagas ocupadas</p>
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
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalhamento por Turma</CardTitle>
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
                  <th className="py-3 px-4 text-left text-sm font-semibold">Capacidade</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Ocupação</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Vagas Livres</th>
                  <th className="py-3 px-4 text-left text-sm font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {relatorioPorTurma.map((rel) => (
                  <tr key={rel.id} className="border-t border-ctdavid-gray/20">
                    <td className="py-3 px-4 text-sm font-medium">{rel.nome}</td>
                    <td className="py-3 px-4 text-sm">{rel.professorNome}</td>
                    <td className="py-3 px-4 text-sm">
                      {rel.dias.join(', ')} - {rel.horario}
                    </td>
                    <td className="py-3 px-4 text-sm">{rel.alunosMatriculados}</td>
                    <td className="py-3 px-4 text-sm">{rel.capacidadeMaxima}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`font-medium ${
                        rel.percentualOcupacao >= 90 ? 'text-ctdavid-red' :
                        rel.percentualOcupacao >= 70 ? 'text-yellow-500' :
                        'text-green-500'
                      }`}>
                        {rel.percentualOcupacao.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{rel.vagasDisponiveis}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        rel.percentualOcupacao >= 90 ? 'bg-ctdavid-red/20 text-ctdavid-red' :
                        rel.percentualOcupacao >= 70 ? 'bg-yellow-500/20 text-yellow-500' :
                        rel.percentualOcupacao >= 50 ? 'bg-blue-500/20 text-blue-500' :
                        'bg-green-500/20 text-green-500'
                      }`}>
                        {rel.percentualOcupacao >= 90 ? 'Lotada' :
                         rel.percentualOcupacao >= 70 ? 'Cheia' :
                         rel.percentualOcupacao >= 50 ? 'Média' : 'Disponível'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Resumo de Ocupação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-ctdavid-black/30 p-4 rounded-lg">
              <h4 className="font-medium text-green-500 mb-2">Turmas com Baixa Ocupação (&lt;50%)</h4>
              <div className="space-y-1">
                {relatorioPorTurma.filter(rel => rel.percentualOcupacao < 50).map(rel => (
                  <p key={rel.id} className="text-sm">
                    {rel.nome} - {rel.percentualOcupacao.toFixed(1)}%
                  </p>
                ))}
                {relatorioPorTurma.filter(rel => rel.percentualOcupacao < 50).length === 0 && (
                  <p className="text-sm text-ctdavid-light-gray">Nenhuma turma</p>
                )}
              </div>
            </div>

            <div className="bg-ctdavid-black/30 p-4 rounded-lg">
              <h4 className="font-medium text-yellow-500 mb-2">Turmas Cheias (70-89%)</h4>
              <div className="space-y-1">
                {relatorioPorTurma.filter(rel => rel.percentualOcupacao >= 70 && rel.percentualOcupacao < 90).map(rel => (
                  <p key={rel.id} className="text-sm">
                    {rel.nome} - {rel.percentualOcupacao.toFixed(1)}%
                  </p>
                ))}
                {relatorioPorTurma.filter(rel => rel.percentualOcupacao >= 70 && rel.percentualOcupacao < 90).length === 0 && (
                  <p className="text-sm text-ctdavid-light-gray">Nenhuma turma</p>
                )}
              </div>
            </div>

            <div className="bg-ctdavid-black/30 p-4 rounded-lg">
              <h4 className="font-medium text-ctdavid-red mb-2">Turmas Lotadas (≥90%)</h4>
              <div className="space-y-1">
                {relatorioPorTurma.filter(rel => rel.percentualOcupacao >= 90).map(rel => (
                  <p key={rel.id} className="text-sm">
                    {rel.nome} - {rel.percentualOcupacao.toFixed(1)}%
                  </p>
                ))}
                {relatorioPorTurma.filter(rel => rel.percentualOcupacao >= 90).length === 0 && (
                  <p className="text-sm text-ctdavid-light-gray">Nenhuma turma</p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
