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
      enquiries: {
        Row: {
          created_at: string
          customer_name: string
          email: string
          event_date: string | null
          guests: number | null
          id: string
          kind: string
          message: string
          phone: string
          status: string
          status_updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          email: string
          event_date?: string | null
          guests?: number | null
          id?: string
          kind: string
          message: string
          phone?: string
          status?: string
          status_updated_at?: string | null
        }
        Update: {
          created_at?: string
          customer_name?: string
          email?: string
          event_date?: string | null
          guests?: number | null
          id?: string
          kind?: string
          message?: string
          phone?: string
          status?: string
          status_updated_at?: string | null
        }
        Relationships: []
      }
      notification_log: {
        Row: {
          audience: string
          channel: string
          created_at: string
          detail: string
          event: string
          id: string
          order_id: string
          outcome: string
          recipient: string
        }
        ComputedFields: never
        Insert: {
          audience: string
          channel: string
          created_at?: string
          detail?: string
          event: string
          id?: string
          order_id: string
          outcome: string
          recipient?: string
        }
        Update: {
          audience?: string
          channel?: string
          created_at?: string
          detail?: string
          event?: string
          id?: string
          order_id?: string
          outcome?: string
          recipient?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_log_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address: string | null
          amount_paid_cents: number | null
          client_token: string | null
          created_at: string
          currency: string
          customer_name: string
          delivery_fee_cents: number
          email: string
          id: string
          items: NonNullable<Json>
          mode: string
          notes: string
          paid_at: string | null
          payment_method: string
          payment_provider: string | null
          payment_reference: string | null
          payment_status: string
          phone: string
          reference: string
          status: string
          status_reason: string | null
          status_updated_at: string | null
          subtotal_cents: number
          tax_cents: number
          total_cents: number
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          amount_paid_cents?: number | null
          client_token?: string | null
          created_at?: string
          currency: string
          customer_name: string
          delivery_fee_cents: number
          email: string
          id?: string
          items: NonNullable<Json>
          mode: string
          notes?: string
          paid_at?: string | null
          payment_method?: string
          payment_provider?: string | null
          payment_reference?: string | null
          payment_status?: string
          phone: string
          reference: string
          status?: string
          status_reason?: string | null
          status_updated_at?: string | null
          subtotal_cents: number
          tax_cents: number
          total_cents: number
        }
        Update: {
          address?: string | null
          amount_paid_cents?: number | null
          client_token?: string | null
          created_at?: string
          currency?: string
          customer_name?: string
          delivery_fee_cents?: number
          email?: string
          id?: string
          items?: NonNullable<Json>
          mode?: string
          notes?: string
          paid_at?: string | null
          payment_method?: string
          payment_provider?: string | null
          payment_reference?: string | null
          payment_status?: string
          phone?: string
          reference?: string
          status?: string
          status_reason?: string | null
          status_updated_at?: string | null
          subtotal_cents?: number
          tax_cents?: number
          total_cents?: number
        }
        Relationships: []
      }
      payment_connections: {
        Row: {
          account_id: string
          charges_enabled: boolean
          country: string | null
          created_at: string
          details_submitted: boolean
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          charges_enabled?: boolean
          country?: string | null
          created_at?: string
          details_submitted?: boolean
          provider: string
          updated_at?: string
        }
        Update: {
          account_id?: string
          charges_enabled?: boolean
          country?: string | null
          created_at?: string
          details_submitted?: boolean
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          event_id: string
          provider: string
          received_at: string
          type: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          provider: string
          received_at?: string
          type: string
        }
        Update: {
          event_id?: string
          provider?: string
          received_at?: string
          type?: string
        }
        Relationships: []
      }
      payment_transactions: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          id: string
          order_id: string
          payment_intent: string | null
          provider: string
          provider_reference: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency: string
          id?: string
          order_id: string
          payment_intent?: string | null
          provider: string
          provider_reference: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          id?: string
          order_id?: string
          payment_intent?: string | null
          provider?: string
          provider_reference?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      reservation_requests: {
        Row: {
          created_at: string
          customer_name: string
          email: string
          guests: number
          id: string
          phone: string
          reference: string
          requested_date: string
          requested_time: string
          seating: string
          special_requests: string
          status: string
          status_updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          email: string
          guests: number
          id?: string
          phone: string
          reference: string
          requested_date: string
          requested_time: string
          seating?: string
          special_requests?: string
          status?: string
          status_updated_at?: string | null
        }
        Update: {
          created_at?: string
          customer_name?: string
          email?: string
          guests?: number
          id?: string
          phone?: string
          reference?: string
          requested_date?: string
          requested_time?: string
          seating?: string
          special_requests?: string
          status?: string
          status_updated_at?: string | null
        }
        Relationships: []
      }
      restaurant_settings: {
        Row: {
          address_lines: string[] | null
          collection_info: string | null
          contact_email: string | null
          contact_phone: string | null
          delivery_info: string | null
          hours: Json | null
          id: boolean
          name: string | null
          notification_email: string | null
          updated_at: string
          whatsapp_number: string | null
        }
        ComputedFields: never
        Insert: {
          address_lines?: string[] | null
          collection_info?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          delivery_info?: string | null
          hours?: Json | null
          id?: boolean
          name?: string | null
          notification_email?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Update: {
          address_lines?: string[] | null
          collection_info?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          delivery_info?: string | null
          hours?: Json | null
          id?: boolean
          name?: string | null
          notification_email?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      staff_invites: {
        Row: {
          created_at: string
          email: string
          invited_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          invited_by?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          invited_by?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
