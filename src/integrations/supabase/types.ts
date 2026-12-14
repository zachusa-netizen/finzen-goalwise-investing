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
      admin_emails: {
        Row: {
          email: string
        }
        ComputedFields: never
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          area: string
          created_at: string
          id: string
          item: string
          new_value: Json | null
          old_value: Json | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          area: string
          created_at?: string
          id?: string
          item: string
          new_value?: Json | null
          old_value?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          area?: string
          created_at?: string
          id?: string
          item?: string
          new_value?: Json | null
          old_value?: Json | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          consent: boolean
          created_at: string
          email: string
          id: string
          manage_token: string
          mobile: string
          mode: string
          name: string
          purpose: string
          slot_date: string
          slot_time: string
          status: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          created_at?: string
          email: string
          id?: string
          manage_token?: string
          mobile: string
          mode: string
          name: string
          purpose?: string
          slot_date: string
          slot_time: string
          status?: string
        }
        Update: {
          consent?: boolean
          created_at?: string
          email?: string
          id?: string
          manage_token?: string
          mobile?: string
          mode?: string
          name?: string
          purpose?: string
          slot_date?: string
          slot_time?: string
          status?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          created_at: string
          id: string
          name: string
          saved_amount: number
          target_amount: number
          target_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          saved_amount?: number
          target_amount: number
          target_date: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          saved_amount?: number
          target_amount?: number
          target_date?: string
          user_id?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          city: string
          consent: boolean
          created_at: string
          email: string
          id: string
          interest: string
          kind: string
          message: string
          mobile: string
          name: string
          preferred_time: string
          status: string
        }
        ComputedFields: never
        Insert: {
          city?: string
          consent?: boolean
          created_at?: string
          email?: string
          id?: string
          interest?: string
          kind?: string
          message?: string
          mobile?: string
          name: string
          preferred_time?: string
          status?: string
        }
        Update: {
          city?: string
          consent?: boolean
          created_at?: string
          email?: string
          id?: string
          interest?: string
          kind?: string
          message?: string
          mobile?: string
          name?: string
          preferred_time?: string
          status?: string
        }
        Relationships: []
      }
      net_worth_items: {
        Row: {
          amount: number
          created_at: string
          id: string
          kind: string
          label: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          kind: string
          label: string
          user_id?: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          kind?: string
          label?: string
          user_id?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          author: string
          body: string
          category: string
          created_at: string
          excerpt: string
          id: string
          published: boolean
          published_at: string
          reading_minutes: number
          seo_description: string | null
          seo_title: string | null
          slug: string
          title: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          body?: string
          category?: string
          created_at?: string
          excerpt?: string
          id?: string
          published?: boolean
          published_at?: string
          reading_minutes?: number
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          title: string
        }
        Update: {
          author?: string
          body?: string
          category?: string
          created_at?: string
          excerpt?: string
          id?: string
          published?: boolean
          published_at?: string
          reading_minutes?: number
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          city: string
          created_at: string
          full_name: string
          id: string
          mobile: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string
          created_at?: string
          full_name?: string
          id: string
          mobile?: string
          updated_at?: string
        }
        Update: {
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          mobile?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          consent: boolean
          created_at: string
          details: string
          email: string
          id: string
          mobile: string
          name: string
          request_type: string
          status: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          created_at?: string
          details?: string
          email?: string
          id?: string
          mobile?: string
          name: string
          request_type: string
          status?: string
        }
        Update: {
          consent?: boolean
          created_at?: string
          details?: string
          email?: string
          id?: string
          mobile?: string
          name?: string
          request_type?: string
          status?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          approved: boolean
          city: string
          consent_received: boolean
          created_at: string
          date_of_consent: string | null
          duration: string
          email: string | null
          id: string
          name: string
          quote: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          city?: string
          consent_received?: boolean
          created_at?: string
          date_of_consent?: string | null
          duration?: string
          email?: string | null
          id?: string
          name: string
          quote: string
        }
        Update: {
          approved?: boolean
          city?: string
          consent_received?: boolean
          created_at?: string
          date_of_consent?: string | null
          duration?: string
          email?: string | null
          id?: string
          name?: string
          quote?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      booked_slots: { Args: { _day: string }; Returns: string[] }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
