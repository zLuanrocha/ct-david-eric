
import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Plus, Edit, Trash2, Clock, Users, GraduationCap, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TurmaForm } from "@/components/turmas/TurmaForm";
import { useAppData } from "@/hooks/useAppData";
import { Turma } from "@/types";

export default function Turmas() {
  const [isAddingTurma, setIsAddingTurma] = useState(false);
  const [selectedTurma, setSelectedTurma] = useState<Turma | null>(null);
  const { turmas, professores, loading, addTurma, updateTurma, deleteTurma, getAlunosMatriculadosPorTurma } = useAppData();

  const handleSubmitTurma = (turmaData: Omit<Turma, 'id' | 'id_ct'>) => {
    if (selectedTurma) {
      // Editar turma existente
      updateTurma(selectedTurma.id, turmaData);
      setSelectedTurma(null);
    } else {
      // Adicionar nova turma
      addTurma(turmaData);
    }
    setIsAddingTurma(false);
  };

  const handleEditTurma = (turma: Turma) => {
    setSelectedTurma(turma);
    setIsAddingTurma(true);
  };

  const handleDeleteTurma = (id: string) => {
    deleteTurma(id);
  };

  const getNivelBadgeColor = (nivel: string) => {
    switch (nivel) {
      case 'Iniciante':
        return 'bg-green-500';
      case 'Intermediário':
        return 'bg-yellow-500';
      case 'Avançado':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <Layout title="Turmas">
      <div className="space-y-6">
        {isAddingTurma ? (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>{selectedTurma ? 'Editar Turma' : 'Nova Turma'}</CardTitle>
            </CardHeader>
            <CardContent>
              <TurmaForm 
                initialData={selectedTurma || undefined}
                professores={professores}
                onSubmit={handleSubmitTurma}
                onCancel={() => {
                  setIsAddingTurma(false);
                  setSelectedTurma(null);
                }}
              />
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-ctdavid-white">Turmas</h2>
              <Button 
                onClick={() => setIsAddingTurma(true)} 
                className="bg-ctdavid-red hover:bg-ctdavid-red/90"
              >
                <Plus className="mr-1" size={18} /> Nova Turma
              </Button>
            </div>

            {turmas.length > 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome da Turma</TableHead>
                        <TableHead>Professor</TableHead>
                        <TableHead>Dias da Semana</TableHead>
                        <TableHead>Horário</TableHead>
                        <TableHead>Nível</TableHead>
                        <TableHead>Capacidade Máxima</TableHead>
                        <TableHead>Alunos Matriculados</TableHead>
                        <TableHead>Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {turmas.map((turma) => {
                        const alunosMatriculados = getAlunosMatriculadosPorTurma(turma.id);
                        const ocupacaoPercentual = (alunosMatriculados / turma.capacidadeMaxima) * 100;
                        
                        return (
                          <TableRow key={turma.id}>
                            <TableCell className="font-medium">{turma.nome}</TableCell>
                             <TableCell>
                               <div className="flex items-center gap-2">
                                 <Users size={16} className="text-ctdavid-light-gray" />
                                 {turma.professoresNomes && turma.professoresNomes.length > 0 
                                   ? turma.professoresNomes.join(' e ')
                                   : turma.professorNome
                                 }
                               </div>
                             </TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {turma.dias.map((dia) => (
                                  <Badge key={dia} variant="outline" className="text-xs">
                                    {dia.slice(0, 3)}
                                  </Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Clock size={16} className="text-ctdavid-light-gray" />
                                {turma.horario}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={`${getNivelBadgeColor(turma.nivel)} text-white`}>
                                {turma.nivel}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <GraduationCap size={16} className="text-ctdavid-light-gray" />
                                {turma.capacidadeMaxima}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <UserCheck size={16} className="text-ctdavid-light-gray" />
                                <span className={ocupacaoPercentual > 90 ? 'text-ctdavid-red font-semibold' : ''}>
                                  {alunosMatriculados}
                                </span>
                                <span className="text-ctdavid-light-gray text-sm">
                                  ({ocupacaoPercentual.toFixed(0)}%)
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditTurma(turma)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit size={14} />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteTurma(turma.id)}
                                  className="h-8 w-8 p-0 text-ctdavid-red hover:text-ctdavid-red"
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <div className="text-center py-12">
                <Users size={48} className="mx-auto text-ctdavid-light-gray mb-4" />
                <h3 className="text-lg font-medium text-ctdavid-white mb-2">Nenhuma turma cadastrada</h3>
                <p className="text-ctdavid-light-gray mb-4">Comece criando sua primeira turma</p>
                <Button onClick={() => setIsAddingTurma(true)} className="bg-ctdavid-red hover:bg-ctdavid-red/90">
                  <Plus className="mr-2" size={16} /> Nova Turma
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
