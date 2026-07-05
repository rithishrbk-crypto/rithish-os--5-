import { useState } from "react";
import { Plus, StickyNote, X } from "lucide-react";
import { Card, TextInput, EmptyState } from "../components/ui";
import { RowSkeleton, FadeIn } from "../components/motion";
import { useNotes } from "../hooks/useNotes";

export function QuickNotesPage() {
  const { notes, loading, addNote, removeNote } = useNotes();
  const [draft, setDraft] = useState("");

  const submit = () => {
    if (!draft.trim()) return;
    addNote(draft);
    setDraft("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight">Quick Notes</h1>
        <p className="text-white/50 text-sm mt-1">Capture ideas before you lose them</p>
      </div>
      <Card className="p-5">
        <div className="flex gap-2 mb-4">
          <TextInput
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Jot something down"
            className="flex-1"
          />
          <button onClick={submit} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white text-[#050608] hover:bg-white/90 shrink-0">
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {loading ? (
          <div className="space-y-1">
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </div>
        ) : notes.length === 0 ? (
          <EmptyState icon={StickyNote} title="No notes yet" body="Ideas, client requests, random thoughts — drop them here instantly." />
        ) : (
          <FadeIn className="space-y-2">
            {notes.map((n) => (
              <div key={n.id} className="flex items-start gap-3 px-3 py-2.5 rounded-xl bg-white/[0.02]">
                <StickyNote className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-white/80 text-sm">{n.text}</p>
                  <p className="text-white/30 text-xs mt-1">{new Date(n.created_at).toLocaleDateString()}</p>
                </div>
                <button onClick={() => removeNote(n.id)} className="text-white/30 hover:text-white/60">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </FadeIn>
        )}
      </Card>
    </div>
  );
}
