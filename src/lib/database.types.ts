export type LeadStage =
  | "New Leads"
  | "Contacted"
  | "Replied"
  | "Follow Up"
  | "Meeting Scheduled"
  | "Client"
  | "Completed";

export type Priority = "High" | "Medium" | "Low";
export type ClientStatus = "In Progress" | "Review" | "Delivered";
export type PortfolioStatus = "Live" | "In Progress" | "Archived";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          currency: string;
          theme: string;
          avatar_url: string | null;
          accent_color: string;
          sound_enabled: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      leads: {
        Row: {
          id: string;
          user_id: string;
          business: string;
          industry: string | null;
          city: string | null;
          owner: string | null;
          instagram: string | null;
          website: string | null;
          phone: string | null;
          email: string | null;
          notes: string | null;
          value: number;
          stage: LeadStage;
          priority: Priority;
          follow_up_date: string | null;
          last_contact_date: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["leads"]["Row"]> & { business: string; user_id: string };
        Update: Partial<Database["public"]["Tables"]["leads"]["Row"]>;
      };
      clients: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          business: string | null;
          project: string | null;
          service_type: string | null;
          price: number;
          advance: number;
          deadline: string | null;
          status: ClientStatus;
          live_url: string | null;
          github_url: string | null;
          figma_url: string | null;
          drive_url: string | null;
          invoice_url: string | null;
          meeting_notes: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["clients"]["Row"]> & { name: string; user_id: string };
        Update: Partial<Database["public"]["Tables"]["clients"]["Row"]>;
      };
      portfolio_items: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          category: string | null;
          description: string | null;
          tech: string | null;
          live_url: string | null;
          github_url: string | null;
          completion_date: string | null;
          status: PortfolioStatus;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["portfolio_items"]["Row"]> & { name: string; user_id: string };
        Update: Partial<Database["public"]["Tables"]["portfolio_items"]["Row"]>;
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          text: string;
          done: boolean;
          priority: Priority;
          planned_for: string;
          carried_forward: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["tasks"]["Row"]> & { text: string; user_id: string };
        Update: Partial<Database["public"]["Tables"]["tasks"]["Row"]>;
      };
      notes: {
        Row: { id: string; user_id: string; text: string; created_at: string };
        Insert: Partial<Database["public"]["Tables"]["notes"]["Row"]> & { text: string; user_id: string };
        Update: Partial<Database["public"]["Tables"]["notes"]["Row"]>;
      };
      goals: {
        Row: { id: string; user_id: string; month: string; target: number; achieved: number; created_at: string };
        Insert: Partial<Database["public"]["Tables"]["goals"]["Row"]> & { user_id: string; month: string };
        Update: Partial<Database["public"]["Tables"]["goals"]["Row"]>;
      };
      daily_logs: {
        Row: {
          id: string;
          user_id: string;
          log_date: string;
          completed: boolean;
          hours_worked: number | null;
          productive_hours: number | null;
          reflection: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["daily_logs"]["Row"]> & { user_id: string; log_date: string };
        Update: Partial<Database["public"]["Tables"]["daily_logs"]["Row"]>;
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          kind: "checkbox" | "quantity";
          target_quantity: number | null;
          unit: string | null;
          sort_order: number;
          archived: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["habits"]["Row"]> & { name: string; user_id: string };
        Update: Partial<Database["public"]["Tables"]["habits"]["Row"]>;
      };
      habit_logs: {
        Row: {
          id: string;
          user_id: string;
          habit_id: string;
          log_date: string;
          done: boolean;
          quantity: number | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["habit_logs"]["Row"]> & {
          user_id: string;
          habit_id: string;
          log_date: string;
        };
        Update: Partial<Database["public"]["Tables"]["habit_logs"]["Row"]>;
      };
    };
  };
}
