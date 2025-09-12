
import { useState } from "react";
import { Edit, Trash2, Users, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Professor } from "@/types";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface ProfessorListProps {
  professors: Professor[];
  onEdit: (professor: Professor) => void;
  onDelete: (id: string) => void;
}

export function ProfessorList({ professors, onEdit, onDelete }: ProfessorListProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<{open: boolean, professor: Professor | null}>({
    open: false,
    professor: null
  });

  const handleDeleteClick = (professor: Professor) => {
    setDeleteConfirm({ open: true, professor });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirm.professor) {
      onDelete(deleteConfirm.professor.id);
      setDeleteConfirm({ open: false, professor: null });
    }
  };

  return (
    <>
      <div className="space-y-4">
        {professors.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-ctdavid-light-gray">Nenhum professor cadastrado ainda.</p>
          </div>
        ) : (
          professors.map((professor) => (
            <div key={professor.id} className="bg-ctdavid-black/50 rounded-lg p-4 border border-ctdavid-gray/20">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-ctdavid-white">{professor.nome}</h3>
                    <Badge variant={professor.status === 'Ativo' ? 'default' : 'secondary'}>
                      {professor.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-ctdavid-light-gray">
                    <div className="flex items-center gap-2">
                      <Mail size={16} />
                      {professor.email}
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={16} />
                      {professor.telefone}
                    </div>
                    <div>
                      <span className="font-medium">Especialidade:</span> {professor.especialidade}
                    </div>
                    <div>
                      <span className="font-medium">Comissão:</span> {professor.percentual}%
                    </div>
                    <div>
                      <span className="font-medium">Contratação:</span> {new Date(professor.dataContratacao).toLocaleDateString('pt-BR')}
                    </div>
                    <div className="flex items-center gap-2">
                      <Users size={16} />
                      <span className="font-medium">Turmas:</span> {professor.turmas?.length || 0}
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(professor)}
                    className="h-8 w-8 p-0 hover:bg-ctdavid-gray/20"
                    title="Editar professor"
                  >
                    <Edit size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteClick(professor)}
                    className="h-8 w-8 p-0 text-ctdavid-red hover:text-ctdavid-red hover:bg-ctdavid-red/10"
                    title="Excluir professor"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={deleteConfirm.open}
        onOpenChange={(open) => setDeleteConfirm({ open, professor: null })}
        title="Excluir Professor"
        description={`Tem certeza que deseja excluir o professor "${deleteConfirm.professor?.nome}"? Esta ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </>
  );
}
