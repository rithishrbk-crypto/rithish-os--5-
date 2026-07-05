import { useEffect, useState } from "react";
import { CheckCircle2, TrendingUp, Users, Wallet, Flame } from "lucide-react";
import { Card, StatCard, EmptyState } from "../components/ui";
import { AnimatedCounter } from "../components/motion";
import { useLeads } from "../hooks/useLeads";
import { useClients } from "../hooks/useClients";
import { useDailyPlanner } from "../hooks/useDailyPlanner";
import { supabase } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";

function daysAgoStr(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function WeeklyReviewPage() {
  const { user } = useAuth();
  const { leads } = useLeads();
  const { clients } = useClients();
  const { streak } = useDailyPlanner();
  const [tasksCompleted, setTasksCompleted] = useState<number | null>(null);

  const weekStart = daysAgoStr(6);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("done", true)
      .gte("planned_for", weekStart)
      .then(({ count }) => setTasksCompleted(count ?? 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const leadsThisWeek = leads.filter((l) => l.created_at >= weekStart);
  const clientsThisWeek = clients.filter((c) => c.created_at >= weekStart);
  const revenueThisWeek = clientsThisWeek.reduce((s, c) => s + Number(c.price), 0);

  const hasAnyActivity = leadsThisWeek.length > 0 || clientsThisWeek.length > 0 || (tasksCompleted ?? 0) > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight">Weekly Review</h1>
        <p className="text-white/50 text-sm mt-1">Last 7 days, auto-summarized every time you open this</p>
      </div>

      {!hasAnyActivity ? (
        <EmptyState icon={TrendingUp} title="Nothing logged this week yet" body="Add leads, win clients, and finish planner tasks — this page fills in automatically." />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={Users} label="Leads added" value={<AnimatedCounter value={leadsThisWeek.length} />} />
            <StatCard icon={TrendingUp} label="Clients won" value={<AnimatedCounter value={clientsThisWeek.length} />} />
            <StatCard icon={Wallet} label="Revenue added" value={<AnimatedCounter value={revenueThisWeek} prefix="₹" />} />
            <StatCard icon={CheckCircle2} label="Tasks completed" value={<AnimatedCounter value={tasksCompleted ?? 0} />} />
          </div>

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-4 h-4 text-amber-300" />
              <h3 className="text-sm font-medium text-white">Current streak: {streak} day{streak === 1 ? "" : "s"}</h3>
            </div>
            <p className="text-white/50 text-sm leading-relaxed">
              {leadsThisWeek.length > 0 && <>You added <strong className="text-white/80">{leadsThisWeek.length}</strong> new lead{leadsThisWeek.length === 1 ? "" : "s"} this week. </>}
              {clientsThisWeek.length > 0 && <>You won <strong className="text-white/80">{clientsThisWeek.length}</strong> new client{clientsThisWeek.length === 1 ? "" : "s"}, worth ₹{revenueThisWeek.toLocaleString("en-IN")}. </>}
              {(tasksCompleted ?? 0) > 0 && <>You closed out <strong className="text-white/80">{tasksCompleted}</strong> planner task{tasksCompleted === 1 ? "" : "s"}. </>}
              Keep the streak alive next week.
            </p>
          </Card>
        </>
      )}
    </div>
  );
}
