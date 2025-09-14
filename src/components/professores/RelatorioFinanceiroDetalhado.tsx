import { useState } from "react";
import { Professor } from "@/types";
import { useAppData } from "@/hooks/useAppData";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface Lancamento {
  id: string;
  professorId: string;
  tipo: "receita" | "desconto";
  descricao: string;
  valor: number;
  data: string;
}

interface RelatorioFinanceiroDetalhadoProps {
  professors: Professor[];
  lancamentos: Lancamento[];
}

export function RelatorioFinanceiroDetalhado({ professors, lancamentos }: RelatorioFinanceiroDetalhadoProps) {
  const [professorSelecionado, setProfessorSelecionado] = useState<string>("");
  const [mesReferencia, setMesReferencia] = useState(new Date().getMonth() + 1);
  const [anoReferencia, setAnoReferencia] = useState(new Date().getFullYear());
  const { alunos, mensalidades, turmas } = useAppData();

  const professor = professors.find(p => p.id === professorSelecionado);

  const calcularRelatorioDetalhado = () => {
    if (!professor) return null;

    // Filtrar mensalidades pagas do mês/ano de referência
    const mensalidadesPagas = mensalidades.filter(m => 
      m.mes === mesReferencia && 
      m.ano === anoReferencia && 
      m.statusPagamento === 'Pago'
    );

    // Calcular receitas por turma
    const receitasPorTurma: { [turmaId: string]: { nome: string, valor: number, quantidadeAlunos: number } } = {};
    
    // Inicializar turmas do professor
    professor.turmas.forEach(turmaId => {
      const turma = turmas.find(t => t.id === turmaId);
      if (turma) {
        receitasPorTurma[turmaId] = {
          nome: turma.nome,
          valor: 0,
          quantidadeAlunos: 0
        };
      }
    });

    // Calcular receitas baseado nas mensalidades pagas
    mensalidadesPagas.forEach(mensalidade => {
      const aluno = alunos.find(a => a.id === mensalidade.alunoId);
      if (aluno && aluno.professorId === professor.id) {
        const turmaId = aluno.turmaId;
        if (receitasPorTurma[turmaId]) {
          receitasPorTurma[turmaId].valor += mensalidade.valorFinal;
          receitasPorTurma[turmaId].quantidadeAlunos += 1;
        }
      }
    });

    // Buscar lançamentos de receita (administrativo)
    const lancamentosReceita = lancamentos.filter(l => 
      l.professorId === professor.id &&
      l.tipo === 'receita' &&
      new Date(l.data).getMonth() + 1 === mesReferencia &&
      new Date(l.data).getFullYear() === anoReferencia
    );

    // Buscar lançamentos de desconto
    const lancamentosDesconto = lancamentos.filter(l => 
      l.professorId === professor.id &&
      l.tipo === 'desconto' &&
      new Date(l.data).getMonth() + 1 === mesReferencia &&
      new Date(l.data).getFullYear() === anoReferencia
    );

    const totalReceitas = Object.values(receitasPorTurma).reduce((sum, turma) => sum + turma.valor, 0) + 
                         lancamentosReceita.reduce((sum, l) => sum + l.valor, 0);
    
    const totalDescontos = lancamentosDesconto.reduce((sum, l) => sum + l.valor, 0);
    const saldo = totalReceitas - totalDescontos;

    return {
      receitasPorTurma,
      lancamentosReceita,
      lancamentosDesconto,
      totalReceitas,
      totalDescontos,
      saldo
    };
  };

  const relatorio = calcularRelatorioDetalhado();

  const getNomeMes = (mes: number) => {
    return new Date(0, mes - 1).toLocaleString('pt-BR', { month: 'long' });
  };

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-sm font-medium text-ctdavid-white mb-2 block">Professor:</label>
          <Select value={professorSelecionado} onValueChange={setProfessorSelecionado}>
            <SelectTrigger className="bg-ctdavid-black border-ctdavid-gray/20">
              <SelectValue placeholder="Selecione um professor" />
            </SelectTrigger>
            <SelectContent>
              {professors.filter(p => p.status === 'Ativo').map((prof) => (
                <SelectItem key={prof.id} value={prof.id}>
                  {prof.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-sm font-medium text-ctdavid-white mb-2 block">Mês:</label>
          <Select value={mesReferencia.toString()} onValueChange={(value) => setMesReferencia(Number(value))}>
            <SelectTrigger className="bg-ctdavid-black border-ctdavid-gray/20">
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
          <label className="text-sm font-medium text-ctdavid-white mb-2 block">Ano:</label>
          <Select value={anoReferencia.toString()} onValueChange={(value) => setAnoReferencia(Number(value))}>
            <SelectTrigger className="bg-ctdavid-black border-ctdavid-gray/20">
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

      {/* Relatório */}
      {professor && relatorio ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-ctdavid-white">
              Relatório Financeiro - {professor.nome}
            </CardTitle>
            <p className="text-sm text-ctdavid-gray-100">
              {getNomeMes(mesReferencia)} de {anoReferencia}
            </p>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="bg-black">
                  <TableHead className="w-2/3">Descrição</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* RECEITAS */}
                <TableRow className="bg-green-50 dark:bg-green-900/20">
                  <TableCell className="font-bold text-green-700 dark:text-green-300" colSpan={2}>
                    RECEITAS
                  </TableCell>
                </TableRow>
                
                {/* Receitas por turma */}
                {Object.entries(relatorio.receitasPorTurma).map(([turmaId, turmaData]) => (
                  <TableRow key={turmaId} className="bg-green-25 dark:bg-green-900/10">
                    <TableCell className="pl-6">
                      <div>
                        <div className="font-medium text-green-600 dark:text-green-400">
                          {turmaData.nome}
                        </div>
                        {turmaData.quantidadeAlunos > 0 && (
                          <div className="text-xs text-ctdavid-gray mt-1">
                            {turmaData.quantidadeAlunos} aluno{turmaData.quantidadeAlunos !== 1 ? 's' : ''}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-green-600 dark:text-green-400">
                      R$ {turmaData.valor.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}

                {/* Receitas administrativas */}
                {relatorio.lancamentosReceita.map((lancamento) => (
                  <TableRow key={lancamento.id} className="bg-green-25 dark:bg-green-900/10">
                    <TableCell className="pl-6 text-green-600 dark:text-green-400">
                      Administrativo - {lancamento.descricao}
                    </TableCell>
                    <TableCell className="text-right text-green-600 dark:text-green-400">
                      R$ {lancamento.valor.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}

                {/* Total Receitas */}
                <TableRow className="bg-green-100 dark:bg-green-900/30">
                  <TableCell className="font-bold text-green-700 dark:text-green-300">
                    TOTAL RECEITAS
                  </TableCell>
                  <TableCell className="text-right font-bold text-green-700 dark:text-green-300">
                    R$ {relatorio.totalReceitas.toFixed(2)}
                  </TableCell>
                </TableRow>

                {/* DESCONTOS */}
                <TableRow className="bg-red-50 dark:bg-red-900/20">
                  <TableCell className="font-bold text-red-700 dark:text-red-300" colSpan={2}>
                    DESCONTOS
                  </TableCell>
                </TableRow>

                {relatorio.lancamentosDesconto.map((lancamento) => (
                  <TableRow key={lancamento.id} className="bg-red-25 dark:bg-red-900/10">
                    <TableCell className="pl-6 text-red-600 dark:text-red-400">
                      {lancamento.descricao}
                    </TableCell>
                    <TableCell className="text-right text-red-600 dark:text-red-400">
                      - R$ {lancamento.valor.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}

                {/* Total Descontos */}
                <TableRow className="bg-red-100 dark:bg-red-900/30">
                  <TableCell className="font-bold text-red-700 dark:text-red-300">
                    TOTAL DESCONTOS
                  </TableCell>
                  <TableCell className="text-right font-bold text-red-700 dark:text-red-300">
                    - R$ {relatorio.totalDescontos.toFixed(2)}
                  </TableCell>
                </TableRow>

                {/* SALDO */}
                <TableRow className="bg-gray-600 dark:bg-gray-800">
                  <TableCell className="font-bold text-lg">SALDO</TableCell>
                  <TableCell className={`text-right font-bold text-lg ${
                    relatorio.saldo >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    R$ {relatorio.saldo.toFixed(2)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-ctdavid-white">
              Selecione um professor para visualizar o relatório financeiro detalhado.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
