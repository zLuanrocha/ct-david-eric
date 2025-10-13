import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileUpload } from "./FileUpload";
import { ColumnMapping } from "./ColumnMapping";
import { ImportPreview } from "./ImportPreview";
import { ImportResults } from "./ImportResults";
import { Aluno, Professor, Turma } from "@/types";

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  professores: Professor[];
  turmas: Turma[];
  onImport: (alunos: Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'>[]) => void;
  existingAlunos: Aluno[];
}

export type ImportStep = 'upload' | 'mapping' | 'preview' | 'results';

export interface ParsedData {
  headers: string[];
  rows: any[][];
}

export interface MappingConfig {
  [key: string]: string | null;
}

export interface ImportResult {
  success: number;
  errors: { row: number; error: string; data: any }[];
  created: {
    professores: Professor[];
    turmas: Turma[];
  };
}

export function ImportDialog({ 
  open, 
  onOpenChange, 
  professores, 
  turmas, 
  onImport,
  existingAlunos 
}: ImportDialogProps) {
  const [step, setStep] = useState<ImportStep>('upload');
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [mapping, setMapping] = useState<MappingConfig>({});
  const [importResult, setImportResult] = useState<ImportResult | null>(null);

  const handleFileUpload = (data: ParsedData) => {
    setParsedData(data);
    setStep('mapping');
  };

  const handleMappingComplete = (mappingConfig: MappingConfig) => {
    setMapping(mappingConfig);
    setStep('preview');
  };

  const handleImportConfirm = (result: ImportResult, alunosToImport: Omit<Aluno, 'id' | 'id_ct' | 'dataCadastro'>[]) => {
    onImport(alunosToImport);
    setImportResult(result);
    setStep('results');
  };

  const handleClose = () => {
    setStep('upload');
    setParsedData(null);
    setMapping({});
    setImportResult(null);
    onOpenChange(false);
  };

  const handleBack = () => {
    switch (step) {
      case 'mapping':
        setStep('upload');
        break;
      case 'preview':
        setStep('mapping');
        break;
      case 'results':
        setStep('preview');
        break;
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 'upload' && 'Importar Planilha de Alunos'}
            {step === 'mapping' && 'Mapear Colunas'}
            {step === 'preview' && 'Visualizar Dados'}
            {step === 'results' && 'Resultado da Importação'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {step === 'upload' && (
            <FileUpload onFileUploaded={handleFileUpload} />
          )}

          {step === 'mapping' && parsedData && (
            <ColumnMapping 
              headers={parsedData.headers}
              sampleData={parsedData.rows[0] || []}
              onMappingComplete={handleMappingComplete}
              onBack={handleBack}
            />
          )}

          {step === 'preview' && parsedData && (
            <ImportPreview
              data={parsedData}
              mapping={mapping}
              professores={professores}
              turmas={turmas}
              existingAlunos={existingAlunos}
              onImportConfirm={handleImportConfirm}
              onBack={handleBack}
            />
          )}

          {step === 'results' && importResult && (
            <ImportResults
              result={importResult}
              onClose={handleClose}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}