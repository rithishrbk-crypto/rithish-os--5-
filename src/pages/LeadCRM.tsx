import { FormEvent, useMemo, useState } from "react";
import { DndContext, DragEndEvent, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { Plus, X, FolderKanban, Search, ArrowRight } from "lucide-react";
import { Card, Badge, TextInput, EmptyState } from "../components/ui";
import { KanbanColumnSkeleton, FadeIn } from "../components/motion";
import { useLeads, LEAD_STAGES, Lead } from "../hooks/useLeads";
import { useClients } from "../hooks/useClients";
import type { LeadStage } from "../lib/database.types";

function LeadCard({ lead, onRemove }: { lead: Lead; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: lead.id });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 20 }
    : undefined;

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} className={isDragging ? "opacity-50" : ""}>
      <Card className="p-4 group cursor-grab active:cursor-grabbing">
        <div className="flex items-start justify-between">
          <p className="text-white text-sm font-medium">{lead.business}</p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="text-white/0 group-hover:text-white/30 hover:!text-white/70"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="text-white/40 text-xs mt-0.5">{[lead.owner, lead.city].filter(Boolean).join(" · ") || "\u00A0"}</p>
        <div className="flex items-center justify-between mt-3">
          <Badge>₹{Number(lead.value).toLocaleString("en-IN")}</Badge>
          {lead.follow_up_date && <span className="text-white/30 text-[11px]">Follow up {lead.follow_up_date}</span>}
        </div>
      </Card>
    </div>
  );
}

function StageColumn({ stage, leads, onRemove }: { stage: LeadStage; leads: Lead[]; onRemove: (id: string) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs uppercase tracking-wide text-white/40">{stage}</span>
        <span className="text-xs text-white/30">{leads.length}</span>
      </div>
      <div
        ref={setNodeRef}
        className={`space-y-2 min-h-[80px] rounded-2xl transition-colors ${isOver ? "bg-indigo-400/[0.06] ring-1 ring-indigo-400/20" : ""}`}
      >
        {leads.map((l) => (
          <LeadCard key={l.id} lead={l} onRemove={() => onRemove(l.id)} />
        ))}
      </div>
    </div>
  );
}

export function LeadCRMPage() {
  const { leads, loading, addLead, moveStage, removeLead } = useLeads();
  const { addClient } = useClients();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ business: "", owner: "", city: "", industry: "", value: "" });
  const [query, setQuery] = useState("");
  const [convertPrompt, setConvertPrompt] = useState<Lead | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const filtered = useMemo(() => {
    if (!query.trim()) return leads;
    const q = query.toLowerCase();
    return leads.filter(
      (l) =>
        l.business.toLowerCase().includes(q) ||
        (l.owner ?? "").toLowerCase().includes(q) ||
        (l.city ?? "").toLowerCase().includes(q) ||
        (l.industry ?? "").toLowerCase().includes(q)
    );
  }, [leads, query]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.business.trim()) return;
    await addLead({
      business: form.business.trim(),
      owner: form.owner.trim() || null,
      city: form.city.trim() || null,
      industry: form.industry.trim() || null,
      value: Number(form.value) || 0,
    });
    setForm({ business: "", owner: "", city: "", industry: "", value: "" });
    setShowForm(false);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const newStage = over.id as LeadStage;
    const lead = leads.find((l) => l.id === active.id);
    if (!lead || lead.stage === newStage) return;
    moveStage(lead.id, newStage);
    if (newStage === "Client") setConvertPrompt(lead);
  };

  const convertToClient = async () => {
    if (!convertPrompt) return;
    await addClient({
      name: convertPrompt.owner || convertPrompt.business,
      business: convertPrompt.business,
      price: Number(convertPrompt.value) || 0,
      advance: 0,
      status: "In Progress",
    });
    setConvertPrompt(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold text-white tracking-tight">Lead CRM</h1>
          <p className="text-white/50 text-sm mt-1">{leads.length} leads in pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
            <TextInput
              placeholder="Search leads..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8 w-52"
            />
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 rounded-xl bg-white text-[#050608] text-sm font-medium px-4 py-2 hover:bg-white/90"
          >
            <Plus className="w-4 h-4" /> New lead
          </button>
        </div>
      </div>

      {showForm && (
        <Card className="p-5">
          <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
            <TextInput placeholder="Business name" value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} required />
            <TextInput placeholder="Owner name" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
            <TextInput placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <TextInput placeholder="Industry" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
            <TextInput placeholder="Expected value (₹)" type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            <div className="flex items-center gap-2">
              <button type="submit" className="rounded-xl bg-white text-[#050608] text-sm font-medium px-4 py-2.5 hover:bg-white/90">
                Add lead
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="text-white/40 hover:text-white/70 text-sm px-2">
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      {convertPrompt && (
        <Card className="p-4 flex items-center justify-between" style={{ borderColor: "color-mix(in srgb, var(--accent) 25%, transparent)", background: "color-mix(in srgb, var(--accent) 6%, transparent)" }}>
          <p className="text-sm text-white/80">
            <strong>{convertPrompt.business}</strong> moved to Client — create a Client CRM record for them?
          </p>
          <div className="flex items-center gap-2">
            <button onClick={convertToClient} className="flex items-center gap-1 text-xs hover:underline" style={{ color: "var(--accent)" }}>
              Create client <ArrowRight className="w-3 h-3" />
            </button>
            <button onClick={() => setConvertPrompt(null)} className="text-white/30 hover:text-white/60 text-xs">
              Skip
            </button>
          </div>
        </Card>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <KanbanColumnSkeleton />
          <KanbanColumnSkeleton />
          <KanbanColumnSkeleton />
          <KanbanColumnSkeleton />
        </div>
      ) : leads.length === 0 && !showForm ? (
        <EmptyState icon={FolderKanban} title="No leads yet" body="Add your first lead to start tracking your pipeline." />
      ) : (
        <FadeIn>
          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {LEAD_STAGES.map((stage) => (
                <StageColumn key={stage} stage={stage} leads={filtered.filter((l) => l.stage === stage)} onRemove={removeLead} />
              ))}
            </div>
          </DndContext>
        </FadeIn>
      )}
    </div>
  );
}
