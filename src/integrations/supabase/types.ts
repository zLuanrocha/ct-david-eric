export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      alunos: {
        Row: {
          created_at: string
          data_cadastro: string
          data_inativacao: string | null
          data_matricula: string
          data_nascimento: string | null
          data_retorno_ativo: string | null
          email: string | null
          graduacao: string | null
          id: string
          id_ct: string | null
          nome: string
          status: Database["public"]["Enums"]["status_ativo"]
          telefone: string | null
          turma_id: string | null
          updated_at: string
          valor_mensalidade: number
        }
        Insert: {
          created_at?: string
          data_cadastro?: string
          data_inativacao?: string | null
          data_matricula?: string
          data_nascimento?: string | null
          data_retorno_ativo?: string | null
          email?: string | null
          graduacao?: string | null
          id?: string
          id_ct?: string | null
          nome: string
          status?: Database["public"]["Enums"]["status_ativo"]
          telefone?: string | null
          turma_id?: string | null
          updated_at?: string
          valor_mensalidade?: number
        }
        Update: {
          created_at?: string
          data_cadastro?: string
          data_inativacao?: string | null
          data_matricula?: string
          data_nascimento?: string | null
          data_retorno_ativo?: string | null
          email?: string | null
          graduacao?: string | null
          id?: string
          id_ct?: string | null
          nome?: string
          status?: Database["public"]["Enums"]["status_ativo"]
          telefone?: string | null
          turma_id?: string | null
          updated_at?: string
          valor_mensalidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "alunos_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      lancamentos: {
        Row: {
          created_at: string
          data: string
          descricao: string | null
          id: string
          id_ct: string | null
          professor_id: string
          tipo: Database["public"]["Enums"]["tipo_lancamento"]
          updated_at: string
          valor: number
        }
        Insert: {
          created_at?: string
          data?: string
          descricao?: string | null
          id?: string
          id_ct?: string | null
          professor_id: string
          tipo: Database["public"]["Enums"]["tipo_lancamento"]
          updated_at?: string
          valor?: number
        }
        Update: {
          created_at?: string
          data?: string
          descricao?: string | null
          id?: string
          id_ct?: string | null
          professor_id?: string
          tipo?: Database["public"]["Enums"]["tipo_lancamento"]
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "lancamentos_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
        ]
      }
      mensalidades: {
        Row: {
          aluno_id: string
          ano: number
          created_at: string
          data_pagamento: string | null
          data_vencimento: string
          desconto: number
          forma_pagamento: string | null
          id: string
          id_ct: string | null
          mes: number
          status_pagamento: Database["public"]["Enums"]["status_pagamento"]
          updated_at: string
          valor: number
          valor_final: number
        }
        Insert: {
          aluno_id: string
          ano: number
          created_at?: string
          data_pagamento?: string | null
          data_vencimento: string
          desconto?: number
          forma_pagamento?: string | null
          id?: string
          id_ct?: string | null
          mes: number
          status_pagamento?: Database["public"]["Enums"]["status_pagamento"]
          updated_at?: string
          valor?: number
          valor_final?: number
        }
        Update: {
          aluno_id?: string
          ano?: number
          created_at?: string
          data_pagamento?: string | null
          data_vencimento?: string
          desconto?: number
          forma_pagamento?: string | null
          id?: string
          id_ct?: string | null
          mes?: number
          status_pagamento?: Database["public"]["Enums"]["status_pagamento"]
          updated_at?: string
          valor?: number
          valor_final?: number
        }
        Relationships: [
          {
            foreignKeyName: "mensalidades_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
        ]
      }
      produtos_vendidos: {
        Row: {
          created_at: string
          data_venda: string
          id: string
          id_ct: string | null
          produto: string
          quantidade: number
          updated_at: string
          valor: number
        }
        Insert: {
          created_at?: string
          data_venda?: string
          id?: string
          id_ct?: string | null
          produto: string
          quantidade?: number
          updated_at?: string
          valor?: number
        }
        Update: {
          created_at?: string
          data_venda?: string
          id?: string
          id_ct?: string | null
          produto?: string
          quantidade?: number
          updated_at?: string
          valor?: number
        }
        Relationships: []
      }
      professores: {
        Row: {
          created_at: string
          data_contratacao: string | null
          email: string | null
          especialidade: string | null
          id: string
          id_ct: string | null
          nome: string
          percentual: number
          status: Database["public"]["Enums"]["status_ativo"]
          telefone: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_contratacao?: string | null
          email?: string | null
          especialidade?: string | null
          id?: string
          id_ct?: string | null
          nome: string
          percentual?: number
          status?: Database["public"]["Enums"]["status_ativo"]
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_contratacao?: string | null
          email?: string | null
          especialidade?: string | null
          id?: string
          id_ct?: string | null
          nome?: string
          percentual?: number
          status?: Database["public"]["Enums"]["status_ativo"]
          telefone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          id: string
          nome: string | null
          professor_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id: string
          nome?: string | null
          professor_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          nome?: string | null
          professor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
        ]
      }
      turma_professores: {
        Row: {
          created_at: string
          professor_id: string
          turma_id: string
        }
        Insert: {
          created_at?: string
          professor_id: string
          turma_id: string
        }
        Update: {
          created_at?: string
          professor_id?: string
          turma_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "turma_professores_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turma_professores_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      turmas: {
        Row: {
          capacidade_maxima: number
          created_at: string
          dias: string[]
          horario: string | null
          id: string
          id_ct: string | null
          nivel: Database["public"]["Enums"]["nivel_turma"]
          nome: string
          professor_id: string | null
          updated_at: string
        }
        Insert: {
          capacidade_maxima?: number
          created_at?: string
          dias?: string[]
          horario?: string | null
          id?: string
          id_ct?: string | null
          nivel?: Database["public"]["Enums"]["nivel_turma"]
          nome: string
          professor_id?: string | null
          updated_at?: string
        }
        Update: {
          capacidade_maxima?: number
          created_at?: string
          dias?: string[]
          horario?: string | null
          id?: string
          id_ct?: string | null
          nivel?: Database["public"]["Enums"]["nivel_turma"]
          nome?: string
          professor_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "turmas_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      current_professor_id: { Args: never; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      professor_teaches_turma: {
        Args: { _professor_id: string; _turma_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "professor"
      nivel_turma: "Iniciante" | "Intermediário" | "Avançado"
      status_ativo: "Ativo" | "Inativo"
      status_pagamento: "Pago" | "Pendente" | "Atrasado"
      tipo_lancamento: "receita" | "desconto"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "professor"],
      nivel_turma: ["Iniciante", "Intermediário", "Avançado"],
      status_ativo: ["Ativo", "Inativo"],
      status_pagamento: ["Pago", "Pendente", "Atrasado"],
      tipo_lancamento: ["receita", "desconto"],
    },
  },
} as const
