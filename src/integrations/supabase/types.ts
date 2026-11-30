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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          audit_log_id: string
          created_at: string
          entity_id: string
          entity_type: string
          new_data: Json | null
          old_data: Json | null
          program_id: string | null
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          audit_log_id?: string
          created_at?: string
          entity_id: string
          entity_type: string
          new_data?: Json | null
          old_data?: Json | null
          program_id?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          audit_log_id?: string
          created_at?: string
          entity_id?: string
          entity_type?: string
          new_data?: Json | null
          old_data?: Json | null
          program_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["program_id"]
          },
        ]
      }
      beneficiary_services: {
        Row: {
          anonymized_identity_key: string
          created_at: string
          organization_id: string
          program_id: string
          quantity: number
          report_id: string | null
          service_category: string
          service_date: string
          service_id: string
        }
        Insert: {
          anonymized_identity_key: string
          created_at?: string
          organization_id: string
          program_id: string
          quantity?: number
          report_id?: string | null
          service_category: string
          service_date: string
          service_id?: string
        }
        Update: {
          anonymized_identity_key?: string
          created_at?: string
          organization_id?: string
          program_id?: string
          quantity?: number
          report_id?: string | null
          service_category?: string
          service_date?: string
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "beneficiary_services_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "beneficiary_services_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["program_id"]
          },
          {
            foreignKeyName: "beneficiary_services_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "monthly_reports"
            referencedColumns: ["report_id"]
          },
        ]
      }
      documents: {
        Row: {
          approved_for_publication: boolean
          created_at: string
          document_id: string
          document_type: string
          file_name: string
          is_demo: boolean
          mime_type: string
          organization_id: string
          program_id: string
          report_id: string | null
          storage_path: string
          uploaded_by: string | null
        }
        Insert: {
          approved_for_publication?: boolean
          created_at?: string
          document_id?: string
          document_type?: string
          file_name: string
          is_demo?: boolean
          mime_type: string
          organization_id: string
          program_id: string
          report_id?: string | null
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          approved_for_publication?: boolean
          created_at?: string
          document_id?: string
          document_type?: string
          file_name?: string
          is_demo?: boolean
          mime_type?: string
          organization_id?: string
          program_id?: string
          report_id?: string | null
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "documents_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["program_id"]
          },
          {
            foreignKeyName: "documents_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "monthly_reports"
            referencedColumns: ["report_id"]
          },
        ]
      }
      media_articles: {
        Row: {
          article_id: string
          created_at: string
          discovered_at: string
          duplicate_of: string | null
          excerpt: string
          headline: string
          mention_type: string
          published_at: string | null
          publisher: string
          relevance_status: string
          source_url: string
          thumbnail_url: string | null
          topic: string | null
          updated_at: string
        }
        Insert: {
          article_id?: string
          created_at?: string
          discovered_at?: string
          duplicate_of?: string | null
          excerpt?: string
          headline: string
          mention_type: string
          published_at?: string | null
          publisher: string
          relevance_status?: string
          source_url: string
          thumbnail_url?: string | null
          topic?: string | null
          updated_at?: string
        }
        Update: {
          article_id?: string
          created_at?: string
          discovered_at?: string
          duplicate_of?: string | null
          excerpt?: string
          headline?: string
          mention_type?: string
          published_at?: string | null
          publisher?: string
          relevance_status?: string
          source_url?: string
          thumbnail_url?: string | null
          topic?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_articles_duplicate_of_fkey"
            columns: ["duplicate_of"]
            isOneToOne: false
            referencedRelation: "media_articles"
            referencedColumns: ["article_id"]
          },
        ]
      }
      media_search_queries: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          query_id: string
          query_text: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          query_id?: string
          query_text: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          query_id?: string
          query_text?: string
          updated_at?: string
        }
        Relationships: []
      }
      media_sync_logs: {
        Row: {
          articles_discovered: number
          completed_at: string | null
          detail: string
          provider: string | null
          queries_count: number
          started_at: string
          status: string
          sync_log_id: string
        }
        Insert: {
          articles_discovered?: number
          completed_at?: string | null
          detail?: string
          provider?: string | null
          queries_count?: number
          started_at?: string
          status: string
          sync_log_id?: string
        }
        Update: {
          articles_discovered?: number
          completed_at?: string | null
          detail?: string
          provider?: string | null
          queries_count?: number
          started_at?: string
          status?: string
          sync_log_id?: string
        }
        Relationships: []
      }
      monthly_reports: {
        Row: {
          activities_completed: string
          activity_summary: string
          challenges: string
          created_at: string
          created_by: string | null
          cumulative_beneficiaries: number | null
          follow_up_actions: string
          is_demo: boolean
          program_id: string
          progress_percentage: number
          report_id: string
          report_month: number
          report_year: number
          reported_beneficiaries: number | null
          revision_reason: string | null
          services_delivered: number | null
          status: string
          submitted_at: string | null
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          activities_completed?: string
          activity_summary?: string
          challenges?: string
          created_at?: string
          created_by?: string | null
          cumulative_beneficiaries?: number | null
          follow_up_actions?: string
          is_demo?: boolean
          program_id: string
          progress_percentage?: number
          report_id?: string
          report_month: number
          report_year: number
          reported_beneficiaries?: number | null
          revision_reason?: string | null
          services_delivered?: number | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          activities_completed?: string
          activity_summary?: string
          challenges?: string
          created_at?: string
          created_by?: string | null
          cumulative_beneficiaries?: number | null
          follow_up_actions?: string
          is_demo?: boolean
          program_id?: string
          progress_percentage?: number
          report_id?: string
          report_month?: number
          report_year?: number
          reported_beneficiaries?: number | null
          revision_reason?: string | null
          services_delivered?: number | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "monthly_reports_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["program_id"]
          },
        ]
      }
      organizations: {
        Row: {
          active: boolean
          city: string
          created_at: string
          is_demo: boolean
          legal_status: string
          name: string
          organization_id: string
          organization_type: string
          province: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          city: string
          created_at?: string
          is_demo?: boolean
          legal_status?: string
          name: string
          organization_id?: string
          organization_type?: string
          province: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          city?: string
          created_at?: string
          is_demo?: boolean
          legal_status?: string
          name?: string
          organization_id?: string
          organization_type?: string
          province?: string
          updated_at?: string
        }
        Relationships: []
      }
      pillars: {
        Row: {
          color_token: string
          created_at: string
          display_order: number
          label: string
          pillar_id: string
        }
        Insert: {
          color_token: string
          created_at?: string
          display_order: number
          label: string
          pillar_id: string
        }
        Update: {
          color_token?: string
          created_at?: string
          display_order?: number
          label?: string
          pillar_id?: string
        }
        Relationships: []
      }
      program_indicators: {
        Row: {
          baseline: number | null
          created_at: string
          indicator_id: string
          is_demo: boolean
          measurement_type: string
          name: string
          program_id: string
          target: number
          unit: string
          updated_at: string
        }
        Insert: {
          baseline?: number | null
          created_at?: string
          indicator_id?: string
          is_demo?: boolean
          measurement_type?: string
          name: string
          program_id: string
          target: number
          unit: string
          updated_at?: string
        }
        Update: {
          baseline?: number | null
          created_at?: string
          indicator_id?: string
          is_demo?: boolean
          measurement_type?: string
          name?: string
          program_id?: string
          target?: number
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_indicators_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["program_id"]
          },
        ]
      }
      programs: {
        Row: {
          city: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string
          end_date: string
          is_demo: boolean
          name: string
          objectives: string
          partner_organization_id: string
          pillar_id: string
          program_code: string
          program_id: string
          progress_percentage: number
          province: string
          start_date: string
          status: string
          target_beneficiaries: number
          updated_at: string
        }
        Insert: {
          city: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string
          end_date: string
          is_demo?: boolean
          name: string
          objectives?: string
          partner_organization_id: string
          pillar_id: string
          program_code: string
          program_id?: string
          progress_percentage?: number
          province: string
          start_date: string
          status: string
          target_beneficiaries: number
          updated_at?: string
        }
        Update: {
          city?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string
          end_date?: string
          is_demo?: boolean
          name?: string
          objectives?: string
          partner_organization_id?: string
          pillar_id?: string
          program_code?: string
          program_id?: string
          progress_percentage?: number
          province?: string
          start_date?: string
          status?: string
          target_beneficiaries?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programs_partner_organization_id_fkey"
            columns: ["partner_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "programs_pillar_id_fkey"
            columns: ["pillar_id"]
            isOneToOne: false
            referencedRelation: "pillars"
            referencedColumns: ["pillar_id"]
          },
        ]
      }
      report_indicator_actuals: {
        Row: {
          actual_id: string
          created_at: string
          current_cumulative: number
          current_month_actual: number
          indicator_id: string
          is_demo: boolean
          previous_cumulative: number | null
          report_id: string
          updated_at: string
        }
        Insert: {
          actual_id?: string
          created_at?: string
          current_cumulative?: number
          current_month_actual?: number
          indicator_id: string
          is_demo?: boolean
          previous_cumulative?: number | null
          report_id: string
          updated_at?: string
        }
        Update: {
          actual_id?: string
          created_at?: string
          current_cumulative?: number
          current_month_actual?: number
          indicator_id?: string
          is_demo?: boolean
          previous_cumulative?: number | null
          report_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_indicator_actuals_indicator_id_fkey"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "program_indicators"
            referencedColumns: ["indicator_id"]
          },
          {
            foreignKeyName: "report_indicator_actuals_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "monthly_reports"
            referencedColumns: ["report_id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          label: string
          role_id: string
          role_key: string
          scope: string
        }
        Insert: {
          created_at?: string
          label: string
          role_id?: string
          role_key: string
          scope: string
        }
        Update: {
          created_at?: string
          label?: string
          role_id?: string
          role_key?: string
          scope?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          active: boolean
          auth_user_id: string
          created_at: string
          organization_id: string | null
          role_id: string
          user_role_id: string
        }
        Insert: {
          active?: boolean
          auth_user_id: string
          created_at?: string
          organization_id?: string | null
          role_id: string
          user_role_id?: string
        }
        Update: {
          active?: boolean
          auth_user_id?: string
          created_at?: string
          organization_id?: string | null
          role_id?: string
          user_role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["role_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_document_path: {
        Args: { _object_path: string; _user_id: string }
        Returns: boolean
      }
      can_access_organization: {
        Args: { _organization_id: string; _user_id: string }
        Returns: boolean
      }
      can_access_program: {
        Args: { _program_id: string; _user_id: string }
        Returns: boolean
      }
      can_access_report: {
        Args: { _report_id: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: { _role_key: string; _user_id: string }
        Returns: boolean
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
