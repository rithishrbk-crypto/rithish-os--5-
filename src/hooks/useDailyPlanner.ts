import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Database, Priority } from "../lib/database.types";
import { useAuth } from "./useAuth";

export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type DailyLog = Database["public"]["Tables"]["daily_logs"]["Row"];

function toDateStr(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function useDailyPlanner() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const today = useMemo(() => new Date(), []);
  const todayStr = toDateStr(today);
  const tomorrowStr = useMemo(() => {
    const t = new Date(today);
    t.setDate(t.getDate() + 1);
    return toDateStr(t);
  }, [today]);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [taskRes, logRes] = await Promise.all([
      supabase.from("tasks").select("*").order("created_at", { ascending: true }),
      supabase.from("daily_logs").select("*").order("log_date", { ascending: false }).limit(60),
    ]);
    if (taskRes.error) setError(taskRes.error.message);
    else setTasks(taskRes.data ?? []);
    if (logRes.error) setError(logRes.error.message);
    else setDailyLogs(logRes.data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const todayTasks = tasks.filter((t) => t.planned_for === todayStr);
  const tomorrowTasks = tasks.filter((t) => t.planned_for === tomorrowStr);
  const overdueTasks = tasks.filter((t) => t.planned_for < todayStr && !t.done);

  // If no plan exists for today (nothing was planned last night), today starts empty
  // and addTodayTask below lets Rithish fill it in manually.
  const hasTodayPlan = todayTasks.length > 0;

  const addTask = async (text: string, priority: Priority, plannedFor: string) => {
    if (!user || !text.trim()) return;
    const { data, error } = await supabase
      .from("tasks")
      .insert({ text: text.trim(), priority, planned_for: plannedFor, user_id: user.id })
      .select()
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    if (data) setTasks((prev) => [...prev, data]);
  };

  const addTodayTask = (text: string, priority: Priority = "Medium") => addTask(text, priority, todayStr);
  const addTomorrowTask = (text: string, priority: Priority = "Medium") => addTask(text, priority, tomorrowStr);

  const toggleTask = async (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const done = !target.done;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done } : t)));
    const { error } = await supabase.from("tasks").update({ done }).eq("id", id);
    if (error) setError(error.message);
  };

  const removeTask = async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) setError(error.message);
  };

  // Pull an unfinished task from a previous day into today's list.
  const carryForward = async (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, planned_for: todayStr, carried_forward: true } : t))
    );
    const { error } = await supabase
      .from("tasks")
      .update({ planned_for: todayStr, carried_forward: true })
      .eq("id", id);
    if (error) setError(error.message);
  };

  const carryForwardAll = async () => {
    await Promise.all(overdueTasks.map((t) => carryForward(t.id)));
  };

  // Compute the current streak: consecutive days ending today or yesterday marked completed.
  const streak = useMemo(() => {
    const completedDates = new Set(dailyLogs.filter((l) => l.completed).map((l) => l.log_date));
    let count = 0;
    const cursor = new Date(today);
    // if today isn't marked complete yet, start counting from yesterday so an
    // in-progress day doesn't zero out the streak while it's still being worked.
    if (!completedDates.has(todayStr)) cursor.setDate(cursor.getDate() - 1);
    while (completedDates.has(toDateStr(cursor))) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [dailyLogs, today, todayStr]);

  const todayLog = dailyLogs.find((l) => l.log_date === todayStr) ?? null;

  const markDayComplete = async (hoursWorked: number, productiveHours: number, reflection: string) => {
    if (!user) return;
    const payload = {
      user_id: user.id,
      log_date: todayStr,
      completed: true,
      hours_worked: hoursWorked,
      productive_hours: productiveHours,
      reflection,
    };
    const { data, error } = await supabase
      .from("daily_logs")
      .upsert(payload, { onConflict: "user_id,log_date" })
      .select()
      .single();
    if (error) {
      setError(error.message);
      return;
    }
    if (data) setDailyLogs((prev) => [data, ...prev.filter((l) => l.log_date !== todayStr)]);
  };

  return {
    loading,
    error,
    todayStr,
    tomorrowStr,
    todayTasks,
    tomorrowTasks,
    overdueTasks,
    hasTodayPlan,
    addTodayTask,
    addTomorrowTask,
    toggleTask,
    removeTask,
    carryForward,
    carryForwardAll,
    streak,
    todayLog,
    dailyLogs,
    markDayComplete,
    refresh,
  };
}
