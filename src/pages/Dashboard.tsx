import { CalendarCheck, Briefcase, Wallet, Flame, TrendingUp, Circle, Bell, BellOff, Target } from "lucide-react";
import { Card, StatCard, ProgressBar, Badge } from "../components/ui";
import { AnimatedCounter, QuoteCard, CelebrationToast, CardSkeleton, StatSkeleton, AmbientGlow, FadeIn } from "../components/motion";
import { heroSubtitleOfTheDay } from "../lib/quotes";
import { ActivityHeatmap, MilestoneTimeline } from "../components/HeatmapAndTimeline";
import type { Milestone } from "../components/HeatmapAndTimeline";
import { BadgeShelf } from "../components/BadgeShelf";
import { useLeads, LEAD_STAGES } from "../hooks/useLeads";
import { useClients } from "../hooks/useClients";
import { usePortfolio } from "../hooks/usePortfolio";
import { useNotes } from "../hooks/useNotes";
import { useGoals } from "../hooks/useGoals";
import { useDailyPlanner } from "../hooks/useDailyPlanner";
import { useCelebrations } from "../hooks/useCelebrations";
import { useBadges } from "../hooks/useBadges";
import { useFollowUpReminders } from "../hooks/useFollowUpReminders";
import { useTabProgress } from "../hooks/useTabProgress";
import { useAuth } from "../hooks/useAuth";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export function DashboardPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const { user } = useAuth();
  const { leads, loading: leadsLoading } = useLeads();
  const { clients, loading: clientsLoading } = useClients();
  const { items: portfolio } = usePortfolio();
  const { notes } = useNotes();
  const { currentGoal, history } = useGoals();
  const { todayTasks, streak, todayStr, dailyLogs, loading: plannerLoading } = useDailyPlanner();
  const { celebration, dismiss } = useCelebrations({ clientCount: clients.length, streak });
  const { badges, unlockedCount } = useBadges({ leads, clients, portfolio, notes, goalHistory: history, dailyLogs });
  useTabProgress(streak);

  const name = (user?.user_metadata?.name as string | undefined) ?? "Rithish";
  const pct = currentGoal ? Math.round((currentGoal.achieved / currentGoal.target) * 100) : 0;
  const activeStages = ["New Leads", "Contacted", "Replied", "Follow Up", "Meeting Scheduled"];
  const followUpsToday = leads.filter((l) => l.follow_up_date === todayStr && activeStages.includes(l.stage)).length;
  const overdueFollowUps = leads.filter((l) => l.follow_up_date && l.follow_up_date < todayStr && activeStages.includes(l.stage)).length;
  const { permission, requestPermission } = useFollowUpReminders(followUpsToday, overdueFollowUps);
  const activeClients = clients.filter((c) => c.status !== "Delivered").length;
  const potentialRevenue = leads.reduce((sum, l) => sum + Number(l.value), 0);
  const pendingTasks = todayTasks.filter((t) => !t.done);

  const priorityRank: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
  const focusTask = [...pendingTasks].sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])[0] ?? null;
  const todayCompletedCount = todayTasks.length - pendingTasks.length;
  const todayProgressPct = todayTasks.length ? Math.round((todayCompletedCount / todayTasks.length) * 100) : 0;
  const subtitle = heroSubtitleOfTheDay();

  const oldestLead = [...leads].sort((a, b) => (a.created_at < b.created_at ? -1 : 1))[0];
  const oldestClient = [...clients].sort((a, b) => (a.created_at < b.created_at ? -1 : 1))[0];
  const milestones: Milestone[] = [
    ...(oldestLead ? [{ date: oldestLead.created_at, label: `First lead added — ${oldestLead.business}` }] : []),
    ...(oldestClient ? [{ date: oldestClient.created_at, label: `First client won — ${oldestClient.name}` }] : []),
    ...history
      .filter((g) => g.achieved >= g.target)
      .map((g) => ({
        date: g.created_at,
        label: `Goal hit — ₹${g.target.toLocaleString("en-IN")} in ${new Date(g.month).toLocaleDateString("en-IN", { month: "long" })}`,
      })),
  ];

  const loading = leadsLoading || clientsLoading || plannerLoading;

  return (
    <div className="relative space-y-6">
      <AmbientGlow />

      <div className="grid lg:grid-cols-[1fr,320px] gap-4 items-stretch">
        <div className="flex flex-col justify-center">
          <p className="text-white/40 text-sm">{greeting()}</p>
          <h1 className="text-3xl font-semibold text-white tracking-tight mt-0.5">Hello, {name} 👋</h1>
          <p className="text-white/50 text-sm mt-2">{subtitle}</p>
        </div>

        <Card className="p-5 flex flex-col justify-center" onClick={() => onNavigate("planner")}>
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
            <span className="text-xs uppercase tracking-wide text-white/40">Today's Focus</span>
          </div>
          {focusTask ? (
            <>
              <p className="text-white text-sm font-medium leading-snug mb-3">{focusTask.text}</p>
              <ProgressBar pct={todayProgressPct} />
              <p className="text-white/40 text-xs mt-3">
                {pendingTasks.length === 0
                  ? "All caught up for today."
                  : `You are ${pendingTasks.length} task${pendingTasks.length === 1 ? "" : "s"} away from today's goal.`}
              </p>
            </>
          ) : (
            <p className="text-white/30 text-sm">Nothing planned yet — add today's tasks in Daily Planner.</p>
          )}
        </Card>
      </div>

      <QuoteCard />

      {(followUpsToday > 0 || overdueFollowUps > 0) && (
        <Card className="p-4 flex items-center justify-between border-amber-400/20 bg-amber-400/[0.04]">
          <p className="text-amber-300 text-sm">
            {overdueFollowUps > 0 && `${overdueFollowUps} overdue`}
            {overdueFollowUps > 0 && followUpsToday > 0 && " · "}
            {followUpsToday > 0 && `${followUpsToday} due today`}
            {" — check Lead CRM"}
          </p>
          {permission === "default" && (
            <button onClick={requestPermission} className="flex items-center gap-1.5 text-xs text-amber-300 hover:underline shrink-0">
              <Bell className="w-3.5 h-3.5" /> Enable reminders
            </button>
          )}
          {permission === "denied" && (
            <span className="flex items-center gap-1.5 text-xs text-white/30 shrink-0">
              <BellOff className="w-3.5 h-3.5" /> Notifications blocked
            </span>
          )}
        </Card>
      )}

      <Card className="p-6" onClick={() => onNavigate("goals")}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs uppercase tracking-wide text-white/40">This month's goal</span>
          <span className="text-xs text-white/40">
            {currentGoal ? `₹${currentGoal.achieved.toLocaleString("en-IN")} / ₹${currentGoal.target.toLocaleString("en-IN")}` : "..."}
          </span>
        </div>
        <ProgressBar pct={pct} />
        <div className="flex items-center justify-between mt-3">
          <span className="text-white text-sm font-medium">{pct}% complete</span>
          <TrendingUp className="w-4 h-4" style={{ color: "var(--accent)" }} />
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
          <StatSkeleton />
        </div>
      ) : (
        <FadeIn className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={CalendarCheck} label="Follow ups today" value={<AnimatedCounter value={followUpsToday} />} onClick={() => onNavigate("leads")} />
          <StatCard icon={Briefcase} label="Active clients" value={<AnimatedCounter value={activeClients} />} onClick={() => onNavigate("clients")} />
          <StatCard icon={Wallet} label="Potential revenue" value={<AnimatedCounter value={potentialRevenue} prefix="₹" />} onClick={() => onNavigate("finance")} />
          <StatCard icon={Flame} label="Streak" value={<AnimatedCounter value={streak} suffix={streak === 1 ? " day" : " days"} />} onClick={() => onNavigate("planner")} />
        </FadeIn>
      )}

      {loading ? (
        <div className="grid lg:grid-cols-2 gap-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <FadeIn className="grid lg:grid-cols-2 gap-4">
            <Card className="p-5" onClick={() => onNavigate("planner")}>
              <h3 className="text-sm font-medium text-white mb-4">Today's plan</h3>
              {pendingTasks.length === 0 ? (
                <p className="text-white/30 text-sm">Nothing planned yet. Head to Daily Planner to add tasks.</p>
              ) : (
                <div className="space-y-2">
                  {pendingTasks.slice(0, 5).map((t) => (
                    <div key={t.id} className="flex items-center gap-3 text-sm text-white/70">
                      <Circle className="w-3.5 h-3.5 text-white/30" />
                      <span className="flex-1">{t.text}</span>
                      <Badge tone={t.priority === "High" ? "warn" : "neutral"}>{t.priority}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5" onClick={() => onNavigate("leads")}>
              <h3 className="text-sm font-medium text-white mb-4">Pipeline snapshot</h3>
              {leads.length === 0 ? (
                <p className="text-white/30 text-sm">No leads yet. Add one from Lead CRM.</p>
              ) : (
                <div className="space-y-2">
                  {LEAD_STAGES.map((stage) => {
                    const count = leads.filter((l) => l.stage === stage).length;
                    return (
                      <div key={stage} className="flex items-center justify-between text-sm">
                        <span className="text-white/60">{stage}</span>
                        <span className="text-white font-medium">{count}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
        </FadeIn>
      )}

      <div className="grid lg:grid-cols-2 gap-4">
        <ActivityHeatmap dailyLogs={dailyLogs} onClick={() => onNavigate("planner")} />
        <MilestoneTimeline milestones={milestones} />
      </div>

      <BadgeShelf badges={badges} unlockedCount={unlockedCount} />

      {celebration && <CelebrationToast title={celebration.title} body={celebration.body} onDismiss={dismiss} />}
    </div>
  );
}
