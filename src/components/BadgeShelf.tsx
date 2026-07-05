import { Award, Lock } from "lucide-react";
import { Card } from "./ui";
import type { Badge } from "../hooks/useBadges";

export function BadgeShelf({ badges, unlockedCount }: { badges: Badge[]; unlockedCount: number }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-white">Badges</h3>
        <span className="text-white/30 text-xs">
          {unlockedCount} / {badges.length}
        </span>
      </div>
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
        {badges.map((b) => (
          <div key={b.id} className="flex flex-col items-center text-center gap-1.5" title={b.description}>
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center border"
              style={
                b.unlocked
                  ? {
                      background: "color-mix(in srgb, var(--accent) 18%, transparent)",
                      borderColor: "color-mix(in srgb, var(--accent) 45%, transparent)",
                      boxShadow: "0 0 12px -4px var(--accent)",
                    }
                  : { background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)" }
              }
            >
              {b.unlocked ? (
                <Award className="w-4.5 h-4.5" style={{ color: "var(--accent)" }} />
              ) : (
                <Lock className="w-3.5 h-3.5 text-white/20" />
              )}
            </div>
            <span className={`text-[10px] leading-tight ${b.unlocked ? "text-white/60" : "text-white/25"}`}>{b.title}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
