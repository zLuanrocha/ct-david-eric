import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MappingConfig } from "./ImportDialog";

interface ColumnMappingProps {
  headers: string[];
  sampleData: any[];
  onMappingComplete: (mapping: MappingConfig) => void;
  onBack: () => void;
}

const FIELD_OPTIONS = [
  { value: 'nome', label: 'Nome do Aluno' },
  { value: 'dataNascimento', label: 'Data de Nascimento' },
  { value: 'email', label: 'Email' },
  { value: 'telefone', label: 'Telefone' },
  { value: 'turmaNome', label: 'Nome da Turma' },
  { value: 'professorNome', label: 'Nome do Professor' },
  { value: 'dataMatricula', label: 'Data de Matrícula' },
  { value: 'status', label: 'Status' },
  { value: 'graduacao', label: 'Graduação' },
  { value: 'valorMensalidade', label: 'Valor da Mensalidade' },
];

export function ColumnMapping({ headers, sampleData, onMappingComplete, onBack }: ColumnMappingProps) {
  const [mapping, setMapping] = useState<MappingConfig>({});

  useEffect(() => {
    // Auto-mapping baseado em similaridade de nomes
    const autoMapping: MappingConfig = {};
    
    headers.forEach(header => {
      const normalizedHeader = header.toLowerCase().trim();
      
      // Mapeamento automático baseado em palavras-chave
      if (normalizedHeader.includes('nome') && !normalizedHeader.includes('turma') && !normalizedHeader.includes('professor')) {
        autoMapping[header] = 'nome';
      } else if (normalizedHeader.includes('nascimento') || normalizedHeader.includes('nasc')) {
        autoMapping[header] = 'dataNascimento';
      } else if (normalizedHeader.includes('email') || normalizedHeader.includes('e-mail')) {
        autoMapping[header] = 'email';
      } else if (normalizedHeader.includes('telefone') || normalizedHeader.includes('fone') || normalizedHeader.includes('celular')) {
        autoMapping[header] = 'telefone';
      } else if (normalizedHeader.includes('turma')) {
        autoMapping[header] = 'turmaNome';
      } else if (normalizedHeader.includes('professor') || normalizedHeader.includes('instrutor')) {
        autoMapping[header] = 'professorNome';
      } else if (normalizedHeader.includes('matricula') || normalizedHeader.includes('matrícula')) {
        autoMapping[header] = 'dataMatricula';
      } else if (normalizedHeader.includes('status') || normalizedHeader.includes('situacao') || normalizedHeader.includes('situação')) {
        autoMapping[header] = 'status';
      } else if (normalizedHeader.includes('graduacao') || normalizedHeader.includes('graduação') || normalizedHeader.includes('faixa')) {
        autoMapping[header] = 'graduacao';
      } else if (normalizedHeader.includes('valor') || normalizedHeader.includes('mensalidade') || normalizedHeader.includes('preço') || normalizedHeader.includes('preco')) {
        autoMapping[header] = 'valorMensalidade';
      }
    });

    setMapping(autoMapping);
  }, [headers]);

  const handleMappingChange = (header: string, field: string | null) => {
    setMapping(prev => ({
      ...prev,
      [header]: field
    }));
  };

  const canProceed = () => {
    const requiredFields = ['nome', 'dataNascimento', 'dataMatricula', 'turmaNome', 'professorNome'];
    const mappedFields = Object.values(mapping).filter(Boolean);
    
    return requiredFields.every(field => mappedFields.includes(field));
  };

  const getUsedFields = () => {
    return Object.values(mapping).filter(Boolean);
  };

  return (
    <div className="space-y-6">
      <div className="text-sm text-gray-600">
        Mapeie as colunas da sua planilha para os campos do sistema. 
        Os campos <strong>Nome, Data de Nascimento, Data de Matrícula, Turma e Professor</strong> são obrigatórios.
      </div>

      <div className="grid gap-4">
        {headers.map((header, index) => (
          <Card key={header}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Coluna: {header}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="text-xs text-gray-500">
                  Exemplo: {sampleData[index] || 'Vazio'}
                </div>
                
                <Select
                  value={mapping[header] || ''}
                  onValueChange={(value) => handleMappingChange(header, value || null)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um campo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Não mapear</SelectItem>
                    {FIELD_OPTIONS.map(option => {
                      const isUsed = getUsedFields().includes(option.value) && mapping[header] !== option.value;
                      return (
                        <SelectItem 
                          key={option.value} 
                          value={option.value}
                          disabled={isUsed}
                        >
                          {option.label} {isUsed && '(já mapeado)'}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Voltar
        </Button>
        <Button 
          onClick={() => onMappingComplete(mapping)}
          disabled={!canProceed()}
        >
          Continuar
        </Button>
      </div>

      {!canProceed() && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-yellow-700 text-sm">
            Mapeie pelo menos os campos obrigatórios: Nome, Data de Nascimento, Data de Matrícula, Turma e Professor.
          </p>
        </div>
      )}
    </div>
  );
}