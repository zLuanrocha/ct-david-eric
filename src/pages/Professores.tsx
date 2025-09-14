
import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfessorForm } from "@/components/professores/ProfessorForm";
import { ProfessorList } from "@/components/professores/ProfessorList";
import { RelatoriosPagamento } from "@/components/professores/RelatoriosPagamento";
import { RelatorioFinanceiroDetalhado } from "@/components/professores/RelatorioFinanceiroDetalhado";
import { LancamentoValores } from "@/components/professores/LancamentoValores";
import { PersonalizacaoForm } from "@/components/configuracoes/PersonalizacaoForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppData } from "@/hooks/useAppData";
import { useToast } from "@/hooks/use-toast";
import { Professor } from "@/types";

interface Lancamento {
  id: string;
  professorId: string;
  tipo: "receita" | "desconto";
  descricao: string;
  valor: number;
  data: string;
}

export default function Professores() {
  const [isAddingProfessor, setIsAddingProfessor] = useState(false);
  const [selectedProfessor, setSelectedProfessor] = useState<Professor | null>(null);
  const { professores, loading, addProfessor, setProfessores } = useAppData();
  const { toast } = useToast();

  const [lancamentos, setLancamentos] = useState<Lancamento[]>([
    {
      id: "1",
      professorId: "1",
      tipo: "receita",
      descricao: "Aula extra",
      valor: 150,
      data: "2024-04-15"
    },
    {
      id: "2",
      professorId: "1",
      tipo: "desconto",
      descricao: "Adiantamento",
      valor: 200,
      data: "2024-04-10"
    },
    {
      id: "3",
      professorId: "2",
      tipo: "receita",
      descricao: "Workshop",
      valor: 300,
      data: "2024-04-20"
    }
  ]);

  const handleSubmitProfessor = (professorData: Omit<Professor, 'id' | 'id_ct' | 'turmas'>) => {
    if (selectedProfessor) {
      // Editar professor existente
      setProfessores(prev => prev.map(p => 
        p.id === selectedProfessor.id 
          ? { ...professorData, id: selectedProfessor.id, turmas: selectedProfessor.turmas, id_ct: 'ct1' } 
          : p
      ));
      setSelectedProfessor(null);
      toast({
        title: "Professor atualizado",
        description: "Os dados do professor foram atualizados com sucesso.",
      });
    } else {
      // Adicionar novo professor
      addProfessor(professorData);
      toast({
        title: "Professor cadastrado",
        description: "O professor foi cadastrado com sucesso.",
      });
    }
    setIsAddingProfessor(false);
  };

  const handleEditProfessor = (professor: Professor) => {
    setSelectedProfessor(professor);
    setIsAddingProfessor(true);
  };

  const handleDeleteProfessor = (id: string) => {
    setProfessores(prev => prev.filter(professor => professor.id !== id));
    // Também remove os lançamentos associados
    setLancamentos(prev => prev.filter(lancamento => lancamento.professorId !== id));
    toast({
      title: "Professor excluído",
      description: "O professor foi excluído com sucesso.",
      variant: "destructive",
    });
  };

  const handleAddLancamento = (lancamento: Omit<Lancamento, 'id'>) => {
    const newLancamento = {
      ...lancamento,
      id: `${Date.now()}`,
    };
    setLancamentos([...lancamentos, newLancamento]);
    toast({
      title: "Lançamento adicionado",
      description: "O lançamento foi registrado com sucesso.",
    });
  };

  const handleDeleteLancamento = (id: string) => {
    setLancamentos(prev => prev.filter(lancamento => lancamento.id !== id));
    toast({
      title: "Lançamento excluído",
      description: "O lançamento foi excluído com sucesso.",
      variant: "destructive",
    });
  };

  return (
    <Layout title="Gestão de Professores">
      <div className="space-y-6">
        {isAddingProfessor ? (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>{selectedProfessor ? 'Editar Professor' : 'Adicionar Professor'}</CardTitle>
            </CardHeader>
            <CardContent>
              <ProfessorForm 
                initialData={selectedProfessor || undefined}
                onSubmit={handleSubmitProfessor} 
                onCancel={() => {
                  setIsAddingProfessor(false);
                  setSelectedProfessor(null);
                }} 
              />
            </CardContent>
          </Card>
        ) : (
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-ctdavid-white">Professores</h2>
            <Button 
              onClick={() => setIsAddingProfessor(true)} 
              className="bg-ctdavid-red hover:bg-ctdavid-red/90"
            >
              <Plus className="mr-1" size={18} /> Adicionar Professor
            </Button>
          </div>
        )}

        <Tabs defaultValue="lista" className="w-full">
          <TabsList className="bg-ctdavid-black">
            <TabsTrigger value="lista">Lista de Professores</TabsTrigger>
            <TabsTrigger value="pagamentos">Cálculo de Pagamentos</TabsTrigger>
            <TabsTrigger value="relatorio-detalhado">Relatório Financeiro</TabsTrigger>
            <TabsTrigger value="lancamentos">Lançamentos Adicionais</TabsTrigger>
            <TabsTrigger value="personalizacao">Personalização</TabsTrigger>
          </TabsList>
          
          <TabsContent value="lista" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <ProfessorList 
                  professors={professores}
                  onEdit={handleEditProfessor}
                  onDelete={handleDeleteProfessor}
                />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="pagamentos" className="mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Relatório de Pagamentos</CardTitle>
              </CardHeader>
              <CardContent>
                <RelatoriosPagamento 
                  professors={professores} 
                  lancamentos={lancamentos} 
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="relatorio-detalhado" className="mt-4">
            <RelatorioFinanceiroDetalhado 
              professors={professores} 
              lancamentos={lancamentos} 
            />
          </TabsContent>

          <TabsContent value="lancamentos" className="mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Lançamentos Adicionais</CardTitle>
              </CardHeader>
              <CardContent>
                <LancamentoValores 
                  professors={professores}
                  lancamentos={lancamentos}
                  onAdd={handleAddLancamento}
                  onDelete={handleDeleteLancamento}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="personalizacao" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <PersonalizacaoForm />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
