
-- =========================================================
-- ENUMS
-- =========================================================
CREATE TYPE public.app_role AS ENUM ('admin', 'professor');
CREATE TYPE public.nivel_turma AS ENUM ('Iniciante', 'Intermediário', 'Avançado');
CREATE TYPE public.status_ativo AS ENUM ('Ativo', 'Inativo');
CREATE TYPE public.status_pagamento AS ENUM ('Pago', 'Pendente', 'Atrasado');
CREATE TYPE public.tipo_lancamento AS ENUM ('receita', 'desconto');

-- =========================================================
-- UPDATED_AT TRIGGER FUNCTION
-- =========================================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- =========================================================
-- PROFESSORES (created before profiles for FK)
-- =========================================================
CREATE TABLE public.professores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  email TEXT,
  telefone TEXT,
  especialidade TEXT,
  percentual NUMERIC(5,2) NOT NULL DEFAULT 0,
  data_contratacao DATE,
  status public.status_ativo NOT NULL DEFAULT 'Ativo',
  id_ct TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.professores TO authenticated;
GRANT ALL ON public.professores TO service_role;
ALTER TABLE public.professores ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_professores_updated_at BEFORE UPDATE ON public.professores
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- PROFILES
-- =========================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT,
  email TEXT,
  professor_id UUID REFERENCES public.professores(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- USER ROLES
-- =========================================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- SECURITY DEFINER HELPERS
-- =========================================================
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.current_professor_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT professor_id FROM public.profiles WHERE id = auth.uid()
$$;

-- =========================================================
-- TURMAS
-- =========================================================
CREATE TABLE public.turmas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  professor_id UUID REFERENCES public.professores(id) ON DELETE SET NULL,
  dias TEXT[] NOT NULL DEFAULT '{}',
  horario TEXT,
  nivel public.nivel_turma NOT NULL DEFAULT 'Iniciante',
  capacidade_maxima INTEGER NOT NULL DEFAULT 20,
  id_ct TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.turmas TO authenticated;
GRANT ALL ON public.turmas TO service_role;
ALTER TABLE public.turmas ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_turmas_updated_at BEFORE UPDATE ON public.turmas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- TURMA PROFESSORES (M2M para professores adicionais)
-- =========================================================
CREATE TABLE public.turma_professores (
  turma_id UUID NOT NULL REFERENCES public.turmas(id) ON DELETE CASCADE,
  professor_id UUID NOT NULL REFERENCES public.professores(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (turma_id, professor_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.turma_professores TO authenticated;
GRANT ALL ON public.turma_professores TO service_role;
ALTER TABLE public.turma_professores ENABLE ROW LEVEL SECURITY;

-- Helper: professor "leciona" nesta turma (principal ou secundário)?
CREATE OR REPLACE FUNCTION public.professor_teaches_turma(_professor_id UUID, _turma_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.turmas WHERE id = _turma_id AND professor_id = _professor_id
    UNION
    SELECT 1 FROM public.turma_professores WHERE turma_id = _turma_id AND professor_id = _professor_id
  )
$$;

-- =========================================================
-- ALUNOS
-- =========================================================
CREATE TABLE public.alunos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  data_nascimento DATE,
  data_matricula DATE NOT NULL DEFAULT CURRENT_DATE,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE SET NULL,
  valor_mensalidade NUMERIC(10,2) NOT NULL DEFAULT 0,
  email TEXT,
  telefone TEXT,
  graduacao TEXT,
  status public.status_ativo NOT NULL DEFAULT 'Ativo',
  data_cadastro TIMESTAMPTZ NOT NULL DEFAULT now(),
  data_inativacao TIMESTAMPTZ,
  data_retorno_ativo TIMESTAMPTZ,
  id_ct TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.alunos TO authenticated;
GRANT ALL ON public.alunos TO service_role;
ALTER TABLE public.alunos ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_alunos_updated_at BEFORE UPDATE ON public.alunos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- MENSALIDADES
-- =========================================================
CREATE TABLE public.mensalidades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  mes SMALLINT NOT NULL CHECK (mes BETWEEN 1 AND 12),
  ano SMALLINT NOT NULL,
  valor NUMERIC(10,2) NOT NULL DEFAULT 0,
  desconto NUMERIC(10,2) NOT NULL DEFAULT 0,
  valor_final NUMERIC(10,2) NOT NULL DEFAULT 0,
  status_pagamento public.status_pagamento NOT NULL DEFAULT 'Pendente',
  data_pagamento DATE,
  data_vencimento DATE NOT NULL,
  forma_pagamento TEXT,
  id_ct TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mensalidades TO authenticated;
GRANT ALL ON public.mensalidades TO service_role;
ALTER TABLE public.mensalidades ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_mensalidades_updated_at BEFORE UPDATE ON public.mensalidades
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_mensalidades_aluno ON public.mensalidades(aluno_id);
CREATE INDEX idx_mensalidades_mes_ano ON public.mensalidades(ano, mes);

-- =========================================================
-- PRODUTOS VENDIDOS
-- =========================================================
CREATE TABLE public.produtos_vendidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  produto TEXT NOT NULL,
  valor NUMERIC(10,2) NOT NULL DEFAULT 0,
  quantidade INTEGER NOT NULL DEFAULT 1,
  data_venda DATE NOT NULL DEFAULT CURRENT_DATE,
  id_ct TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.produtos_vendidos TO authenticated;
GRANT ALL ON public.produtos_vendidos TO service_role;
ALTER TABLE public.produtos_vendidos ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_produtos_vendidos_updated_at BEFORE UPDATE ON public.produtos_vendidos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- LANCAMENTOS (receitas/descontos por professor)
-- =========================================================
CREATE TABLE public.lancamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professor_id UUID NOT NULL REFERENCES public.professores(id) ON DELETE CASCADE,
  tipo public.tipo_lancamento NOT NULL,
  descricao TEXT,
  valor NUMERIC(10,2) NOT NULL DEFAULT 0,
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  id_ct TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lancamentos TO authenticated;
GRANT ALL ON public.lancamentos TO service_role;
ALTER TABLE public.lancamentos ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_lancamentos_updated_at BEFORE UPDATE ON public.lancamentos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================
-- RLS POLICIES
-- =========================================================

-- profiles: usuário vê/atualiza o próprio; admin vê todos
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_insert_self" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_delete_admin" ON public.profiles
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- user_roles: usuário vê os próprios; admin gerencia tudo
CREATE POLICY "user_roles_select_own_or_admin" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "user_roles_admin_manage" ON public.user_roles
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- professores: admin gerencia; professor vê a si mesmo
CREATE POLICY "professores_select" ON public.professores
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR id = public.current_professor_id()
  );
CREATE POLICY "professores_admin_manage" ON public.professores
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- turmas: admin gerencia; professor vê suas turmas
CREATE POLICY "turmas_select" ON public.turmas
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.professor_teaches_turma(public.current_professor_id(), id)
  );
CREATE POLICY "turmas_admin_manage" ON public.turmas
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- turma_professores: admin gerencia; professor vê linhas onde é ele
CREATE POLICY "turma_professores_select" ON public.turma_professores
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR professor_id = public.current_professor_id()
  );
CREATE POLICY "turma_professores_admin_manage" ON public.turma_professores
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- alunos: admin gerencia; professor vê alunos das suas turmas
CREATE POLICY "alunos_select" ON public.alunos
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR public.professor_teaches_turma(public.current_professor_id(), turma_id)
  );
CREATE POLICY "alunos_admin_manage" ON public.alunos
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- mensalidades: admin gerencia; professor vê mensalidades dos seus alunos
CREATE POLICY "mensalidades_select" ON public.mensalidades
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR EXISTS (
      SELECT 1 FROM public.alunos a
      WHERE a.id = mensalidades.aluno_id
        AND public.professor_teaches_turma(public.current_professor_id(), a.turma_id)
    )
  );
CREATE POLICY "mensalidades_admin_manage" ON public.mensalidades
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- produtos_vendidos: apenas admin
CREATE POLICY "produtos_vendidos_admin_all" ON public.produtos_vendidos
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- lancamentos: admin gerencia; professor vê os próprios
CREATE POLICY "lancamentos_select" ON public.lancamentos
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR professor_id = public.current_professor_id()
  );
CREATE POLICY "lancamentos_admin_manage" ON public.lancamentos
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- =========================================================
-- AUTO-CRIAÇÃO DE PROFILE AO CADASTRAR USUÁRIO
-- =========================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, nome, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome', NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
