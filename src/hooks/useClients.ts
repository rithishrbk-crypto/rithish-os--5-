import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Database } from "../lib/database.types";
import { useAuth } from "./useAuth";

export type ClientRow = Database["public"]["Tables"]["clients"]["Row"];
export type NewClient = Omit<Database["public"]["Tables"]["clients"]["Insert"], "user_id">;

export function useClients() {
  const { user } = useAuth();
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setClients(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addClient = async (client: NewClient) => {
    if (!user) return;
    const { data, error } = await supabase
      .from("clients")
      .insert({ ...client, user_id: user.id })
      .select()
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    if (data) setClients((prev) => [data, ...prev]);
  };

  const updateClient = async (id: string, patch: Partial<ClientRow>) => {
    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    const { error } = await supabase.from("clients").update(patch).eq("id", id);
    if (error) setError(error.message);
  };

  const removeClient = async (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
    const { error } = await supabase.from("clients").delete().eq("id", id);
    if (error) setError(error.message);
  };

  return { clients, loading, error, addClient, updateClient, removeClient, refresh };
}
