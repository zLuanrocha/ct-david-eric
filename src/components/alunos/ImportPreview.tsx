import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, CheckCircle, XCircle, Users, User } from "lucide-react";
import { ParsedData, MappingConfig, ImportResult } from "./ImportDialog";
import { Aluno, Professor, Turma } from "@/types";
import { format, parse, isValid } from "date-fns";

interface ImportPreviewProps {
  data: ParsedData;
  mapping: MappingConfig;
  professores: Professor[];
  turmas: Turma[];
  existingAlunos: Aluno[];
  onImportConfirm: (result: ImportResult, alunosToImport: Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'>[]) => void;
  onBack: () => void;
}

interface ProcessedRow {
  index: number;
  data: any;
  aluno: Partial<Aluno>;
  errors: string[];
  warnings: string[];
  isDuplicate: boolean;
}

interface MissingEntities {
  professores: string[];
  turmas: string[];
}

export function ImportPreview({ 
  data, 
  mapping, 
  professores, 
  turmas, 
  existingAlunos,
  onImportConfirm, 
  onBack 
}: ImportPreviewProps) {
  const [createMissingEntities, setCreateMissingEntities] = useState(true);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [isImporting, setIsImporting] = useState(false);

  const processedData = useMemo(() => {
    const processed: ProcessedRow[] = [];
    const missingEntities: MissingEntities = { professores: [], turmas: [] };

    data.rows.forEach((row, index) => {
      const aluno: Partial<Aluno> = {};
      const errors: string[] = [];
      const warnings: string[] = [];

      // Mapear dados usando o mapping
      Object.entries(mapping).forEach(([columnName, fieldName]) => {
        if (!fieldName) return;

        const columnIndex = data.headers.indexOf(columnName);
        const value = row[columnIndex];

        if (fieldName === 'nome') {
          if (!value || value.trim() === '') {
            errors.push('Nome é obrigatório');
          } else {
            aluno.nome = value.trim();
          }
        } else if (fieldName === 'dataNascimento' || fieldName === 'dataMatricula') {
          if (value) {
            try {
              // Tentar vários formatos de data
              let parsedDate: Date | null = null;
              const formats = ['dd/MM/yyyy', 'dd-MM-yyyy', 'yyyy-MM-dd', 'MM/dd/yyyy'];
              
              for (const formatStr of formats) {
                try {
                  parsedDate = parse(value, formatStr, new Date());
                  if (isValid(parsedDate)) break;
                } catch {
                  continue;
                }
              }

              if (parsedDate && isValid(parsedDate)) {
                aluno[fieldName] = format(parsedDate, 'yyyy-MM-dd');
              } else {
                errors.push(`Data inválida para ${fieldName}: ${value}`);
              }
            } catch {
              errors.push(`Formato de data inválido para ${fieldName}: ${value}`);
            }
          } else if (fieldName === 'dataNascimento' || fieldName === 'dataMatricula') {
            errors.push(`${fieldName === 'dataNascimento' ? 'Data de nascimento' : 'Data de matrícula'} é obrigatória`);
          }
        } else if (fieldName === 'professorNome') {
          if (value && value.trim() !== '') {
            const professorName = value.trim();
            const professorExists = professores.find(p => 
              p.nome.toLowerCase() === professorName.toLowerCase()
            );
            
            if (professorExists) {
              aluno.professorId = professorExists.id;
              aluno.professorNome = professorExists.nome;
            } else {
              if (!missingEntities.professores.includes(professorName)) {
                missingEntities.professores.push(professorName);
              }
              aluno.professorNome = professorName;
              if (!createMissingEntities) {
                warnings.push(`Professor "${professorName}" não encontrado`);
              }
            }
          } else {
            errors.push('Professor é obrigatório');
          }
        } else if (fieldName === 'turmaNome') {
          if (value && value.trim() !== '') {
            const turmaName = value.trim();
            const turmaExists = turmas.find(t => 
              t.nome.toLowerCase() === turmaName.toLowerCase()
            );
            
            if (turmaExists) {
              aluno.turmaId = turmaExists.id;
              aluno.turmaNome = turmaExists.nome;
            } else {
              if (!missingEntities.turmas.includes(turmaName)) {
                missingEntities.turmas.push(turmaName);
              }
              aluno.turmaNome = turmaName;
              if (!createMissingEntities) {
                warnings.push(`Turma "${turmaName}" não encontrada`);
              }
            }
          } else {
            errors.push('Turma é obrigatória');
          }
        } else if (fieldName === 'status') {
          if (value) {
            const status = value.toLowerCase().trim();
            if (['ativo', 'ativa', 'active'].includes(status)) {
              aluno.status = 'Ativo';
            } else if (['inativo', 'inativa', 'inactive'].includes(status)) {
              aluno.status = 'Inativo';
            } else {
              warnings.push(`Status "${value}" não reconhecido, usando "Ativo"`);
              aluno.status = 'Ativo';
            }
          } else {
            aluno.status = 'Ativo';
          }
        } else if (fieldName === 'valorMensalidade') {
          if (value) {
            const valor = parseFloat(value.toString().replace(',', '.'));
            if (!isNaN(valor)) {
              aluno.valorMensalidade = valor;
            } else {
              warnings.push(`Valor de mensalidade inválido: ${value}`);
              aluno.valorMensalidade = 0;
            }
          } else {
            aluno.valorMensalidade = 0;
          }
        } else {
          // Outros campos opcionais
          if (value && value.trim() !== '') {
            (aluno as any)[fieldName] = value.trim();
          }
        }
      });

      // Verificar duplicatas apenas se o aluno tiver nome
      const isDuplicate = aluno.nome ? existingAlunos.some(existing => 
        existing.nome.toLowerCase() === aluno.nome?.toLowerCase() &&
        existing.dataNascimento === aluno.dataNascimento
      ) : false;

      if (isDuplicate) {
        warnings.push('Aluno já existe no sistema');
      }

      processed.push({
        index,
        data: row,
        aluno,
        errors,
        warnings,
        isDuplicate
      });
    });

    return { processed, missingEntities };
  }, [data, mapping, professores, turmas, existingAlunos, createMissingEntities]);

  const validRows = processedData.processed.filter(row => row.errors.length === 0);
  const errorRows = processedData.processed.filter(row => row.errors.length > 0);

  const handleRowSelection = (rowIndex: number, checked: boolean) => {
    if (checked) {
      setSelectedRows(prev => [...prev, rowIndex]);
    } else {
      setSelectedRows(prev => prev.filter(i => i !== rowIndex));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(validRows.map(row => row.index));
    } else {
      setSelectedRows([]);
    }
  };

  const handleImport = async () => {
    setIsImporting(true);

    try {
      const rowsToImport = processedData.processed.filter(row => 
        selectedRows.includes(row.index) && row.errors.length === 0
      );

      const createdProfessores: Professor[] = [];
      const createdTurmas: Turma[] = [];

      // Criar professores faltantes se necessário
      if (createMissingEntities) {
        for (const professorName of processedData.missingEntities.professores) {
          const newProfessor: Professor = {
            id: `prof_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            nome: professorName,
            email: `${professorName.toLowerCase().replace(/\s/g, '.')}@exemplo.com`,
            telefone: '',
            especialidade: 'Geral',
            percentual: 50,
            turmas: [],
            dataContratacao: format(new Date(), 'yyyy-MM-dd'),
            status: 'Ativo',
            id_ct: 'ct1'
          };
          createdProfessores.push(newProfessor);
        }

        // Criar turmas faltantes se necessário
        for (const turmaName of processedData.missingEntities.turmas) {
          const newTurma: Turma = {
            id: `turma_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            nome: turmaName,
            professorId: '',
            dias: ['Segunda', 'Quarta', 'Sexta'],
            horario: '19:00',
            nivel: 'Iniciante',
            capacidadeMaxima: 20,
            id_ct: 'ct1'
          };
          createdTurmas.push(newTurma);
        }
      }

      // Preparar alunos para importação
      const alunosToImport = rowsToImport.map(row => {
        const aluno = { ...row.aluno };
        
        // Associar IDs de professores/turmas criados
        if (!aluno.professorId && aluno.professorNome) {
          const createdProf = createdProfessores.find(p => p.nome === aluno.professorNome);
          if (createdProf) {
            aluno.professorId = createdProf.id;
          }
        }

        if (!aluno.turmaId && aluno.turmaNome) {
          const createdTurma = createdTurmas.find(t => t.nome === aluno.turmaNome);
          if (createdTurma) {
            aluno.turmaId = createdTurma.id;
          }
        }

        return aluno as Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'>;
      });

      const result: ImportResult = {
        success: alunosToImport.length,
        errors: errorRows.map(row => ({
          row: row.index + 1,
          error: row.errors.join(', '),
          data: row.data
        })),
        created: {
          professores: createdProfessores,
          turmas: createdTurmas
        }
      };

      // Passar os alunos processados para o componente pai
      onImportConfirm(result, alunosToImport);
    } catch (error) {
      console.error('Erro na importação:', error);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center p-4">
            <CheckCircle className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Válidos</p>
              <p className="text-2xl font-bold">{validRows.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-4">
            <XCircle className="h-8 w-8 text-red-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Com Erros</p>
              <p className="text-2xl font-bold">{errorRows.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-4">
            <AlertTriangle className="h-8 w-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Selecionados</p>
              <p className="text-2xl font-bold">{selectedRows.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {(processedData.missingEntities.professores.length > 0 || processedData.missingEntities.turmas.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2" />
              Entidades não encontradas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {processedData.missingEntities.professores.length > 0 && (
              <div>
                <h4 className="font-medium flex items-center mb-2">
                  <User className="h-4 w-4 mr-2" />
                  Professores: {processedData.missingEntities.professores.join(', ')}
                </h4>
              </div>
            )}

            {processedData.missingEntities.turmas.length > 0 && (
              <div>
                <h4 className="font-medium flex items-center mb-2">
                  <Users className="h-4 w-4 mr-2" />
                  Turmas: {processedData.missingEntities.turmas.join(', ')}
                </h4>
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Checkbox
                id="create-missing"
                checked={createMissingEntities}
                onCheckedChange={(checked) => setCreateMissingEntities(checked === true)}
              />
              <label htmlFor="create-missing" className="text-sm">
                Criar automaticamente professores e turmas que não existem
              </label>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Dados para importação</CardTitle>
          <div className="flex items-center space-x-2">
            <Checkbox
              checked={selectedRows.length === validRows.length && validRows.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <span className="text-sm">Selecionar todos os válidos</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sel.</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Turma</TableHead>
                  <TableHead>Professor</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {processedData.processed.map((row) => (
                  <TableRow 
                    key={row.index}
                    className={`
                      ${row.errors.length > 0 ? 'bg-red-50' : ''}
                      ${row.warnings.length > 0 ? 'bg-yellow-50' : ''}
                      ${row.isDuplicate ? 'bg-orange-50' : ''}
                    `}
                  >
                    <TableCell>
                      {row.errors.length === 0 ? (
                        <Checkbox
                          checked={selectedRows.includes(row.index)}
                          onCheckedChange={(checked) => handleRowSelection(row.index, checked as boolean)}
                        />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div>{row.aluno.nome || '-'}</div>
                        {row.errors.length > 0 && (
                          <div className="text-xs text-red-600 mt-1">
                            {row.errors.join(', ')}
                          </div>
                        )}
                        {row.warnings.length > 0 && (
                          <div className="text-xs text-yellow-600 mt-1">
                            {row.warnings.join(', ')}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{row.aluno.turmaNome || '-'}</TableCell>
                    <TableCell>{row.aluno.professorNome || '-'}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        row.errors.length > 0 
                          ? 'bg-red-100 text-red-700'
                          : row.warnings.length > 0
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-green-100 text-green-700'
                      }`}>
                        {row.errors.length > 0 ? 'Erro' : row.warnings.length > 0 ? 'Aviso' : 'OK'}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Voltar
        </Button>
        <Button 
          onClick={handleImport}
          disabled={selectedRows.length === 0 || isImporting}
        >
          {isImporting ? 'Importando...' : `Importar ${selectedRows.length} alunos`}
        </Button>
      </div>
    </div>
  );
}