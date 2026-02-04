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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      agent_states: {
        Row: {
          agent_name: string
          created_at: string
          enabled: boolean
          id: string
          last_active: string | null
        }
        Insert: {
          agent_name: string
          created_at?: string
          enabled?: boolean
          id?: string
          last_active?: string | null
        }
        Update: {
          agent_name?: string
          created_at?: string
          enabled?: boolean
          id?: string
          last_active?: string | null
        }
        Relationships: []
      }
      ai_preferences: {
        Row: {
          confidence: number | null
          id: string
          preference_key: string
          preference_value: string
          updated_at: string
        }
        Insert: {
          confidence?: number | null
          id?: string
          preference_key: string
          preference_value: string
          updated_at?: string
        }
        Update: {
          confidence?: number | null
          id?: string
          preference_key?: string
          preference_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      launch_plans: {
        Row: {
          chain: Database["public"]["Enums"]["chain_type"]
          created_at: string
          id: string
          image_url: string | null
          marketing_style: string | null
          status: Database["public"]["Enums"]["launch_status"]
          supply: number
          symbol: string
          token_name: string
          trend_id: string | null
          updated_at: string
        }
        Insert: {
          chain?: Database["public"]["Enums"]["chain_type"]
          created_at?: string
          id?: string
          image_url?: string | null
          marketing_style?: string | null
          status?: Database["public"]["Enums"]["launch_status"]
          supply?: number
          symbol: string
          token_name: string
          trend_id?: string | null
          updated_at?: string
        }
        Update: {
          chain?: Database["public"]["Enums"]["chain_type"]
          created_at?: string
          id?: string
          image_url?: string | null
          marketing_style?: string | null
          status?: Database["public"]["Enums"]["launch_status"]
          supply?: number
          symbol?: string
          token_name?: string
          trend_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "launch_plans_trend_id_fkey"
            columns: ["trend_id"]
            isOneToOne: false
            referencedRelation: "trends"
            referencedColumns: ["id"]
          },
        ]
      }
      launch_results: {
        Row: {
          chain: Database["public"]["Enums"]["chain_type"]
          engagement_score: number | null
          id: string
          launch_plan_id: string | null
          launched_at: string
          performance_score: number | null
          token_address: string | null
        }
        Insert: {
          chain: Database["public"]["Enums"]["chain_type"]
          engagement_score?: number | null
          id?: string
          launch_plan_id?: string | null
          launched_at?: string
          performance_score?: number | null
          token_address?: string | null
        }
        Update: {
          chain?: Database["public"]["Enums"]["chain_type"]
          engagement_score?: number | null
          id?: string
          launch_plan_id?: string | null
          launched_at?: string
          performance_score?: number | null
          token_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "launch_results_launch_plan_id_fkey"
            columns: ["launch_plan_id"]
            isOneToOne: false
            referencedRelation: "launch_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          preferences: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          preferences?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          preferences?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          daily_launch_limit: number
          deploy_mode: Database["public"]["Enums"]["deploy_mode"]
          id: string
          risk_blacklist: string[] | null
          system_status: string
          updated_at: string
        }
        Insert: {
          daily_launch_limit?: number
          deploy_mode?: Database["public"]["Enums"]["deploy_mode"]
          id?: string
          risk_blacklist?: string[] | null
          system_status?: string
          updated_at?: string
        }
        Update: {
          daily_launch_limit?: number
          deploy_mode?: Database["public"]["Enums"]["deploy_mode"]
          id?: string
          risk_blacklist?: string[] | null
          system_status?: string
          updated_at?: string
        }
        Relationships: []
      }
      token_media: {
        Row: {
          created_at: string
          id: string
          image_type: string | null
          image_url: string
          launch_plan_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          image_type?: string | null
          image_url: string
          launch_plan_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          image_type?: string | null
          image_url?: string
          launch_plan_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "token_media_launch_plan_id_fkey"
            columns: ["launch_plan_id"]
            isOneToOne: false
            referencedRelation: "launch_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      trends: {
        Row: {
          created_at: string
          id: string
          keyword: string
          risk_status: string
          score: number
          sentiment: string
          status: Database["public"]["Enums"]["trend_status"]
          updated_at: string
          velocity: number
        }
        Insert: {
          created_at?: string
          id?: string
          keyword: string
          risk_status?: string
          score?: number
          sentiment?: string
          status?: Database["public"]["Enums"]["trend_status"]
          updated_at?: string
          velocity?: number
        }
        Update: {
          created_at?: string
          id?: string
          keyword?: string
          risk_status?: string
          score?: number
          sentiment?: string
          status?: Database["public"]["Enums"]["trend_status"]
          updated_at?: string
          velocity?: number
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
      is_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      chain_type: "base" | "solana"
      deploy_mode: "devnet" | "mixed" | "mainnet"
      launch_status: "pending" | "approved" | "deployed" | "failed"
      trend_status: "detected" | "approved" | "blocked" | "launched"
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
      app_role: ["admin", "moderator", "user"],
      chain_type: ["base", "solana"],
      deploy_mode: ["devnet", "mixed", "mainnet"],
      launch_status: ["pending", "approved", "deployed", "failed"],
      trend_status: ["detected", "approved", "blocked", "launched"],
    },
  },
} as const
