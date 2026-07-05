import { useMemo } from "react";
import { Wallet, CheckCircle2, Clock } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, StatCard, EmptyState } from "../components/ui";
import { AnimatedCounter, StatSkeleton, ChartSkeleton, FadeIn } from "../components/motion";
import { useClients } from "../hooks/useClients";

export function FinancePage() {
  const { clients, loading } = useClients();
  const revenue = clients.reduce((s, c) => s + Number(c.price), 0);
  const received = clients.reduce((s, c) => s + Number(c.advance), 0);
  const pending = revenue - received;

  const chartData = useMemo(() => {
    const byMonth = new Map<string, { month: string; revenue: number; received: number }>();
    for (const c of clients) {
      const d = new Date(c.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-IN", { month: "short" });
      if (!byMonth.has(key)) byMonth.set(key, { month: label, revenue: 0, received: 0 });
      const entry = byMonth.get(key)!;
      entry.revenue += Number(c.price);
      entry.received += Number(c.advance);
    }
    return [...byMonth.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, v]) => v);
  }, [clients]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight">Finance</h1>
        <p className="text-white/50 text-sm mt-1">Revenue overview, from your client records</p>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </div>
          <ChartSkeleton />
        </div>
      ) : clients.length === 0 ? (
        <EmptyState icon={Wallet} title="No revenue tracked yet" body="Finance is calculated from your clients. Add a client with a price to see numbers here." />
      ) : (
        <FadeIn className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard icon={Wallet} label="Total revenue" value={<AnimatedCounter value={revenue} prefix="₹" />} />
            <StatCard icon={CheckCircle2} label="Received" value={<AnimatedCounter value={received} prefix="₹" />} />
            <StatCard icon={Clock} label="Pending" value={<AnimatedCounter value={pending} prefix="₹" />} />
          </div>

          <Card className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">Revenue by month</h3>
            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#0b0d12", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }}
                    labelStyle={{ color: "rgba(255,255,255,0.6)" }}
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }} />
                  <Bar dataKey="revenue" name="Total" fill="#818cf8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="received" name="Received" fill="#34d399" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-medium text-white mb-4">Payments by client</h3>
            <div className="space-y-3">
              {clients.map((c) => (
                <div key={c.id} className="flex items-center justify-between text-sm">
                  <span className="text-white/70">{c.business || c.name}</span>
                  <span className="text-white/40 text-xs">
                    ₹{Number(c.advance).toLocaleString("en-IN")} / ₹{Number(c.price).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </FadeIn>
      )}
    </div>
  );
}
