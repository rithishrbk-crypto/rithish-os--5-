import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Database, LeadStage } from "../lib/database.types";
import { useAuth } from "./useAuth";

export type Lead = Database["public"]["Tables"]["leads"]["Row"];
export type NewLead = Omit<Database["public"]["Tables"]["leads"]["Insert"], "user_id">;

export const LEAD_STAGES: LeadStage[] = [
  "New Leads",
  "Contacted",
  "Replied",
  "Follow Up",
  "Meeting Scheduled",
  "Client",
  "Completed",
];

export function useLeads() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setLeads(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addLead = async (lead: NewLead) => {
    if (!user) return;
    const { data, error } = await supabase
      .from("leads")
      .insert({ ...lead, user_id: user.id })
      .select()
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    if (data) setLeads((prev) => [data, ...prev]);
  };

  const moveStage = async (id: string, stage: LeadStage) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage } : l)));
    const { error } = await supabase.from("leads").update({ stage }).eq("id", id);
    if (error) setError(error.message);
  };

  const updateLead = async (id: string, patch: Partial<Lead>) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    const { error } = await supabase.from("leads").update(patch).eq("id", id);
    if (error) setError(error.message);
  };

  const removeLead = async (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
    const { error } = await supabase.from("leads").delete().eq("id", id);
    if (error) setError(error.message);
  };

  return { leads, loading, error, addLead, moveStage, updateLead, removeLead, refresh };
}
