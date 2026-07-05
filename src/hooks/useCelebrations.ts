import { useEffect, useState } from "react";

const MILESTONES = [7, 30, 100, 365];

function seen(key: string) {
  return localStorage.getItem(`rithish-os:${key}`) === "1";
}
function markSeen(key: string) {
  localStorage.setItem(`rithish-os:${key}`, "1");
}

export interface Celebration {
  title: string;
  body: string;
}

export function useCelebrations({ clientCount, streak }: { clientCount: number; streak: number }) {
  const [celebration, setCelebration] = useState<Celebration | null>(null);

  useEffect(() => {
    if (clientCount >= 1 && !seen("first-client")) {
      markSeen("first-client");
      setCelebration({ title: "First client won 🎉", body: "That's the hardest one. It only gets easier from here." });
      return;
    }
  }, [clientCount]);

  useEffect(() => {
    for (const m of MILESTONES) {
      const key = `streak-${m}`;
      if (streak >= m && !seen(key)) {
        markSeen(key);
        setCelebration({ title: `${m}-day streak 🔥`, body: "Consistency is the whole game. Keep it going." });
        return;
      }
    }
  }, [streak]);

  return { celebration, dismiss: () => setCelebration(null) };
}
