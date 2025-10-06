-- Criar tabela para lançamentos adicionais de professores
CREATE TABLE public.lancamentos_professores (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  professor_id uuid NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('receita', 'desconto')),
  descricao text NOT NULL,
  valor numeric NOT NULL DEFAULT 0,
  data date NOT NULL DEFAULT CURRENT_DATE,
  id_ct text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.lancamentos_professores ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Authenticated users can view lancamentos_professores" 
ON public.lancamentos_professores 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can insert lancamentos_professores" 
ON public.lancamentos_professores 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Authenticated users can update lancamentos_professores" 
ON public.lancamentos_professores 
FOR UPDATE 
USING (true);

CREATE POLICY "Authenticated users can delete lancamentos_professores" 
ON public.lancamentos_professores 
FOR DELETE 
USING (true);