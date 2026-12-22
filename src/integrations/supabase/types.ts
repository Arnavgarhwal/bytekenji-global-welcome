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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      admin_sign_in_limits: {
        Row: {
          attempts: number
          email_hash: string
          locked_until: string | null
          window_started_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          email_hash: string
          locked_until?: string | null
          window_started_at?: string
        }
        Update: {
          attempts?: number
          email_hash?: string
          locked_until?: string | null
          window_started_at?: string
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: string
          notification_status: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: NonNullable<Json>
          id?: string
          notification_status?: string
          type: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          notification_status?: string
          type?: string
        }
        Relationships: []
      }
      document_templates: {
        Row: {
          created_at: string
          created_by: string
          doc_type: Database["public"]["Enums"]["document_type"]
          html: string
          id: string
          is_default: boolean
          name: string
          placeholder_schema: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          doc_type: Database["public"]["Enums"]["document_type"]
          html: string
          id?: string
          is_default?: boolean
          name: string
          placeholder_schema?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          doc_type?: Database["public"]["Enums"]["document_type"]
          html?: string
          id?: string
          is_default?: boolean
          name?: string
          placeholder_schema?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      internship_documents: {
        Row: {
          consent_confirmed: boolean
          created_at: string
          created_by: string
          doc_type: Database["public"]["Enums"]["document_type"]
          form_data: NonNullable<Json>
          id: string
          internship_id: string | null
          issued_at: string | null
          pdf_path: string | null
          qr_enabled: boolean
          recipient_name: string
          reference_no: string
          status: Database["public"]["Enums"]["document_status"]
          template_id: string | null
          updated_at: string
          verification_code: string | null
        }
        ComputedFields: never
        Insert: {
          consent_confirmed: boolean
          created_at?: string
          created_by?: string
          doc_type: Database["public"]["Enums"]["document_type"]
          form_data?: NonNullable<Json>
          id?: string
          internship_id?: string | null
          issued_at?: string | null
          pdf_path?: string | null
          qr_enabled?: boolean
          recipient_name: string
          reference_no?: string
          status?: Database["public"]["Enums"]["document_status"]
          template_id?: string | null
          updated_at?: string
          verification_code?: string | null
        }
        Update: {
          consent_confirmed?: boolean
          created_at?: string
          created_by?: string
          doc_type?: Database["public"]["Enums"]["document_type"]
          form_data?: NonNullable<Json>
          id?: string
          internship_id?: string | null
          issued_at?: string | null
          pdf_path?: string | null
          qr_enabled?: boolean
          recipient_name?: string
          reference_no?: string
          status?: Database["public"]["Enums"]["document_status"]
          template_id?: string | null
          updated_at?: string
          verification_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "internship_documents_internship_id_fkey"
            columns: ["internship_id"]
            isOneToOne: false
            referencedRelation: "internship_records"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internship_documents_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      internship_records: {
        Row: {
          branch: string
          created_at: string
          created_by: string
          end_date: string
          id: string
          institute: string
          internship_field: string
          internship_status: string
          recipient_name: string
          start_date: string
          stream_program: string
          tenure: string
          verification_code: string
        }
        ComputedFields: never
        Insert: {
          branch?: string
          created_at?: string
          created_by?: string
          end_date?: string
          id?: string
          institute?: string
          internship_field?: string
          internship_status?: string
          recipient_name: string
          start_date?: string
          stream_program?: string
          tenure?: string
          verification_code?: string
        }
        Update: {
          branch?: string
          created_at?: string
          created_by?: string
          end_date?: string
          id?: string
          institute?: string
          internship_field?: string
          internship_status?: string
          recipient_name?: string
          start_date?: string
          stream_program?: string
          tenure?: string
          verification_code?: string
        }
        Relationships: []
      }
      mfa_recovery_codes: {
        Row: {
          code_hash: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      mfa_recovery_grants: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          session_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      migration_identities: {
        Row: {
          auth_user_id: string | null
          created_at: string
          email: string
          original_user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          created_at?: string
          email: string
          original_user_id: string
        }
        Update: {
          auth_user_id?: string | null
          created_at?: string
          email?: string
          original_user_id?: string
        }
        Relationships: []
      }
      staff_invitations: {
        Row: {
          accepted_at: string | null
          accepted_user_id: string | null
          created_at: string
          created_by: string
          designation: string | null
          email: string
          full_name: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          signature: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_user_id?: string | null
          created_at?: string
          created_by: string
          designation?: string | null
          email: string
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          signature?: string | null
        }
        Update: {
          accepted_at?: string | null
          accepted_user_id?: string | null
          created_at?: string
          created_by?: string
          designation?: string | null
          email?: string
          full_name?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          signature?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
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
      add_staff: {
        Args: {
          p_designation: string
          p_email: string
          p_full_name: string
          p_role: Database["public"]["Enums"]["app_role"]
          p_signature: string
        }
        Returns: boolean
      }
      bind_invited_account: { Args: { p_user_id: string }; Returns: boolean }
      remove_staff: { Args: { p_email: string }; Returns: boolean }
      update_staff: {
        Args: {
          p_designation: string
          p_email: string
          p_full_name: string
          p_role: Database["public"]["Enums"]["app_role"]
          p_signature: string
        }
        Returns: boolean
      }
      bootstrap_initial_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      document_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          doc_type: string
          status: string
          total: number
        }[]
      }
      has_mfa_admin_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_my_mfa_recovery_codes: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_staff_access: { Args: { _user_id: string }; Returns: boolean }
      is_registered_staff_email: { Args: { p_email: string }; Returns: boolean }
      list_signatories: {
        Args: Record<PropertyKey, never>
        Returns: {
          designation: string
          full_name: string
          signature: string
        }[]
      }
      redeem_my_mfa_recovery_code: {
        Args: { p_code_hash: string }
        Returns: boolean
      }
      replace_my_mfa_recovery_codes: {
        Args: { p_code_hashes: string[] }
        Returns: number
      }
      reserve_admin_sign_in: {
        Args: { p_email_hash: string }
        Returns: {
          allowed: boolean
          retry_after: number
        }[]
      }
      set_internship_status: {
        Args: { p_id: string; p_status: string }
        Returns: undefined
      }
      verify_certificate: {
        Args: { p_code: string }
        Returns: {
          internship_field: string
          recipient_name: string
          reference_no: string
          status: string
          tenure: string
        }[]
      }
      verify_internship: {
        Args: { p_code: string }
        Returns: {
          branch: string
          end_date: string
          institute: string
          internship_field: string
          internship_status: string
          recipient_name: string
          start_date: string
          stream_program: string
          tenure: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "staff"
      document_status: "draft" | "issued" | "revoked" | "archived"
      document_type:
        | "offer_letter"
        | "completion_certificate"
        | "letter_of_recommendation"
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
    Enums: {
      app_role: ["admin", "staff"],
      document_status: ["draft", "issued", "revoked", "archived"],
      document_type: [
        "offer_letter",
        "completion_certificate",
        "letter_of_recommendation",
      ],
    },
  },
} as const
