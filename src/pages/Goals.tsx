import { useMemo, useState } from "react";
import { Card, ProgressBar, TextInput } from "../components/ui";
import { CardSkeleton, FadeIn } from "../components/motion";
import { useGoals } from "../hooks/useGoals";

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 2.2 + Math.random() * 1.2,
        color: ["#818cf8", "#a78bfa", "#f472b6", "#34d399", "#fbbf24"][i % 5],
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(-10%) rotate(0deg); opacity: 1; }
          100% { transform: translateY(320px) rotate(400deg); opacity: 0; }
        }
      `}</style>
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: `${p.left}%`,
            top: 0,
            width: 6,
            height: 10,
            background: p.color,
            borderRadius: 2,
            animation: `confetti-fall ${p.duration}s ease-in ${p.delay}s forwards`,
          }}
        />
      ))}
    </div>
  );
}

export function GoalsPage() {
  const { currentGoal, history, updateCurrentGoal, startNextMonth } = useGoals();
  const [nextTarget, setNextTarget] = useState("10000");

  if (!currentGoal) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-white tracking-tight">Goals</h1>
        <CardSkeleton lines={4} />
      </div>
    );
  }

  const pct = Math.round((currentGoal.achieved / currentGoal.target) * 100);
  const isComplete = pct >= 100;

  return (
    <FadeIn className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white tracking-tight">Goals</h1>
        <p className="text-white/50 text-sm mt-1">Monthly targets and history</p>
      </div>

      <Card className="p-6 relative overflow-hidden">
        {isComplete && <Confetti />}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs uppercase tracking-wide text-white/40">Current month</span>
          <span className="text-xs text-white/40">
            ₹{currentGoal.achieved.toLocaleString("en-IN")} / ₹{currentGoal.target.toLocaleString("en-IN")}
          </span>
        </div>
        <ProgressBar pct={pct} />
        <div className="flex items-center justify-between mt-4">
          <span className="text-white text-lg font-medium">{pct}% complete</span>
          {!isComplete && (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={currentGoal.target}
                onChange={(e) => updateCurrentGoal({ target: Number(e.target.value) })}
                className="w-28 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white outline-none focus:border-white/30"
              />
              <span className="text-white/40 text-xs">target</span>
            </div>
          )}
        </div>
        <div className="mt-4">
          <label className="text-xs text-white/40 block mb-1.5">Update achieved amount</label>
          <input
            type="number"
            value={currentGoal.achieved}
            onChange={(e) => updateCurrentGoal({ achieved: Number(e.target.value) })}
            className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white outline-none focus:border-white/30"
          />
        </div>

        {isComplete && (
          <div className="mt-6 pt-6 border-t border-white/10 relative">
            <p className="text-white font-medium">Congratulations Rithish 🎉</p>
            <p className="text-white/50 text-sm mt-1">You completed your monthly goal. Set the next one to keep going.</p>
            <div className="flex items-center gap-2 mt-3">
              <TextInput
                type="number"
                value={nextTarget}
                onChange={(e) => setNextTarget(e.target.value)}
                className="w-32"
              />
              <button
                onClick={() => startNextMonth(Number(nextTarget) || 10000)}
                className="rounded-xl bg-white text-[#050608] text-sm font-medium px-4 py-2 hover:bg-white/90"
              >
                Start next month
              </button>
            </div>
          </div>
        )}
      </Card>

      {history.length > 0 && (
        <Card className="p-5">
          <h3 className="text-sm font-medium text-white mb-4">Goal history</h3>
          <div className="space-y-3">
            {history.map((g) => (
              <div key={g.id} className="flex items-center justify-between text-sm">
                <span className="text-white/60">
                  {new Date(g.month).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                </span>
                <span className={g.achieved >= g.target ? "text-emerald-300" : "text-amber-300"}>
                  ₹{g.achieved.toLocaleString("en-IN")} / ₹{g.target.toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </FadeIn>
  );
}
