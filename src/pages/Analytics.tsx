import { Users, TrendingUp, Target, Briefcase, BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, StatCard, EmptyState } from "../components/ui";
import { AnimatedCounter, StatSkeleton, ChartSkeleton, FadeIn } from "../components/motion";
import { useLeads, LEAD_STAGES } from "../hooks/useLeads";

export function AnalyticsPage() {
  const { leads, loading } = useLeads();
  const total = leads.length;
  const replied = leads.filter((l) => LEAD_STAGES.indexOf(l.stage) >= LEAD_STAGES.indexOf("Replied")).length;
  const clientsWon = leads.filter((l) => l.stage === "Client" || l.stage === "Completed").length;
  const replyRate = total ? Math.round((replied / total) * 100) : 0;
  const conversionRate = total ? Math.round((clientsWon / total) * 100) : 0;

  const chartData = LEAD_STAGES.map((stage) => ({
    stage: stage.replace(" ", "\n"),
    count: leads.filter((l) => l.stage === stage).length,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight">Analytics</h1>
        <p className="text-white/50 text-sm mt-1">Performance across your pipeline</p>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </div>
          <ChartSkeleton />
        </div>
      ) : total === 0 ? (
        <EmptyState icon={BarChart3} title="No data yet" body="Add leads to Lead CRM and analytics will populate automatically." />
      ) : (
        <FadeIn className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={Users} label="Total leads" value={<AnimatedCounter value={total} />} />
            <StatCard icon={TrendingUp} label="Reply rate" value={<AnimatedCounter value={replyRate} suffix="%" />} />
            <StatCard icon={Target} label="Conversion rate" value={<AnimatedCounter value={conversionRate} suffix="%" />} />
            <StatCard icon={Briefcase} label="Clients won" value={<AnimatedCounter value={clientsWon} />} />
          </div>
          <Card className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">Leads by stage</h3>
            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="stage" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ background: "#0b0d12", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }}
                    labelStyle={{ color: "rgba(255,255,255,0.6)" }}
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                  />
                  <Bar dataKey="count" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a78bfa" />
                      <stop offset="100%" stopColor="#818cf8" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </FadeIn>
      )}
    </div>
  );
}
