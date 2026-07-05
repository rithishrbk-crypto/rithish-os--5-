import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Database } from "../lib/database.types";
import { useAuth } from "./useAuth";

export type PortfolioRow = Database["public"]["Tables"]["portfolio_items"]["Row"];
export type NewPortfolioItem = Omit<Database["public"]["Tables"]["portfolio_items"]["Insert"], "user_id">;

export function usePortfolio() {
  const { user } = useAuth();
  const [items, setItems] = useState<PortfolioRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("portfolio_items")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setItems(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = async (item: NewPortfolioItem) => {
    if (!user) return;
    const { data, error } = await supabase
      .from("portfolio_items")
      .insert({ ...item, user_id: user.id })
      .select()
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    if (data) setItems((prev) => [data, ...prev]);
  };

  const removeItem = async (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    const { error } = await supabase.from("portfolio_items").delete().eq("id", id);
    if (error) setError(error.message);
  };

  return { items, loading, error, addItem, removeItem, refresh };
}
