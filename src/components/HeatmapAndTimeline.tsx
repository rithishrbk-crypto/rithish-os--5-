import { useMemo } from "react";
import { Card } from "./ui";
import type { DailyLog } from "../hooks/useDailyPlanner";

// ---------------------------------------------------------------------------
// ActivityHeatmap — GitHub-style grid of the last ~14 weeks
// ---------------------------------------------------------------------------
export function ActivityHeatmap({ dailyLogs, onClick }: { dailyLogs: DailyLog[]; onClick?: () => void }) {
  const weeks = 14;
  const completedDates = useMemo(() => new Set(dailyLogs.filter((l) => l.completed).map((l) => l.log_date)), [dailyLogs]);

  const days = useMemo(() => {
    const today = new Date();
    const totalDays = weeks * 7;
    const start = new Date(today);
    start.setDate(start.getDate() - totalDays + 1);
    // align to the most recent Sunday on/before start
    start.setDate(start.getDate() - start.getDay());

    const cells: { date: string; inRange: boolean }[] = [];
    const cursor = new Date(start);
    for (let i = 0; i < weeks * 7; i++) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, "0");
      const d = String(cursor.getDate()).padStart(2, "0");
      cells.push({ date: `${y}-${m}-${d}`, inRange: cursor <= today });
      cursor.setDate(cursor.getDate() + 1);
    }
    return cells;
  }, []);

  const columns = weeks;

  return (
    <Card className="p-5" onClick={onClick}>
      <h3 className="text-sm font-medium text-white mb-4">Activity</h3>
      <div className="flex gap-[3px]" style={{ width: "fit-content" }}>
        {Array.from({ length: columns }).map((_, col) => (
          <div key={col} className="flex flex-col gap-[3px]">
            {Array.from({ length: 7 }).map((_, row) => {
              const cell = days[col * 7 + row];
              if (!cell) return null;
              const isDone = completedDates.has(cell.date);
              return (
                <div
                  key={row}
                  title={cell.date}
                  className={`w-[11px] h-[11px] rounded-[3px] transition-colors ${
                    !cell.inRange
                      ? "bg-transparent"
                      : isDone
                      ? "bg-indigo-400"
                      : "bg-white/[0.05]"
                  }`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <p className="text-white/30 text-[11px] mt-3">Each square is a day you marked complete in Daily Planner.</p>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// MilestoneTimeline — auto-derived key moments
// ---------------------------------------------------------------------------
export interface Milestone {
  date: string;
  label: string;
}

export function MilestoneTimeline({ milestones }: { milestones: Milestone[] }) {
  const sorted = [...milestones].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);

  if (sorted.length === 0) {
    return (
      <Card className="p-5">
        <h3 className="text-sm font-medium text-white mb-2">Milestones</h3>
        <p className="text-white/30 text-sm">Your key moments — first lead, first client, goals hit — will show up here.</p>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <h3 className="text-sm font-medium text-white mb-4">Milestones</h3>
      <div className="space-y-3">
        {sorted.map((m, i) => (
          <div key={i} className="flex items-center gap-3 text-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
            <span className="text-white/70 flex-1">{m.label}</span>
            <span className="text-white/30 text-xs">{new Date(m.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
