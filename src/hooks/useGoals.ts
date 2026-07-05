import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Database } from "../lib/database.types";
import { useAuth } from "./useAuth";

export type Goal = Database["public"]["Tables"]["goals"]["Row"];

function firstOfMonth(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

export function useGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const currentMonth = firstOfMonth(new Date());

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("goals")
      .select("*")
      .order("month", { ascending: false });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    let rows = data ?? [];
    const hasCurrent = rows.some((g) => g.month === currentMonth);
    if (!hasCurrent) {
      const previousTarget = rows[0]?.target ?? 5000;
      const { data: created, error: insertError } = await supabase
        .from("goals")
        .insert({ user_id: user.id, month: currentMonth, target: previousTarget, achieved: 0 })
        .select()
        .single();
      if (insertError) setError(insertError.message);
      else if (created) rows = [created, ...rows];
    }
    setGoals(rows);
    setLoading(false);
  }, [user, currentMonth]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const currentGoal = goals.find((g) => g.month === currentMonth) ?? null;
  const history = goals.filter((g) => g.month !== currentMonth);

  const updateCurrentGoal = async (patch: Partial<Pick<Goal, "target" | "achieved">>) => {
    if (!currentGoal) return;
    setGoals((prev) => prev.map((g) => (g.id === currentGoal.id ? { ...g, ...patch } : g)));
    const { error } = await supabase.from("goals").update(patch).eq("id", currentGoal.id);
    if (error) setError(error.message);
  };

  const startNextMonth = async (target: number) => {
    if (!user) return;
    const next = new Date();
    next.setMonth(next.getMonth() + 1);
    const month = firstOfMonth(next);
    const { data, error } = await supabase
      .from("goals")
      .insert({ user_id: user.id, month, target, achieved: 0 })
      .select()
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    if (data) setGoals((prev) => [data, ...prev]);
  };

  return { loading, error, currentGoal, history, updateCurrentGoal, startNextMonth, refresh };
}
