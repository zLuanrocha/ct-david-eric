import { Cake } from "lucide-react";
import { Aluno } from "@/types";

interface AniversariantesProps {
  alunos: Aluno[];
  mesAtual: number;
}

export function Aniversariantes({ alunos, mesAtual }: AniversariantesProps) {
  // Filtrar alunos que fazem aniversário no mês atual e possuem data de nascimento
  const aniversariantes = alunos
    .filter((aluno) => {
      if (!aluno.dataNascimento || aluno.status !== "Ativo") return false;
      const dataNasc = new Date(aluno.dataNascimento);
      return dataNasc.getMonth() + 1 === mesAtual;
    })
    .map((aluno) => {
      const dataNasc = new Date(aluno.dataNascimento!);
      const diaAniversario = dataNasc.getDate();
      const idade = new Date().getFullYear() - dataNasc.getFullYear();
      
      return {
        ...aluno,
        diaAniversario,
        idade,
      };
    })
    .sort((a, b) => a.diaAniversario - b.diaAniversario);

  return (
    <div className="card-stats">
      <div className="flex items-center gap-2 mb-4">
        <Cake className="text-ctdavid-red" size={20} />
        <h3 className="font-semibold text-ctdavid-white">Aniversariantes do Mês</h3>
      </div>

      {aniversariantes.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          Nenhum aniversariante este mês
        </p>
      ) : (
        <div className="space-y-3 max-h-[300px] overflow-y-auto">
          {aniversariantes.map((aluno) => (
            <div
              key={aluno.id}
              className="flex items-center justify-between p-3 rounded-md bg-background/50 hover:bg-background/70 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-ctdavid-red/10 flex items-center justify-center">
                  <Cake className="text-ctdavid-red" size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{aluno.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    {aluno.diaAniversario}/{mesAtual} • {aluno.idade} anos
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">
                  Dia {aluno.diaAniversario}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
