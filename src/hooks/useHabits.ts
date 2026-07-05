import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Database } from "../lib/database.types";
import { useAuth } from "./useAuth";

export type Habit = Database["public"]["Tables"]["habits"]["Row"];
export type HabitLog = Database["public"]["Tables"]["habit_logs"]["Row"];

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function useHabits() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const todayStr = useMemo(() => toDateStr(new Date()), []);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [habitRes, logRes] = await Promise.all([
      supabase.from("habits").select("*").eq("archived", false).order("sort_order", { ascending: true }),
      supabase.from("habit_logs").select("*").order("log_date", { ascending: false }).limit(400),
    ]);
    if (habitRes.error) setError(habitRes.error.message);
    else setHabits(habitRes.data ?? []);
    if (logRes.error) setError(logRes.error.message);
    else setLogs(logRes.data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addHabit = async (
    name: string,
    kind: "checkbox" | "quantity" = "checkbox",
    targetQuantity: number | null = null,
    unit: string | null = null
  ) => {
    if (!user || !name.trim()) return;
    const { data, error } = await supabase
      .from("habits")
      .insert({
        name: name.trim(),
        kind,
        target_quantity: targetQuantity,
        unit,
        user_id: user.id,
        sort_order: habits.length,
      })
      .select()
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    if (data) setHabits((prev) => [...prev, data]);
  };

  const archiveHabit = async (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    const { error } = await supabase.from("habits").update({ archived: true }).eq("id", id);
    if (error) setError(error.message);
  };

  const logFor = (habitId: string, date: string) => logs.find((l) => l.habit_id === habitId && l.log_date === date) ?? null;

  const setHabitDone = async (habitId: string, done: boolean, date: string = todayStr) => {
    if (!user) return;
    const existing = logFor(habitId, date);
    const payload = { user_id: user.id, habit_id: habitId, log_date: date, done };
    setLogs((prev) => {
      const others = prev.filter((l) => !(l.habit_id === habitId && l.log_date === date));
      return [...others, { ...(existing ?? { id: "temp", quantity: null, created_at: new Date().toISOString() }), ...payload } as HabitLog];
    });
    const { data, error } = await supabase
      .from("habit_logs")
      .upsert(payload, { onConflict: "habit_id,log_date" })
      .select()
      .single();
    if (error) setError(error.message);
    else if (data) setLogs((prev) => [...prev.filter((l) => !(l.habit_id === habitId && l.log_date === date)), data]);
  };

  const setHabitQuantity = async (habitId: string, quantity: number, date: string = todayStr) => {
    if (!user) return;
    const habit = habits.find((h) => h.id === habitId);
    const done = habit?.target_quantity ? quantity >= habit.target_quantity : quantity > 0;
    const payload = { user_id: user.id, habit_id: habitId, log_date: date, quantity, done };
    setLogs((prev) => {
      const others = prev.filter((l) => !(l.habit_id === habitId && l.log_date === date));
      return [...others, { ...(logFor(habitId, date) ?? { id: "temp", created_at: new Date().toISOString() }), ...payload } as HabitLog];
    });
    const { data, error } = await supabase
      .from("habit_logs")
      .upsert(payload, { onConflict: "habit_id,log_date" })
      .select()
      .single();
    if (error) setError(error.message);
    else if (data) setLogs((prev) => [...prev.filter((l) => !(l.habit_id === habitId && l.log_date === date)), data]);
  };

  const streakFor = (habitId: string) => {
    const doneDates = new Set(logs.filter((l) => l.habit_id === habitId && l.done).map((l) => l.log_date));
    let count = 0;
    const cursor = new Date();
    if (!doneDates.has(todayStr)) cursor.setDate(cursor.getDate() - 1);
    while (doneDates.has(toDateStr(cursor))) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  };

  return {
    habits,
    loading,
    error,
    todayStr,
    addHabit,
    archiveHabit,
    logFor,
    setHabitDone,
    setHabitQuantity,
    streakFor,
    refresh,
  };
}
