-- Modify turmas table to support multiple professors
ALTER TABLE turmas ADD COLUMN professores_ids uuid[] DEFAULT '{}';
ALTER TABLE turmas ADD COLUMN professores_nomes text[] DEFAULT '{}';

-- Copy existing single professor data to array format
UPDATE turmas 
SET professores_ids = ARRAY[professor_id]::uuid[],
    professores_nomes = ARRAY[professor_nome]::text[]
WHERE professor_id IS NOT NULL;

-- Update alunos table to support multiple professor names
ALTER TABLE alunos ADD COLUMN professores_nomes text[] DEFAULT '{}';