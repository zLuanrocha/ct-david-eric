
import { useState } from "react";
import { Professor } from "@/types";
import { useAppData } from "@/hooks/useAppData";

interface Lancamento {
  id: string;
  professorId: string;
  tipo: "receita" | "desconto";
  descricao: string;
  valor: number;
  data: string;
}

interface RelatoriosPagamentoProps {
  professors: Professor[];
  lancamentos: Lancamento[];
}

export function RelatoriosPagamento({ professors, lancamentos }: RelatoriosPagamentoProps) {
  const [mesReferencia, setMesReferencia] = useState(new Date().getMonth() + 1);
  const [anoReferencia, setAnoReferencia] = useState(new Date().getFullYear());
  const { alunos, mensalidades } = useAppData();

  const calcularComissaoProfessor = (professor: Professor) => {
    // Filtrar mensalidades pagas do mês/ano de referência
    const mensalidadesPagas = mensalidades.filter(m => 
      m.mes === mesReferencia && 
      m.ano === anoReferencia && 
      m.statusPagamento === 'Pago'
    );

    // Calcular comissão base das mensalidades
    let comissaoBase = 0;
    mensalidadesPagas.forEach(mensalidade => {
      const aluno = alunos.find(a => a.id === mensalidade.alunoId);
      if (aluno && aluno.professorId === professor.id) {
        comissaoBase += mensalidade.valorFinal * (professor.percentual / 100);
      }
    });

    // Adicionar lançamentos do professor para o mês
    const lancamentosProfessor = lancamentos.filter(l => 
      l.professorId === professor.id &&
      new Date(l.data).getMonth() + 1 === mesReferencia &&
      new Date(l.data).getFullYear() === anoReferencia
    );

    let valorAdicional = 0;
    let valorDesconto = 0;

    lancamentosProfessor.forEach(lancamento => {
      if (lancamento.tipo === 'receita') {
        valorAdicional += lancamento.valor;
      } else {
        valorDesconto += lancamento.valor;
      }
    });

    const valorFinal = comissaoBase + valorAdicional - valorDesconto;

    return {
      comissaoBase,
      valorAdicional,
      valorDesconto,
      valorFinal,
      alunosAtivos: alunos.filter(a => a.professorId === professor.id && a.status === 'Ativo').length
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 items-center">
        <div>
          <label className="text-sm font-medium text-ctdavid-white">Mês:</label>
          <select
            value={mesReferencia}
            onChange={(e) => setMesReferencia(Number(e.target.value))}
            className="ml-2 bg-ctdavid-black border border-ctdavid-gray/20 rounded px-3 py-1 text-ctdavid-white"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleString('pt-BR', { month: 'long' })}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="text-sm font-medium text-ctdavid-white">Ano:</label>
          <select
            value={anoReferencia}
            onChange={(e) => setAnoReferencia(Number(e.target.value))}
            className="ml-2 bg-ctdavid-black border border-ctdavid-gray/20 rounded px-3 py-1 text-ctdavid-white"
          >
            {[2023, 2024, 2025].map(ano => (
              <option key={ano} value={ano}>{ano}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border border-ctdavid-gray/20 rounded-lg">
          <thead className="bg-ctdavid-black">
            <tr>
              <th className="py-3 px-4 text-left text-sm font-semibold">Professor</th>
              <th className="py-3 px-4 text-left text-sm font-semibold">Alunos Ativos</th>
              <th className="py-3 px-4 text-left text-sm font-semibold">Comissão Base</th>
              <th className="py-3 px-4 text-left text-sm font-semibold">Valores Adicionais</th>
              <th className="py-3 px-4 text-left text-sm font-semibold">Descontos</th>
              <th className="py-3 px-4 text-left text-sm font-semibold">Total a Receber</th>
            </tr>
          </thead>
          <tbody>
            {professors.filter(p => p.status === 'Ativo').map((professor) => {
              const relatorio = calcularComissaoProfessor(professor);
              return (
                <tr key={professor.id} className="border-t border-ctdavid-gray/20">
                  <td className="py-3 px-4 text-sm font-medium">{professor.nome}</td>
                  <td className="py-3 px-4 text-sm">{relatorio.alunosAtivos}</td>
                  <td className="py-3 px-4 text-sm">R$ {relatorio.comissaoBase.toFixed(2)}</td>
                  <td className="py-3 px-4 text-sm text-green-500">+ R$ {relatorio.valorAdicional.toFixed(2)}</td>
                  <td className="py-3 px-4 text-sm text-ctdavid-red">- R$ {relatorio.valorDesconto.toFixed(2)}</td>
                  <td className="py-3 px-4 text-sm font-bold">R$ {relatorio.valorFinal.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
