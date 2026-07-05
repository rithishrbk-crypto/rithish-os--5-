import { FormEvent, useState } from "react";
import { Plus, ExternalLink, Briefcase, X } from "lucide-react";
import { Card, Badge, TextInput, EmptyState } from "../components/ui";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { RecordCardSkeleton, FadeIn } from "../components/motion";
import { usePortfolio, PortfolioRow } from "../hooks/usePortfolio";

export function PortfolioPage() {
  const { items, loading, addItem, removeItem } = usePortfolio();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", category: "", tech: "", liveUrl: "", githubUrl: "" });
  const [pendingDelete, setPendingDelete] = useState<PortfolioRow | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await addItem({
      name: form.name.trim(),
      category: form.category.trim() || null,
      tech: form.tech.trim() || null,
      live_url: form.liveUrl.trim() || null,
      github_url: form.githubUrl.trim() || null,
    });
    setForm({ name: "", category: "", tech: "", liveUrl: "", githubUrl: "" });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Portfolio</h1>
          <p className="text-white/50 text-sm mt-1">{items.length} projects</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 rounded-xl bg-white text-[#050608] text-sm font-medium px-4 py-2 hover:bg-white/90"
        >
          <Plus className="w-4 h-4" /> New project
        </button>
      </div>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
            <TextInput placeholder="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <TextInput placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <TextInput placeholder="Tech stack" value={form.tech} onChange={(e) => setForm({ ...form, tech: e.target.value })} />
            <TextInput placeholder="Live demo URL" value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} />
            <TextInput placeholder="Github URL" value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
            <div className="flex items-center gap-2 sm:col-span-2">
              <button type="submit" className="rounded-xl bg-white text-[#050608] text-sm font-medium px-4 py-2.5 hover:bg-white/90">
                Add project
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
      ) : items.length === 0 && !showForm ? (
        <EmptyState icon={Briefcase} title="No projects yet" body="Add a shipped project to show clients what you can build." />
      ) : (
        <FadeIn className="grid md:grid-cols-2 gap-4">
          {items.map((p) => (
            <Card key={p.id} className="p-5 group">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white font-medium">{p.name}</p>
                  <p className="text-white/40 text-xs">{p.category}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={p.status === "Live" ? "good" : "neutral"}>{p.status}</Badge>
                  <button onClick={() => setPendingDelete(p)} className="text-white/0 group-hover:text-white/30 hover:!text-white/70">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-white/50 text-xs mt-3">{p.tech}</p>
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/10">
                {p.live_url && (
                  <a href={p.live_url} className="text-xs flex items-center gap-1 hover:underline" style={{ color: "var(--accent)" }}>
                    Live demo <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {p.github_url && (
                  <a href={p.github_url} className="text-xs flex items-center gap-1 hover:underline" style={{ color: "var(--accent)" }}>
                    Github <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </FadeIn>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Delete "${pendingDelete?.name}"?`}
        body="This removes the project from your portfolio permanently. This can't be undone."
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) removeItem(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
