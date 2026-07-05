import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Database } from "../lib/database.types";
import { useAuth } from "./useAuth";

export type Note = Database["public"]["Tables"]["notes"]["Row"];

export function useNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setNotes(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addNote = async (text: string) => {
    if (!user || !text.trim()) return;
    const { data, error } = await supabase
      .from("notes")
      .insert({ text: text.trim(), user_id: user.id })
      .select()
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    if (data) setNotes((prev) => [data, ...prev]);
  };

  const removeNote = async (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    const { error } = await supabase.from("notes").delete().eq("id", id);
    if (error) setError(error.message);
  };

  return { notes, loading, error, addNote, removeNote, refresh };
}
