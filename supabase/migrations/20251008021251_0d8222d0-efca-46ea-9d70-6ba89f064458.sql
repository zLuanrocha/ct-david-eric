-- Adicionar colunas de data de inatividade/ativação na tabela alunos
ALTER TABLE public.alunos 
ADD COLUMN IF NOT EXISTS data_inativacao date,
ADD COLUMN IF NOT EXISTS data_retorno_ativo date;