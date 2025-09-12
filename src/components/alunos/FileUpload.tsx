import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, FileText, X } from "lucide-react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { ParsedData } from "./ImportDialog";

interface FileUploadProps {
  onFileUploaded: (data: ParsedData) => void;
}

export function FileUpload({ onFileUploaded }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    setError(null);
    setSelectedFile(file);
    
    const fileType = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xlsx', 'xls'].includes(fileType || '')) {
      setError('Formato de arquivo não suportado. Use CSV ou Excel (.xlsx, .xls)');
      return;
    }

    setIsProcessing(true);

    try {
      if (fileType === 'csv') {
        await parseCSV(file);
      } else {
        await parseExcel(file);
      }
    } catch (err) {
      setError('Erro ao processar arquivo: ' + (err as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  const parseCSV = (file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: false,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error('Erro ao ler CSV: ' + results.errors[0].message));
            return;
          }

          const data = results.data as string[][];
          if (data.length === 0) {
            reject(new Error('Arquivo vazio'));
            return;
          }

          const headers = data[0];
          const rows = data.slice(1);

          onFileUploaded({ headers, rows });
          resolve();
        },
        error: (error) => reject(error)
      });
    });
  };

  const parseExcel = async (file: File): Promise<void> => {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
    
    if (jsonData.length === 0) {
      throw new Error('Planilha vazia');
    }

    const headers = (jsonData[0] as string[]) || [];
    const rows = jsonData.slice(1) as any[][];

    onFileUploaded({ headers, rows });
  };

  const removeFile = () => {
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-6">
          {!selectedFile ? (
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragging 
                  ? 'border-primary bg-primary/5' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={() => setIsDragging(true)}
              onDragLeave={() => setIsDragging(false)}
            >
              <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">
                Selecione ou arraste um arquivo
              </h3>
              <p className="text-gray-500 mb-4">
                Suporte para arquivos CSV e Excel (.xlsx, .xls)
              </p>
              <Button 
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
              >
                Escolher Arquivo
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <FileText className="h-8 w-8 text-blue-500" />
                <div>
                  <p className="font-medium">{selectedFile.name}</p>
                  <p className="text-sm text-gray-500">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <Button 
                onClick={removeFile}
                variant="ghost" 
                size="sm"
                disabled={isProcessing}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {isProcessing && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-blue-600 text-sm">Processando arquivo...</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium mb-2">Formato esperado da planilha:</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p>• <strong>Nome:</strong> Nome completo do aluno</p>
          <p>• <strong>Data de Nascimento:</strong> DD/MM/AAAA</p>
          <p>• <strong>Email:</strong> email@exemplo.com</p>
          <p>• <strong>Telefone:</strong> (11) 99999-9999</p>
          <p>• <strong>Turma:</strong> Nome da turma</p>
          <p>• <strong>Professor:</strong> Nome do professor</p>
          <p>• <strong>Data de Matrícula:</strong> DD/MM/AAAA</p>
          <p>• <strong>Status:</strong> Ativo ou Inativo</p>
        </div>
      </div>
    </div>
  );
}