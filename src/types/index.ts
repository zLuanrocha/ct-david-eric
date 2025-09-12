
// Tipos centralizados para todo o sistema
export interface Turma {
  id: string;
  nome: string;
  professorId: string;
  professorNome?: string;
  dias: string[];
  horario: string;
  nivel: "Iniciante" | "Intermediário" | "Avançado";
  capacidadeMaxima: number;
  id_ct: string;
}

export interface Aluno {
  id: string;
  nome: string;
  dataNascimento: string;
  dataMatricula: string;
  professorId: string;
  professorNome?: string;
  turmaId: string;
  turmaNome?: string;
  valorMensalidade: number;
  email?: string;
  telefone?: string;
  graduacao?: string;
  status: "Ativo" | "Inativo";
  dataCadastro: string;
  id_ct: string;
}

export interface Mensalidade {
  id: string;
  alunoId: string;
  alunoNome?: string;
  mes: number;
  ano: number;
  valor: number;
  desconto?: number;
  valorFinal: number;
  statusPagamento: "Pago" | "Pendente" | "Atrasado";
  dataPagamento?: string;
  dataVencimento: string;
  formaPagamento?: string;
  id_ct: string;
}

export interface ProdutoVendido {
  id: string;
  produto: string;
  valor: number;
  dataVenda: string;
  quantidade: number;
  id_ct: string;
}

export interface Professor {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  especialidade: string;
  percentual: number;
  turmas: string[];
  dataContratacao: string;
  status: "Ativo" | "Inativo";
  id_ct: string;
}

export interface DashboardStats {
  totalAlunos: number;
  totalArrecadado: number;
  totalVencidas: number;
  totalVendas: number;
  totalComissoes: number;
}
