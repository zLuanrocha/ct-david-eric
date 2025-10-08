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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      alunos: {
        Row: {
          created_at: string
          data_cadastro: string
          data_inativacao: string | null
          data_matricula: string
          data_nascimento: string
          data_retorno_ativo: string | null
          email: string | null
          graduacao: string | null
          id: string
          id_ct: string
          nome: string
          professor_id: string | null
          professor_nome: string | null
          professores_nomes: string[] | null
          status: string
          telefone: string | null
          turma_id: string | null
          turma_nome: string | null
          updated_at: string
          valor_mensalidade: number
        }
        Insert: {
          created_at?: string
          data_cadastro?: string
          data_inativacao?: string | null
          data_matricula?: string
          data_nascimento: string
          data_retorno_ativo?: string | null
          email?: string | null
          graduacao?: string | null
          id?: string
          id_ct: string
          nome: string
          professor_id?: string | null
          professor_nome?: string | null
          professores_nomes?: string[] | null
          status?: string
          telefone?: string | null
          turma_id?: string | null
          turma_nome?: string | null
          updated_at?: string
          valor_mensalidade?: number
        }
        Update: {
          created_at?: string
          data_cadastro?: string
          data_inativacao?: string | null
          data_matricula?: string
          data_nascimento?: string
          data_retorno_ativo?: string | null
          email?: string | null
          graduacao?: string | null
          id?: string
          id_ct?: string
          nome?: string
          professor_id?: string | null
          professor_nome?: string | null
          professores_nomes?: string[] | null
          status?: string
          telefone?: string | null
          turma_id?: string | null
          turma_nome?: string | null
          updated_at?: string
          valor_mensalidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "alunos_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alunos_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes: {
        Row: {
          created_at: string
          id: string
          id_ct: string
          logo: string | null
          nome_ct: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          id_ct?: string
          logo?: string | null
          nome_ct: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          id_ct?: string
          logo?: string | null
          nome_ct?: string
          updated_at?: string
        }
        Relationships: []
      }
      lancamentos_professores: {
        Row: {
          created_at: string
          data: string
          descricao: string
          id: string
          id_ct: string
          professor_id: string
          tipo: string
          updated_at: string
          valor: number
        }
        Insert: {
          created_at?: string
          data?: string
          descricao: string
          id?: string
          id_ct: string
          professor_id: string
          tipo: string
          updated_at?: string
          valor?: number
        }
        Update: {
          created_at?: string
          data?: string
          descricao?: string
          id?: string
          id_ct?: string
          professor_id?: string
          tipo?: string
          updated_at?: string
          valor?: number
        }
        Relationships: []
      }
      mensalidades: {
        Row: {
          aluno_id: string | null
          aluno_nome: string | null
          ano: number
          created_at: string
          data_pagamento: string | null
          data_vencimento: string
          desconto: number | null
          forma_pagamento: string | null
          id: string
          id_ct: string
          mes: number
          status_pagamento: string
          updated_at: string
          valor: number
          valor_final: number
        }
        Insert: {
          aluno_id?: string | null
          aluno_nome?: string | null
          ano: number
          created_at?: string
          data_pagamento?: string | null
          data_vencimento: string
          desconto?: number | null
          forma_pagamento?: string | null
          id?: string
          id_ct: string
          mes: number
          status_pagamento?: string
          updated_at?: string
          valor?: number
          valor_final?: number
        }
        Update: {
          aluno_id?: string | null
          aluno_nome?: string | null
          ano?: number
          created_at?: string
          data_pagamento?: string | null
          data_vencimento?: string
          desconto?: number | null
          forma_pagamento?: string | null
          id?: string
          id_ct?: string
          mes?: number
          status_pagamento?: string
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
      produtos: {
        Row: {
          categoria: string
          created_at: string
          estoque: number
          id: string
          id_ct: string
          nome: string
          preco: number
          updated_at: string
        }
        Insert: {
          categoria: string
          created_at?: string
          estoque?: number
          id?: string
          id_ct?: string
          nome: string
          preco?: number
          updated_at?: string
        }
        Update: {
          categoria?: string
          created_at?: string
          estoque?: number
          id?: string
          id_ct?: string
          nome?: string
          preco?: number
          updated_at?: string
        }
        Relationships: []
      }
      produtos_vendidos: {
        Row: {
          created_at: string
          data_venda: string
          id: string
          id_ct: string
          produto: string
          quantidade: number
          updated_at: string
          valor: number
        }
        Insert: {
          created_at?: string
          data_venda?: string
          id?: string
          id_ct: string
          produto: string
          quantidade?: number
          updated_at?: string
          valor?: number
        }
        Update: {
          created_at?: string
          data_venda?: string
          id?: string
          id_ct?: string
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
          data_contratacao: string
          email: string
          especialidade: string
          id: string
          id_ct: string
          nome: string
          percentual: number
          status: string
          telefone: string
          turmas: string[] | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_contratacao?: string
          email: string
          especialidade: string
          id?: string
          id_ct: string
          nome: string
          percentual?: number
          status?: string
          telefone: string
          turmas?: string[] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_contratacao?: string
          email?: string
          especialidade?: string
          id?: string
          id_ct?: string
          nome?: string
          percentual?: number
          status?: string
          telefone?: string
          turmas?: string[] | null
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      turmas: {
        Row: {
          capacidade_maxima: number
          created_at: string
          dias: string[]
          horario: string
          id: string
          id_ct: string
          nivel: string
          nome: string
          professor_id: string | null
          professor_nome: string | null
          professores_ids: string[] | null
          professores_nomes: string[] | null
          updated_at: string
        }
        Insert: {
          capacidade_maxima?: number
          created_at?: string
          dias?: string[]
          horario: string
          id?: string
          id_ct: string
          nivel: string
          nome: string
          professor_id?: string | null
          professor_nome?: string | null
          professores_ids?: string[] | null
          professores_nomes?: string[] | null
          updated_at?: string
        }
        Update: {
          capacidade_maxima?: number
          created_at?: string
          dias?: string[]
          horario?: string
          id?: string
          id_ct?: string
          nivel?: string
          nome?: string
          professor_id?: string | null
          professor_nome?: string | null
          professores_ids?: string[] | null
          professores_nomes?: string[] | null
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
