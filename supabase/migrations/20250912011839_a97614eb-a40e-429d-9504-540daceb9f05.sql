-- Criar tabelas para o sistema de gestão CT

-- Tabela de professores
CREATE TABLE public.professores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  telefone TEXT NOT NULL,
  especialidade TEXT NOT NULL,
  percentual DECIMAL(5,2) NOT NULL DEFAULT 0,
  turmas TEXT[] DEFAULT '{}',
  data_contratacao DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'Ativo' CHECK (status IN ('Ativo', 'Inativo')),
  id_ct TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de turmas
CREATE TABLE public.turmas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  professor_id UUID REFERENCES public.professores(id),
  professor_nome TEXT,
  dias TEXT[] NOT NULL DEFAULT '{}',
  horario TEXT NOT NULL,
  nivel TEXT NOT NULL CHECK (nivel IN ('Iniciante', 'Intermediário', 'Avançado')),
  capacidade_maxima INTEGER NOT NULL DEFAULT 20,
  id_ct TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de alunos
CREATE TABLE public.alunos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  data_nascimento DATE NOT NULL,
  data_matricula DATE NOT NULL DEFAULT CURRENT_DATE,
  professor_id UUID REFERENCES public.professores(id),
  professor_nome TEXT,
  turma_id UUID REFERENCES public.turmas(id),
  turma_nome TEXT,
  valor_mensalidade DECIMAL(10,2) NOT NULL DEFAULT 0,
  email TEXT,
  telefone TEXT,
  graduacao TEXT,
  status TEXT NOT NULL DEFAULT 'Ativo' CHECK (status IN ('Ativo', 'Inativo')),
  data_cadastro DATE NOT NULL DEFAULT CURRENT_DATE,
  id_ct TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabela de mensalidades
CREATE TABLE public.mensalidades (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  aluno_id UUID REFERENCES public.alunos(id) ON DELETE CASCADE,
  aluno_nome TEXT,
  mes INTEGER NOT NULL CHECK (mes BETWEEN 1 AND 12),
  ano INTEGER NOT NULL CHECK (ano > 2000),
  valor DECIMAL(10,2) NOT NULL DEFAULT 0,
  desconto DECIMAL(10,2) DEFAULT 0,
  valor_final DECIMAL(10,2) NOT NULL DEFAULT 0,
  status_pagamento TEXT NOT NULL DEFAULT 'Pendente' CHECK (status_pagamento IN ('Pago', 'Pendente', 'Atrasado')),
  data_pagamento DATE,
  data_vencimento DATE NOT NULL,
  forma_pagamento TEXT,
  id_ct TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(aluno_id, mes, ano)
);

-- Tabela de produtos vendidos
CREATE TABLE public.produtos_vendidos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  produto TEXT NOT NULL,
  valor DECIMAL(10,2) NOT NULL DEFAULT 0,
  data_venda DATE NOT NULL DEFAULT CURRENT_DATE,
  quantidade INTEGER NOT NULL DEFAULT 1,
  id_ct TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.professores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.turmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensalidades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produtos_vendidos ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para professores
CREATE POLICY "Authenticated users can view professores" 
ON public.professores FOR SELECT 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert professores" 
ON public.professores FOR INSERT 
TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update professores" 
ON public.professores FOR UPDATE 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete professores" 
ON public.professores FOR DELETE 
TO authenticated USING (true);

-- Políticas RLS para turmas
CREATE POLICY "Authenticated users can view turmas" 
ON public.turmas FOR SELECT 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert turmas" 
ON public.turmas FOR INSERT 
TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update turmas" 
ON public.turmas FOR UPDATE 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete turmas" 
ON public.turmas FOR DELETE 
TO authenticated USING (true);

-- Políticas RLS para alunos
CREATE POLICY "Authenticated users can view alunos" 
ON public.alunos FOR SELECT 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert alunos" 
ON public.alunos FOR INSERT 
TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update alunos" 
ON public.alunos FOR UPDATE 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete alunos" 
ON public.alunos FOR DELETE 
TO authenticated USING (true);

-- Políticas RLS para mensalidades
CREATE POLICY "Authenticated users can view mensalidades" 
ON public.mensalidades FOR SELECT 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert mensalidades" 
ON public.mensalidades FOR INSERT 
TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update mensalidades" 
ON public.mensalidades FOR UPDATE 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete mensalidades" 
ON public.mensalidades FOR DELETE 
TO authenticated USING (true);

-- Políticas RLS para produtos vendidos
CREATE POLICY "Authenticated users can view produtos_vendidos" 
ON public.produtos_vendidos FOR SELECT 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert produtos_vendidos" 
ON public.produtos_vendidos FOR INSERT 
TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update produtos_vendidos" 
ON public.produtos_vendidos FOR UPDATE 
TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete produtos_vendidos" 
ON public.produtos_vendidos FOR DELETE 
TO authenticated USING (true);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para atualizar updated_at
CREATE TRIGGER update_professores_updated_at
    BEFORE UPDATE ON public.professores
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_turmas_updated_at
    BEFORE UPDATE ON public.turmas
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_alunos_updated_at
    BEFORE UPDATE ON public.alunos
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_mensalidades_updated_at
    BEFORE UPDATE ON public.mensalidades
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_produtos_vendidos_updated_at
    BEFORE UPDATE ON public.produtos_vendidos
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Índices para melhor performance
CREATE INDEX idx_professores_status ON public.professores(status);
CREATE INDEX idx_turmas_professor_id ON public.turmas(professor_id);
CREATE INDEX idx_alunos_professor_id ON public.alunos(professor_id);
CREATE INDEX idx_alunos_turma_id ON public.alunos(turma_id);
CREATE INDEX idx_alunos_status ON public.alunos(status);
CREATE INDEX idx_mensalidades_aluno_id ON public.mensalidades(aluno_id);
CREATE INDEX idx_mensalidades_status ON public.mensalidades(status_pagamento);
CREATE INDEX idx_mensalidades_vencimento ON public.mensalidades(data_vencimento);
CREATE INDEX idx_produtos_vendidos_data ON public.produtos_vendidos(data_venda);