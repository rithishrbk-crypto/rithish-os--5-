import { useEffect } from "react";
import { useProfile } from "./useProfile";

// Very small hex lightness shifter — no color library needed for a two-shade accent.
function shift(hex: string, amount: number) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  r = Math.min(255, Math.max(0, r + amount));
  g = Math.min(255, Math.max(0, g + amount));
  b = Math.min(255, Math.max(0, b + amount));
  return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
}

export const ACCENT_PRESETS: { name: string; hex: string }[] = [
  { name: "Indigo", hex: "#818cf8" },
  { name: "Violet", hex: "#a78bfa" },
  { name: "Emerald", hex: "#34d399" },
  { name: "Rose", hex: "#fb7185" },
  { name: "Amber", hex: "#fbbf24" },
  { name: "Sky", hex: "#38bdf8" },
];

export function useAccentColor() {
  const { profile, updateProfile } = useProfile();
  const accent = profile?.accent_color || "#818cf8";

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accent);
    document.documentElement.style.setProperty("--accent-strong", shift(accent, -35));
    document.documentElement.style.setProperty("--accent-soft", shift(accent, 40));
  }, [accent]);

  const setAccent = (hex: string) => updateProfile({ accent_color: hex });

  return { accent, setAccent };
}
