export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      attempt_answers: {
        Row: {
          answered_at: string
          attempt_id: string
          is_correct: boolean
          question_id: string
          round: number
          selected_option_index: number
        }
        Insert: {
          answered_at?: string
          attempt_id: string
          is_correct: boolean
          question_id: string
          round?: number
          selected_option_index: number
        }
        Update: {
          answered_at?: string
          attempt_id?: string
          is_correct?: boolean
          question_id?: string
          round?: number
          selected_option_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "attempt_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "lesson_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attempt_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
        ]
      }
      learner_energy: {
        Row: {
          balance: number
          computed_at: string
          user_id: string
        }
        Insert: {
          balance: number
          computed_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          computed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learner_energy_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_attempts: {
        Row: {
          completed_at: string | null
          completion_idempotency_key: string | null
          content_version: number
          correct_answers: number
          id: string
          language: string
          lesson_id: string
          started_at: string
          threshold_met: boolean | null
          total_questions: number
          user_id: string
          wrong_answers: number
          xp_awarded: number
        }
        Insert: {
          completed_at?: string | null
          completion_idempotency_key?: string | null
          content_version: number
          correct_answers?: number
          id?: string
          language: string
          lesson_id: string
          started_at?: string
          threshold_met?: boolean | null
          total_questions: number
          user_id: string
          wrong_answers?: number
          xp_awarded?: number
        }
        Update: {
          completed_at?: string | null
          completion_idempotency_key?: string | null
          content_version?: number
          correct_answers?: number
          id?: string
          language?: string
          lesson_id?: string
          started_at?: string
          threshold_met?: boolean | null
          total_questions?: number
          user_id?: string
          wrong_answers?: number
          xp_awarded?: number
        }
        Relationships: [
          {
            foreignKeyName: "lesson_attempts_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_progress: {
        Row: {
          attempt_count: number
          best_correct_answers: number
          completed_content_version: number | null
          first_completed_at: string | null
          is_completed: boolean
          last_attempted_at: string
          lesson_id: string
          user_id: string
        }
        Insert: {
          attempt_count?: number
          best_correct_answers?: number
          completed_content_version?: number | null
          first_completed_at?: string | null
          is_completed?: boolean
          last_attempted_at?: string
          lesson_id: string
          user_id: string
        }
        Update: {
          attempt_count?: number
          best_correct_answers?: number
          completed_content_version?: number | null
          first_completed_at?: string | null
          is_completed?: boolean
          last_attempted_at?: string
          lesson_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          content_version: number
          created_at: string
          description_en: string
          description_es: string
          estimated_minutes: number
          id: string
          is_published: boolean
          order_index: number
          title_en: string
          title_es: string
          unit_id: string
          updated_at: string
        }
        Insert: {
          content_version?: number
          created_at?: string
          description_en: string
          description_es: string
          estimated_minutes: number
          id: string
          is_published?: boolean
          order_index: number
          title_en: string
          title_es: string
          unit_id: string
          updated_at?: string
        }
        Update: {
          content_version?: number
          created_at?: string
          description_en?: string
          description_es?: string
          estimated_minutes?: number
          id?: string
          is_published?: boolean
          order_index?: number
          title_en?: string
          title_es?: string
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      policy_acceptances: {
        Row: {
          accepted_at: string
          policy_type: string
          policy_version: string
          user_id: string
        }
        Insert: {
          accepted_at?: string
          policy_type: string
          policy_version: string
          user_id: string
        }
        Update: {
          accepted_at?: string
          policy_type?: string
          policy_version?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "policy_acceptances_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          language: string
          updated_at: string
          xp: number
        }
        Insert: {
          created_at?: string
          display_name: string
          id: string
          language: string
          updated_at?: string
          xp?: number
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          language?: string
          updated_at?: string
          xp?: number
        }
        Relationships: []
      }
      questions: {
        Row: {
          content_version: number
          correct_option_index: number
          explanation_en: string
          explanation_es: string
          id: string
          lesson_id: string
          options_en: Json
          options_es: Json
          order_index: number
          prompt_en: string
          prompt_es: string
        }
        Insert: {
          content_version?: number
          correct_option_index: number
          explanation_en: string
          explanation_es: string
          id?: string
          lesson_id: string
          options_en: Json
          options_es: Json
          order_index: number
          prompt_en: string
          prompt_es: string
        }
        Update: {
          content_version?: number
          correct_option_index?: number
          explanation_en?: string
          explanation_es?: string
          id?: string
          lesson_id?: string
          options_en?: Json
          options_es?: Json
          order_index?: number
          prompt_en?: string
          prompt_es?: string
        }
        Relationships: [
          {
            foreignKeyName: "questions_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      units: {
        Row: {
          content_version: number
          description_en: string
          description_es: string
          id: string
          is_published: boolean
          order_index: number
          slug: string
          title_en: string
          title_es: string
        }
        Insert: {
          content_version?: number
          description_en: string
          description_es: string
          id: string
          is_published?: boolean
          order_index: number
          slug: string
          title_en: string
          title_es: string
        }
        Update: {
          content_version?: number
          description_en?: string
          description_es?: string
          id?: string
          is_published?: boolean
          order_index?: number
          slug?: string
          title_en?: string
          title_es?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      complete_lesson_attempt: {
        Args: { p_attempt_id: string; p_idempotency_key: string }
        Returns: Json
      }
      create_own_profile: {
        Args: { p_display_name: string; p_language: string }
        Returns: Json
      }
      get_attempt_status: { Args: { p_attempt_id: string }; Returns: Json }
      get_energy: { Args: never; Returns: Json }
      get_lesson_content: {
        Args: { p_language: string; p_lesson_id: string }
        Returns: Json
      }
      start_lesson_attempt: {
        Args: { p_language: string; p_lesson_id: string }
        Returns: Json
      }
      submit_answer: {
        Args: {
          p_attempt_id: string
          p_question_id: string
          p_round: number
          p_selected_option_index: number
        }
        Returns: Json
      }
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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

