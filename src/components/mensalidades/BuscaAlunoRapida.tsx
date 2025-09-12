
import { useState, useMemo } from "react";
import { Search, User, DollarSign } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Aluno } from "@/types";

interface BuscaAlunoRapidaProps {
  alunos: Aluno[];
  onAlunoSelect: (aluno: Aluno) => void;
}

export function BuscaAlunoRapida({ alunos, onAlunoSelect }: BuscaAlunoRapidaProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Filtro otimizado com memoização
  const filteredAlunos = useMemo(() => {
    if (!searchTerm.trim()) return [];
    
    return alunos
      .filter(aluno => 
        aluno.status === 'Ativo' && 
        aluno.nome.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .slice(0, 8); // Limitar a 8 resultados para performance
  }, [alunos, searchTerm]);

  const handleInputChange = (value: string) => {
    setSearchTerm(value);
    setIsOpen(value.length > 0);
  };

  const handleAlunoClick = (aluno: Aluno) => {
    onAlunoSelect(aluno);
    setSearchTerm("");
    setIsOpen(false);
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute top-2.5 left-3 h-4 w-4 text-ctdavid-light-gray" />
        <Input
          placeholder="Digite o nome do aluno para registrar pagamento..."
          className="pl-10 bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
          value={searchTerm}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => searchTerm && setIsOpen(true)}
        />
      </div>

      {isOpen && filteredAlunos.length > 0 && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 bg-ctdavid-black border-ctdavid-gray/20 shadow-lg">
          <CardContent className="p-0">
            <div className="max-h-64 overflow-y-auto">
              {filteredAlunos.map((aluno) => (
                <div
                  key={aluno.id}
                  className="flex items-center justify-between p-3 hover:bg-ctdavid-gray/20 cursor-pointer border-b border-ctdavid-gray/10 last:border-b-0 transition-colors"
                  onClick={() => handleAlunoClick(aluno)}
                >
                  <div className="flex items-center space-x-3">
                    <User className="h-4 w-4 text-ctdavid-light-gray" />
                    <div>
                      <p className="text-sm font-medium text-ctdavid-white">{aluno.nome}</p>
                      <p className="text-xs text-ctdavid-light-gray">{aluno.turmaNome}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      <DollarSign className="h-3 w-3 mr-1" />
                      R$ {aluno.valorMensalidade.toFixed(2)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
            
            {searchTerm.length > 0 && filteredAlunos.length === 0 && (
              <div className="p-4 text-center text-ctdavid-light-gray text-sm">
                Nenhum aluno encontrado para "{searchTerm}"
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
