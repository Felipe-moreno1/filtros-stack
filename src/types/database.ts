export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          is_superadmin: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          is_superadmin?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      tenants: {
        Row: {
          id: string;
          slug: string;
          name: string;
          tagline: string | null;
          logo_url: string | null;
          banner_url: string | null;
          primary_color: string;
          accent_color: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["tenants"]["Row"], "id" | "created_at" | "updated_at"> & {
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tenants"]["Insert"]>;
      };
      memberships: {
        Row: {
          id: string;
          tenant_id: string;
          is_active: boolean;
          plan: string;
          started_at: string | null;
          expires_at: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["memberships"]["Row"], "id" | "created_at" | "updated_at"> & {
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["memberships"]["Insert"]>;
      };
      tenant_settings: {
        Row: {
          tenant_id: string;
          currency: string;
          locale: string;
          show_allergens: boolean;
          show_prices: boolean;
          meta_title: string | null;
          meta_description: string | null;
          updated_at: string;
        };
        Insert: Database["public"]["Tables"]["tenant_settings"]["Row"];
        Update: Partial<Database["public"]["Tables"]["tenant_settings"]["Insert"]>;
      };
      tenant_members: {
        Row: {
          id: string;
          tenant_id: string;
          user_id: string;
          role: "owner" | "editor";
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["tenant_members"]["Row"], "id" | "created_at"> & {
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tenant_members"]["Insert"]>;
      };
      categories: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          slug: string;
          sort_order: number;
          is_visible: boolean;
        };
        Insert: Omit<Database["public"]["Tables"]["categories"]["Row"], "id"> & { id?: string };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
      };
      menu_items: {
        Row: {
          id: string;
          tenant_id: string;
          category_id: string;
          name: string;
          slug: string;
          description: string | null;
          price_cents: number;
          currency: string;
          image_url: string | null;
          image_path: string | null;
          is_available: boolean;
          is_featured: boolean;
          sort_order: number;
          allergens: string[] | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["menu_items"]["Row"], "id" | "created_at" | "updated_at"> & {
          id?: string;
        };
        Update: Partial<Database["public"]["Tables"]["menu_items"]["Insert"]>;
      };
    };
    Functions: {
      membership_is_active: { Args: { p_tenant_id: string }; Returns: boolean };
      is_superadmin: { Args: Record<string, never>; Returns: boolean };
      can_manage_tenant: { Args: { p_tenant_id: string }; Returns: boolean };
    };
  };
};
