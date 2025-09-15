-- Criar tabela para produtos
CREATE TABLE public.produtos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  categoria TEXT NOT NULL,
  preco NUMERIC NOT NULL DEFAULT 0,
  estoque INTEGER NOT NULL DEFAULT 0,
  id_ct TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar tabela para configurações do sistema
CREATE TABLE public.configuracoes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome_ct TEXT NOT NULL,
  logo TEXT,
  id_ct TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(id_ct)
);

-- Enable Row Level Security
ALTER TABLE public.produtos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracoes ENABLE ROW LEVEL SECURITY;

-- Create policies for produtos
CREATE POLICY "Authenticated users can view produtos" 
ON public.produtos 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can create produtos" 
ON public.produtos 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Authenticated users can update produtos" 
ON public.produtos 
FOR UPDATE 
USING (true);

CREATE POLICY "Authenticated users can delete produtos" 
ON public.produtos 
FOR DELETE 
USING (true);

-- Create policies for configuracoes
CREATE POLICY "Authenticated users can view configuracoes" 
ON public.configuracoes 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can create configuracoes" 
ON public.configuracoes 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Authenticated users can update configuracoes" 
ON public.configuracoes 
FOR UPDATE 
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_produtos_updated_at
BEFORE UPDATE ON public.produtos
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_configuracoes_updated_at
BEFORE UPDATE ON public.configuracoes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();