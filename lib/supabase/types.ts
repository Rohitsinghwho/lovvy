// Typed shape of our Supabase database. Keep this in sync with the SQL
// migrations under /supabase/migrations. Gives us type-safe queries.
//
// The empty Views/Functions/Enums/CompositeTypes and per-table Relationships
// are required for the type to satisfy supabase-js's GenericSchema — without
// them the query builder resolves to `never`.

import type { CardConfig } from "@/lib/types";

export type CardStatus = "draft" | "published";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; display_name: string | null; created_at: string };
        Insert: { id: string; display_name?: string | null };
        Update: { display_name?: string | null };
        Relationships: [];
      };
      cards: {
        Row: {
          id: string;
          owner_id: string;
          slug: string | null;
          template_id: string;
          config: CardConfig;
          status: CardStatus;
          scheduled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          slug?: string | null;
          template_id: string;
          config: CardConfig;
          status?: CardStatus;
          scheduled_at?: string | null;
        };
        Update: {
          slug?: string | null;
          template_id?: string;
          config?: CardConfig;
          status?: CardStatus;
          scheduled_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type CardRow = Database["public"]["Tables"]["cards"]["Row"];
