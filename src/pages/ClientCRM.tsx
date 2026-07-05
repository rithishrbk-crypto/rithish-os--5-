import { FormEvent, useMemo, useState } from "react";
import { Plus, ExternalLink, Users, X, Search } from "lucide-react";
import { Card, Badge, TextInput, EmptyState } from "../components/ui";
import { RecordCardSkeleton, FadeIn } from "../components/motion";
import { useClients } from "../hooks/useClients";

export function ClientCRMPage() {
  const { clients, loading, addClient, removeClient } = useClients();
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({
    name: "",
    business: "",
    project: "",
    price: "",
    advance: "",
    deadline: "",
    liveUrl: "",
    githubUrl: "",
  });

  const filtered = useMemo(() => {
    if (!query.trim()) return clients;
    const q = query.toLowerCase();
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.business ?? "").toLowerCase().includes(q) ||
        (c.project ?? "").toLowerCase().includes(q)
    );
  }, [clients, query]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await addClient({
      name: form.name.trim(),
      business: form.business.trim() || null,
      project: form.project.trim() || null,
      price: Number(form.price) || 0,
      advance: Number(form.advance) || 0,
      deadline: form.deadline || null,
      live_url: form.liveUrl.trim() || null,
      github_url: form.githubUrl.trim() || null,
    });
    setForm({ name: "", business: "", project: "", price: "", advance: "", deadline: "", liveUrl: "", githubUrl: "" });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Client CRM</h1>
          <p className="text-white/50 text-sm mt-1">{clients.length} clients</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
            <TextInput placeholder="Search clients..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-8 w-52" />
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 rounded-xl bg-white text-[#050608] text-sm font-medium px-4 py-2 hover:bg-white/90"
          >
            <Plus className="w-4 h-4" /> New client
          </button>
        </div>
      </div>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
            <TextInput placeholder="Client name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <TextInput placeholder="Business name" value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} />
            <TextInput placeholder="Project" value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} />
            <TextInput placeholder="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            <TextInput placeholder="Price (₹)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <TextInput placeholder="Advance paid (₹)" type="number" value={form.advance} onChange={(e) => setForm({ ...form, advance: e.target.value })} />
            <TextInput placeholder="Live URL" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} />
            <TextInput placeholder="Github URL" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
            <div className="flex items-center gap-2 sm:col-span-2">
              <button type="submit" className="rounded-xl bg-white text-[#050608] text-sm font-medium px-4 py-2.5 hover:bg-white/90">
                Add client
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="text-white/40 hover:text-white/70 text-sm px-2">
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 gap-4">
          <RecordCardSkeleton />
          <RecordCardSkeleton />
        </div>
      ) : clients.length === 0 && !showForm ? (
        <EmptyState icon={Users} title="No clients yet" body="Once a lead converts, add them here to track project, payments, and links." />
      ) : filtered.length === 0 ? (
        <p className="text-white/30 text-sm">No clients match "{query}".</p>
      ) : (
        <FadeIn className="grid md:grid-cols-2 gap-4">
          {filtered.map((c) => {
            const balance = Number(c.price) - Number(c.advance);
            return (
              <Card key={c.id} className="p-5 group">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-white font-medium">{c.name}</p>
                    <p className="text-white/40 text-xs">{c.business}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={c.status === "Review" ? "warn" : c.status === "Delivered" ? "good" : "neutral"}>
                      {c.status}
                    </Badge>
                    <button onClick={() => removeClient(c.id)} className="text-white/0 group-hover:text-white/30 hover:!text-white/70">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-white/70 text-sm mt-3">{c.project}</p>
                <div className="grid grid-cols-3 gap-2 mt-4 text-xs">
                  <div>
                    <p className="text-white/40">Price</p>
                    <p className="text-white font-medium mt-0.5">₹{Number(c.price).toLocaleString("en-IN")}</p>
                  </div>
                  <div>
                    <p className="text-white/40">Advance</p>
                    <p className="text-white font-medium mt-0.5">₹{Number(c.advance).toLocaleString("en-IN")}</p>
                  </div>
                  <div>
                    <p className="text-white/40">Balance</p>
                    <p className="text-white font-medium mt-0.5">₹{balance.toLocaleString("en-IN")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/10">
                  {c.live_url && (
                    <a href={c.live_url} className="text-xs flex items-center gap-1 hover:underline" style={{ color: "var(--accent)" }}>
                      Live <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {c.github_url && (
                    <a href={c.github_url} className="text-xs flex items-center gap-1 hover:underline" style={{ color: "var(--accent)" }}>
                      Github <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {c.deadline && <span className="text-white/30 text-xs ml-auto">Due {c.deadline}</span>}
                </div>
              </Card>
            );
          })}
        </FadeIn>
      )}
    </div>
  );
}
