
import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Search, User, Edit, Trash2, Filter, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AlunoForm } from "@/components/alunos/AlunoForm";
import { ImportDialog } from "@/components/alunos/ImportDialog";
import { useAppData } from "@/hooks/useAppData";
import { Aluno } from "@/types";
import { useToast } from "@/hooks/use-toast";

export default function Alunos() {
  const [searchTerm, setSearchTerm] = useState("");
  const [professorFiltro, setProfessorFiltro] = useState("Todos");
  const [turmaFiltro, setTurmaFiltro] = useState("Todas");
  const [isAddingAluno, setIsAddingAluno] = useState(false);
  const [selectedAluno, setSelectedAluno] = useState<Aluno | null>(null);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const { alunos, professores, turmas, loading, addAluno, setAlunos } = useAppData();
  const { toast } = useToast();

  // Criar listas dinâmicas de professores e turmas
  const professoresList = ["Todos", ...professores.map(p => p.nome)];
  const turmasList = ["Todas", ...turmas.map(t => t.nome)];

  const filteredAlunos = alunos.filter(aluno => {
    const matchesSearch = searchTerm === "" || 
      aluno.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (aluno.email && aluno.email.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesProfessor = professorFiltro === "Todos" || aluno.professorNome === professorFiltro;
    const matchesTurma = turmaFiltro === "Todas" || aluno.turmaNome === turmaFiltro;
    
    return matchesSearch && matchesProfessor && matchesTurma;
  });

  const handleSubmitAluno = (alunoData: Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'>) => {
    if (selectedAluno) {
      // Editar aluno existente
      setAlunos(prev => prev.map(a => 
        a.id === selectedAluno.id 
          ? { ...alunoData, id: selectedAluno.id, id_ct: 'ct1', dataCadastro: selectedAluno.dataCadastro }
          : a
      ));
      setSelectedAluno(null);
      toast({
        title: "Aluno atualizado",
        description: "Os dados do aluno foram atualizados com sucesso.",
      });
    } else {
      // Adicionar novo aluno
      addAluno(alunoData);
      toast({
        title: "Aluno cadastrado",
        description: "O aluno foi cadastrado com sucesso.",
      });
    }
    setIsAddingAluno(false);
  };

  const handleEdit = (aluno: Aluno) => {
    setSelectedAluno(aluno);
    setIsAddingAluno(true);
  };

  const handleDelete = (id: string) => {
    setAlunos(prev => prev.filter(aluno => aluno.id !== id));
    toast({
      title: "Aluno excluído",
      description: "O aluno foi excluído com sucesso.",
      variant: "destructive",
    });
  };

  const handleImport = (alunos: Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'>[]) => {
    alunos.forEach(alunoData => {
      addAluno(alunoData);
    });
    
    toast({
      title: "Importação concluída",
      description: `${alunos.length} aluno(s) importado(s) com sucesso.`,
    });
  };

  if (loading) {
    return (
      <Layout title="Alunos">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ctdavid-red mx-auto mb-4"></div>
            <p className="text-ctdavid-light-gray">Carregando dados...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Alunos">
      <div className="space-y-6">
        {isAddingAluno ? (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>{selectedAluno ? 'Editar Aluno' : 'Novo Aluno'}</CardTitle>
            </CardHeader>
            <CardContent>
              <AlunoForm 
                initialData={selectedAluno || undefined}
                professores={professores}
                turmas={turmas}
                onSubmit={handleSubmitAluno}
                onCancel={() => {
                  setIsAddingAluno(false);
                  setSelectedAluno(null);
                }}
              />
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                <div className="relative w-full md:w-96">
                  <Search className="absolute top-2.5 left-3 h-4 w-4 text-ctdavid-light-gray" />
                  <Input
                    placeholder="Buscar alunos..."
                    className="pl-10 bg-ctdavid-black/50 border-ctdavid-gray/20 text-ctdavid-white"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="flex gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-[160px] justify-between">
                        <Filter className="mr-2 h-4 w-4" />
                        {professorFiltro}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[160px]">
                      <DropdownMenuGroup>
                        {professoresList.length > 1 ? (
                          professoresList.map((professor) => (
                            <DropdownMenuItem 
                              key={professor}
                              onClick={() => setProfessorFiltro(professor)}
                            >
                              {professor}
                            </DropdownMenuItem>
                          ))
                        ) : (
                          <DropdownMenuItem disabled>
                            Nenhum professor cadastrado ainda
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-[130px] justify-between">
                        <Filter className="mr-2 h-4 w-4" />
                        {turmaFiltro}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[130px]">
                      <DropdownMenuGroup>
                        {turmasList.length > 1 ? (
                          turmasList.map((turma) => (
                            <DropdownMenuItem 
                              key={turma}
                              onClick={() => setTurmaFiltro(turma)}
                            >
                              {turma}
                            </DropdownMenuItem>
                          ))
                        ) : (
                          <DropdownMenuItem disabled>
                            Nenhuma turma cadastrada ainda
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              
              <div className="flex gap-2 w-full md:w-auto">
                <Button 
                  onClick={() => setIsImportDialogOpen(true)}
                  variant="outline"
                  className="flex-1 md:flex-none"
                  disabled={professores.length === 0}
                  title={professores.length === 0 ? "Cadastre um professor primeiro" : ""}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Importar Planilha
                </Button>
                
                <Button 
                  onClick={() => setIsAddingAluno(true)}
                  className="bg-ctdavid-red hover:bg-ctdavid-red/80 text-white flex-1 md:flex-none"
                  disabled={professores.length === 0}
                  title={professores.length === 0 ? "Cadastre um professor primeiro" : ""}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Aluno
                </Button>
              </div>
            </div>
            
            {professores.length === 0 ? (
              <div className="text-center py-12">
                <User size={48} className="mx-auto text-ctdavid-light-gray mb-4" />
                <h3 className="text-lg font-medium text-ctdavid-white mb-2">Nenhum professor cadastrado</h3>
                <p className="text-ctdavid-light-gray mb-4">É necessário cadastrar pelo menos um professor antes de adicionar alunos</p>
                <Button asChild className="bg-ctdavid-red hover:bg-ctdavid-red/90">
                  <a href="/professores">
                    <Plus className="mr-2" size={16} /> Cadastrar Professor
                  </a>
                </Button>
              </div>
            ) : (
              <>
                <div className="rounded-lg overflow-hidden border border-ctdavid-gray/20">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-ctdavid-black">
                        <tr>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Nome</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Telefone</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">E-mail</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Graduação</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Turma</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Professor</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Status</th>
                          <th className="py-3 px-4 text-left text-sm font-semibold">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAlunos.map((aluno) => (
                          <tr key={aluno.id} className="border-t border-ctdavid-gray/20 hover:bg-ctdavid-black/30">
                            <td className="py-3 px-4 text-sm">{aluno.nome}</td>
                            <td className="py-3 px-4 text-sm">{aluno.telefone || '-'}</td>
                            <td className="py-3 px-4 text-sm">{aluno.email || '-'}</td>
                            <td className="py-3 px-4 text-sm">{aluno.graduacao || '-'}</td>
                            <td className="py-3 px-4 text-sm">{aluno.turmaNome}</td>
                            <td className="py-3 px-4 text-sm">
                              {aluno.professoresNomes && aluno.professoresNomes.length > 0 
                                ? aluno.professoresNomes.join(' e ') 
                                : aluno.professorNome}
                            </td>
                            <td className="py-3 px-4 text-sm">
                              <span className={`px-2 py-1 text-xs rounded-full ${aluno.status === 'Ativo' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-ctdavid-red'}`}>
                                {aluno.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-sm">
                              <div className="flex space-x-2">
                                <button 
                                  onClick={() => handleEdit(aluno)}
                                  className="p-1 hover:bg-ctdavid-gray/20 rounded-md"
                                >
                                  <Edit size={16} className="text-ctdavid-light-gray" />
                                </button>
                                <button 
                                  onClick={() => handleDelete(aluno.id)}
                                  className="p-1 hover:bg-ctdavid-gray/20 rounded-md"
                                >
                                  <Trash2 size={16} className="text-ctdavid-red" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {filteredAlunos.length === 0 && (
                  <div className="text-center py-12">
                    <User size={48} className="mx-auto text-ctdavid-light-gray mb-4" />
                    <h3 className="text-lg font-medium text-ctdavid-white mb-2">Nenhum aluno encontrado</h3>
                    <p className="text-ctdavid-light-gray mb-4">Comece cadastrando seu primeiro aluno</p>
                    <Button onClick={() => setIsAddingAluno(true)} className="bg-ctdavid-red hover:bg-ctdavid-red/90">
                      <Plus className="mr-2" size={16} /> Novo Aluno
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      <ImportDialog
        open={isImportDialogOpen}
        onOpenChange={setIsImportDialogOpen}
        professores={professores}
        turmas={turmas}
        onImport={handleImport}
        existingAlunos={alunos}
      />
    </Layout>
  );
}
