import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, Users, User, AlertTriangle } from "lucide-react";
import { ImportResult } from "./ImportDialog";

interface ImportResultsProps {
  result: ImportResult;
  onClose: () => void;
}

export function ImportResults({ result, onClose }: ImportResultsProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Importação Concluída!</h2>
        <p className="text-gray-600">
          {result.success} aluno(s) importado(s) com sucesso
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="flex items-center p-4">
            <CheckCircle className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Importados</p>
              <p className="text-2xl font-bold">{result.success}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-4">
            <XCircle className="h-8 w-8 text-red-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Com Erros</p>
              <p className="text-2xl font-bold">{result.errors.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {(result.created.professores.length > 0 || result.created.turmas.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <AlertTriangle className="h-5 w-5 text-green-500 mr-2" />
              Entidades criadas automaticamente
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.created.professores.length > 0 && (
              <div>
                <h4 className="font-medium flex items-center mb-2">
                  <User className="h-4 w-4 mr-2" />
                  Professores criados ({result.created.professores.length}):
                </h4>
                <ul className="list-disc list-inside text-sm text-gray-600 ml-6">
                  {result.created.professores.map((prof, index) => (
                    <li key={index}>{prof.nome}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.created.turmas.length > 0 && (
              <div>
                <h4 className="font-medium flex items-center mb-2">
                  <Users className="h-4 w-4 mr-2" />
                  Turmas criadas ({result.created.turmas.length}):
                </h4>
                <ul className="list-disc list-inside text-sm text-gray-600 ml-6">
                  {result.created.turmas.map((turma, index) => (
                    <li key={index}>{turma.nome}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {result.errors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center text-red-600">
              <XCircle className="h-5 w-5 mr-2" />
              Registros com erro
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-48 overflow-y-auto">
              <div className="space-y-2">
                {result.errors.map((error, index) => (
                  <div 
                    key={index}
                    className="p-3 bg-red-50 border border-red-200 rounded-md"
                  >
                    <p className="font-medium text-red-800">
                      Linha {error.row}: {error.error}
                    </p>
                    <p className="text-xs text-red-600 mt-1">
                      Dados: {Array.isArray(error.data) ? error.data.join(' | ') : String(error.data)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium mb-2">Próximos passos:</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Verifique os dados importados na lista de alunos</li>
          {result.created.professores.length > 0 && (
            <li>• Configure os dados completos dos professores criados</li>
          )}
          {result.created.turmas.length > 0 && (
            <li>• Configure horários e detalhes das turmas criadas</li>
          )}
          {result.errors.length > 0 && (
            <li>• Corrija os dados com erro e importe novamente se necessário</li>
          )}
        </ul>
      </div>

      <div className="flex justify-center">
        <Button onClick={onClose} size="lg">
          Concluir
        </Button>
      </div>
    </div>
  );
}