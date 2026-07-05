import { useState } from "react";
import { CheckCircle2, Circle, Flame, Plus, Dumbbell, Droplets, X } from "lucide-react";
import { Card, TextInput } from "./ui";
import { useHabits } from "../hooks/useHabits";
import { playPop } from "../lib/sound";
import { useSoundPreference } from "../hooks/useSoundPreference";

const ICONS: Record<string, typeof Dumbbell> = {
  Workout: Dumbbell,
  "Water intake": Droplets,
};

function iconFor(name: string) {
  const key = Object.keys(ICONS).find((k) => name.toLowerCase().includes(k.toLowerCase()));
  return key ? ICONS[key] : Circle;
}

export function HabitsSection() {
  const { habits, loading, todayStr, addHabit, archiveHabit, logFor, setHabitDone, setHabitQuantity, streakFor } = useHabits();
  const { soundEnabled } = useSoundPreference();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"checkbox" | "quantity">("checkbox");
  const [target, setTarget] = useState("3");
  const [unit, setUnit] = useState("L");

  const submit = async () => {
    if (!name.trim()) return;
    await addHabit(name, kind, kind === "quantity" ? Number(target) || null : null, kind === "quantity" ? unit : null);
    setName("");
    setShowAdd(false);
  };

  const quickAdd = async (preset: "workout" | "water") => {
    if (preset === "workout") await addHabit("Workout", "checkbox");
    else await addHabit("Water intake", "quantity", 3, "L");
  };

  const toggle = async (habitId: string, current: boolean) => {
    await setHabitDone(habitId, !current);
    if (!current && soundEnabled) playPop();
  };

  const bumpQuantity = async (habitId: string, current: number, target: number, step: number) => {
    const next = Math.max(0, Math.round((current + step) * 100) / 100);
    await setHabitQuantity(habitId, next);
    if (next >= target && current < target && soundEnabled) playPop();
  };

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-medium text-white">Daily Habits</h3>
        <button onClick={() => setShowAdd((v) => !v)} className="text-white/40 hover:text-white/70">
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <p className="text-white/30 text-xs mb-4">The stuff that isn't work, but matters just as much.</p>

      {!loading && habits.length === 0 && !showAdd && (
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => quickAdd("workout")}
            className="flex items-center gap-1.5 text-xs text-white/60 border border-white/10 rounded-lg px-3 py-1.5 hover:bg-white/[0.04]"
          >
            <Dumbbell className="w-3.5 h-3.5" /> Add Workout
          </button>
          <button
            onClick={() => quickAdd("water")}
            className="flex items-center gap-1.5 text-xs text-white/60 border border-white/10 rounded-lg px-3 py-1.5 hover:bg-white/[0.04]"
          >
            <Droplets className="w-3.5 h-3.5" /> Add Water intake (3L)
          </button>
        </div>
      )}

      {showAdd && (
        <div className="mb-4 space-y-2 rounded-xl border border-white/10 p-3">
          <div className="flex gap-2">
            <TextInput placeholder="Habit name" value={name} onChange={(e) => setName(e.target.value)} className="flex-1" />
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as "checkbox" | "quantity")}
              className="bg-white/[0.04] border border-white/10 rounded-xl px-2 text-sm text-white outline-none"
            >
              <option value="checkbox">Yes/No</option>
              <option value="quantity">Quantity</option>
            </select>
          </div>
          {kind === "quantity" && (
            <div className="flex gap-2">
              <TextInput placeholder="Target" type="number" value={target} onChange={(e) => setTarget(e.target.value)} className="w-24" />
              <TextInput placeholder="Unit (L, glasses...)" value={unit} onChange={(e) => setUnit(e.target.value)} className="w-32" />
            </div>
          )}
          <div className="flex items-center gap-2">
            <button onClick={submit} className="rounded-lg bg-white text-[#050608] text-xs font-medium px-3 py-1.5 hover:bg-white/90">
              Add habit
            </button>
            <button onClick={() => setShowAdd(false)} className="text-white/40 hover:text-white/70 text-xs">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {habits.map((h) => {
          const Icon = iconFor(h.name);
          const log = logFor(h.id, todayStr);
          const streak = streakFor(h.id);
          const done = log?.done ?? false;

          if (h.kind === "quantity" && h.target_quantity) {
            const current = log?.quantity ?? 0;
            const pct = Math.min(100, Math.round((current / h.target_quantity) * 100));
            return (
              <div key={h.id} className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04]">
                <Icon className={`w-4 h-4 shrink-0 ${done ? "text-emerald-400" : "text-white/30"}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className={done ? "text-white/80" : "text-white/70"}>{h.name}</span>
                    <span className="text-white/40 text-xs">
                      {current} / {h.target_quantity} {h.unit}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, background: "linear-gradient(to right, var(--accent), var(--accent-strong))" }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => bumpQuantity(h.id, current, h.target_quantity!, -0.25)}
                    className="w-6 h-6 rounded-md border border-white/10 text-white/50 hover:bg-white/10 text-xs"
                  >
                    −
                  </button>
                  <button
                    onClick={() => bumpQuantity(h.id, current, h.target_quantity!, 0.25)}
                    className="w-6 h-6 rounded-md border border-white/10 text-white/50 hover:bg-white/10 text-xs"
                  >
                    +
                  </button>
                </div>
                {streak > 0 && (
                  <span className="flex items-center gap-1 text-[11px] text-amber-300 shrink-0">
                    <Flame className="w-3 h-3" /> {streak}
                  </span>
                )}
                <button onClick={() => archiveHabit(h.id)} className="text-white/0 group-hover:text-white/30 hover:!text-white/70 shrink-0">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          }

          return (
            <div key={h.id} className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04]">
              <button onClick={() => toggle(h.id, done)} className="shrink-0">
                {done ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4 text-white/30" />}
              </button>
              <Icon className={`w-4 h-4 shrink-0 ${done ? "text-emerald-400" : "text-white/30"}`} />
              <span className={`flex-1 text-sm ${done ? "text-white/80" : "text-white/70"}`}>{h.name}</span>
              {streak > 0 && (
                <span className="flex items-center gap-1 text-[11px] text-amber-300 shrink-0">
                  <Flame className="w-3 h-3" /> {streak}
                </span>
              )}
              <button onClick={() => archiveHabit(h.id)} className="text-white/0 group-hover:text-white/30 hover:!text-white/70 shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
