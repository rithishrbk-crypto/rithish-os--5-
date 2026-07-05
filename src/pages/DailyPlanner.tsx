import { useState } from "react";
import { Plus, CheckCircle2, Circle, ArrowUpRight, Flame, Moon } from "lucide-react";
import { Card, Badge, TextInput } from "../components/ui";
import { RowSkeleton, FadeIn } from "../components/motion";
import { HabitsSection } from "../components/HabitsSection";
import { useDailyPlanner } from "../hooks/useDailyPlanner";
import { useSoundPreference } from "../hooks/useSoundPreference";
import { playPop } from "../lib/sound";
import type { Priority } from "../lib/database.types";

function TaskRow({
  text,
  done,
  priority,
  onToggle,
  onRemove,
}: {
  text: string;
  done: boolean;
  priority: Priority;
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04] transition-colors group">
      <button onClick={onToggle} className="shrink-0">
        {done ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Circle className="w-4 h-4 text-white/30" />}
      </button>
      <span className={`flex-1 text-sm text-left ${done ? "text-white/30 line-through" : "text-white/80"}`}>{text}</span>
      <Badge tone={priority === "High" ? "warn" : "neutral"}>{priority}</Badge>
      <button onClick={onRemove} className="text-white/0 group-hover:text-white/30 hover:!text-white/70 text-xs">
        ×
      </button>
    </div>
  );
}

function AddTaskInput({ onAdd }: { onAdd: (text: string, priority: Priority) => void }) {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");

  const submit = () => {
    if (!text.trim()) return;
    onAdd(text, priority);
    setText("");
  };

  return (
    <div className="flex gap-2 mb-4">
      <TextInput
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        placeholder="Add a task"
        className="flex-1"
      />
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value as Priority)}
        className="bg-white/[0.04] border border-white/10 rounded-xl px-3 text-sm text-white outline-none"
      >
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>
      <button onClick={submit} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white text-[#050608] hover:bg-white/90 shrink-0">
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}

export function DailyPlannerPage() {
  const {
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
    markDayComplete,
    loading,
  } = useDailyPlanner();
  const { soundEnabled } = useSoundPreference();

  const [reflection, setReflection] = useState("");
  const [hours, setHours] = useState("");
  const [productiveHours, setProductiveHours] = useState("");

  const completed = todayTasks.filter((t) => t.done).length;
  const allDone = todayTasks.length > 0 && completed === todayTasks.length;

  const handleToggle = (id: string, currentlyDone: boolean) => {
    toggleTask(id);
    if (!currentlyDone && soundEnabled) playPop();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Daily Planner</h1>
          <p className="text-white/50 text-sm mt-1">
            {completed} / {todayTasks.length} tasks completed today
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-amber-300 text-sm">
          <Flame className="w-4 h-4" /> {streak} day streak
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          <Card className="p-5">
            <div className="space-y-1">
              <RowSkeleton />
              <RowSkeleton />
              <RowSkeleton />
            </div>
          </Card>
          <Card className="p-5">
            <div className="space-y-1">
              <RowSkeleton />
              <RowSkeleton />
            </div>
          </Card>
        </div>
      ) : (
        <FadeIn className="space-y-6">
          {overdueTasks.length > 0 && (
            <Card className="p-4 border-amber-400/20 bg-amber-400/[0.04]">
              <div className="flex items-center justify-between">
                <p className="text-amber-300 text-sm">
                  {overdueTasks.length} unfinished task{overdueTasks.length > 1 ? "s" : ""} from before
                </p>
                <button onClick={carryForwardAll} className="text-xs text-amber-300 hover:underline flex items-center gap-1">
                  Carry all to today <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
              <div className="mt-2 space-y-1">
                {overdueTasks.map((t) => (
                  <div key={t.id} className="flex items-center justify-between text-xs text-white/60">
                    <span>{t.text}</span>
                    <button onClick={() => carryForward(t.id)} className="text-amber-300 hover:underline">
                      Carry forward
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">
              Today{!hasTodayPlan && <span className="text-white/30 font-normal"> — nothing planned last night, add what you're doing today</span>}
            </h3>
            <AddTaskInput onAdd={(text, priority) => addTodayTask(text, priority)} />
            <div className="space-y-1">
              {todayTasks.map((t) => (
                <TaskRow key={t.id} text={t.text} done={t.done} priority={t.priority} onToggle={() => handleToggle(t.id, t.done)} onRemove={() => removeTask(t.id)} />
              ))}
            </div>
          </Card>

          <HabitsSection />

          <Card className="p-5">
            <h3 className="text-sm font-medium text-white mb-1 flex items-center gap-2">
              <Moon className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} /> Plan tomorrow tonight
            </h3>
            <p className="text-white/30 text-xs mb-4">Set this up before bed — it'll be waiting for you in the morning.</p>
            <AddTaskInput onAdd={(text, priority) => addTomorrowTask(text, priority)} />
            <div className="space-y-1">
              {tomorrowTasks.map((t) => (
                <TaskRow key={t.id} text={t.text} done={t.done} priority={t.priority} onToggle={() => toggleTask(t.id)} onRemove={() => removeTask(t.id)} />
              ))}
              {tomorrowTasks.length === 0 && <p className="text-white/20 text-sm px-3">No plan for tomorrow yet.</p>}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">End of day</h3>
            {todayLog?.completed ? (
              <div className="flex items-center gap-2 text-emerald-300 text-sm">
                <CheckCircle2 className="w-4 h-4" /> Day marked complete
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <TextInput placeholder="Hours worked" type="number" value={hours} onChange={(e) => setHours(e.target.value)} />
                  <TextInput placeholder="Productive hours" type="number" value={productiveHours} onChange={(e) => setProductiveHours(e.target.value)} />
                </div>
                <TextInput placeholder="Quick reflection on today" value={reflection} onChange={(e) => setReflection(e.target.value)} className="w-full" />
                <button
                  onClick={() => markDayComplete(Number(hours) || 0, Number(productiveHours) || 0, reflection)}
                  disabled={!allDone}
                  className="w-full rounded-xl bg-white text-[#050608] font-medium text-sm py-3 hover:bg-white/90 disabled:opacity-40"
                >
                  {allDone ? "Mark day complete" : "Finish all of today's tasks first"}
                </button>
              </div>
            )}
          </Card>
        </FadeIn>
      )}
    </div>
  );
}
