import { useMemo } from "react";
import type { Lead } from "./useLeads";
import type { ClientRow } from "./useClients";
import type { PortfolioRow } from "./usePortfolio";
import type { Note } from "./useNotes";
import type { Goal } from "./useGoals";
import type { DailyLog } from "./useDailyPlanner";

export interface Badge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

function longestStreak(dailyLogs: DailyLog[]) {
  const dates = [...new Set(dailyLogs.filter((l) => l.completed).map((l) => l.log_date))].sort();
  let best = 0;
  let current = 0;
  let prev: Date | null = null;
  for (const d of dates) {
    const day = new Date(d);
    if (prev) {
      const diff = Math.round((day.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
      current = diff === 1 ? current + 1 : 1;
    } else {
      current = 1;
    }
    best = Math.max(best, current);
    prev = day;
  }
  return best;
}

export function useBadges({
  leads,
  clients,
  portfolio,
  notes,
  goalHistory,
  dailyLogs,
}: {
  leads: Lead[];
  clients: ClientRow[];
  portfolio: PortfolioRow[];
  notes: Note[];
  goalHistory: Goal[];
  dailyLogs: DailyLog[];
}) {
  const badges: Badge[] = useMemo(() => {
    const totalRevenue = clients.reduce((s, c) => s + Number(c.price), 0);
    const best = longestStreak(dailyLogs);
    const anyGoalHit = goalHistory.some((g) => g.achieved >= g.target);

    return [
      { id: "first-lead", title: "First lead", description: "Add your first lead", unlocked: leads.length >= 1 },
      { id: "first-client", title: "First client", description: "Win your first client", unlocked: clients.length >= 1 },
      { id: "revenue-5k", title: "\u20b95,000 club", description: "Cross \u20b95,000 in total revenue", unlocked: totalRevenue >= 5000 },
      { id: "revenue-10k", title: "\u20b910,000 club", description: "Cross \u20b910,000 in total revenue", unlocked: totalRevenue >= 10000 },
      { id: "goal-hit", title: "Goal crusher", description: "Hit a monthly goal", unlocked: anyGoalHit },
      { id: "streak-7", title: "7-day streak", description: "Complete 7 days in a row", unlocked: best >= 7 },
      { id: "streak-30", title: "30-day streak", description: "Complete 30 days in a row", unlocked: best >= 30 },
      { id: "portfolio-1", title: "Portfolio started", description: "Add your first project", unlocked: portfolio.length >= 1 },
      { id: "notes-5", title: "Idea machine", description: "Capture 5 quick notes", unlocked: notes.length >= 5 },
      { id: "clients-3", title: "Building momentum", description: "Win 3 clients", unlocked: clients.length >= 3 },
    ];
  }, [leads, clients, portfolio, notes, goalHistory, dailyLogs]);

  return { badges, unlockedCount: badges.filter((b) => b.unlocked).length };
}
