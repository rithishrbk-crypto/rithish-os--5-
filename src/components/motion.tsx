import { CSSProperties, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote } from "lucide-react";
import { quoteOfTheDay } from "../lib/quotes";

// ---------------------------------------------------------------------------
// AnimatedCounter — counts up from 0 to value whenever value changes
// ---------------------------------------------------------------------------
export function AnimatedCounter({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(0);

  useEffect(() => {
    fromRef.current = display;
    startRef.current = null;
    const duration = 700;

    let raf: number;
    const step = (ts: number) => {
      if (startRef.current === null) startRef.current = ts;
      const progress = Math.min(1, (ts - startRef.current) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(fromRef.current + (value - fromRef.current) * eased));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span>
      {prefix}
      {display.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Skeleton — shimmer placeholder for loading states
// ---------------------------------------------------------------------------
export function Skeleton({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-white/[0.05] ${className}`} style={style}>
      <style>{`
        @keyframes shimmer-sweep { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
      `}</style>
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)",
          animation: "shimmer-sweep 1.6s ease-in-out infinite",
        }}
      />
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center justify-between mb-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-4 w-4 rounded-full" />
      </div>
      <Skeleton className="h-7 w-24" />
    </div>
  );
}

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className="h-4 w-full" />
      ))}
    </div>
  );
}

// A single row placeholder — planner tasks, notes, payment lists, etc.
export function RowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <Skeleton className="w-4 h-4 rounded-full shrink-0" />
      <Skeleton className="h-4 flex-1" />
      <Skeleton className="h-4 w-12 rounded-full shrink-0" />
    </div>
  );
}

// A CRM-style record card — client/portfolio cards with a header + a couple of fields.
export function RecordCardSkeleton() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
      <Skeleton className="h-3 w-full mb-4" />
      <div className="grid grid-cols-3 gap-2">
        <Skeleton className="h-8" />
        <Skeleton className="h-8" />
        <Skeleton className="h-8" />
      </div>
    </div>
  );
}

// A chart-shaped placeholder — bars of varying height, for Analytics/Finance.
export function ChartSkeleton() {
  const heights = [40, 65, 30, 80, 55, 70, 45];
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <Skeleton className="h-4 w-32 mb-6" />
      <div className="flex items-end gap-3" style={{ height: 180 }}>
        {heights.map((h, i) => (
          <Skeleton key={i} className="flex-1" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

// A Kanban column placeholder — Lead CRM while loading.
export function KanbanColumnSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-3 w-20" />
      <div className="space-y-2">
        <RecordCardSkeleton />
        <RecordCardSkeleton />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// FadeIn — content reveal once loading finishes: fade + slight upward motion
// ---------------------------------------------------------------------------
export function FadeIn({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// PageTransition — fades/slides content in whenever `pageKey` changes
// ---------------------------------------------------------------------------
export function PageTransition({ pageKey, children }: { pageKey: string; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pageKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// ConfettiBurst — reusable celebration confetti
// ---------------------------------------------------------------------------
export function ConfettiBurst({ count = 40 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 2.2 + Math.random() * 1.2,
        color: ["#818cf8", "#a78bfa", "#f472b6", "#34d399", "#fbbf24"][i % 5],
      })),
    [count]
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

// ---------------------------------------------------------------------------
// CelebrationToast — floating card with confetti for milestone moments
// ---------------------------------------------------------------------------
export function CelebrationToast({
  title,
  body,
  onDismiss,
}: {
  title: string;
  body: string;
  onDismiss: () => void;
}) {
  return (
    <motion.div
      className="fixed bottom-6 right-6 z-50 w-80"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d12] shadow-[0_8px_40px_rgba(0,0,0,0.6)] p-5">
        <ConfettiBurst count={26} />
        <button onClick={onDismiss} className="absolute top-3 right-3 text-white/30 hover:text-white/60 text-xs">
          ✕
        </button>
        <p className="text-white font-medium text-sm">{title}</p>
        <p className="text-white/50 text-xs mt-1.5 pr-4">{body}</p>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// PremiumBackground — static layered gradient + ultra-light noise, app-wide.
// No animation, no movement — just depth so the app isn't flat black.
// ---------------------------------------------------------------------------
export function PremiumBackground() {
  return (
    <div className="fixed inset-0 -z-20 bg-[#050608]">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 900px 600px at 12% -8%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 60%)," +
            "radial-gradient(ellipse 700px 550px at 108% 8%, color-mix(in srgb, var(--accent-strong) 8%, transparent), transparent 60%)," +
            "radial-gradient(ellipse 800px 700px at 50% 115%, rgba(255,255,255,0.025), transparent 60%)",
        }}
      />
      <svg className="absolute inset-0 w-full h-full opacity-[0.025] mix-blend-overlay">
        <filter id="premium-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#premium-noise)" />
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// AmbientGlow — soft background glow that shifts hue across the day
// ---------------------------------------------------------------------------
export function AmbientGlow() {
  const hue = useMemo(() => {
    const hour = new Date().getHours();
    // gold in the morning -> indigo midday -> violet evening -> deep blue at night
    if (hour < 8) return 35;
    if (hour < 12) return 45;
    if (hour < 17) return 235;
    if (hour < 21) return 265;
    return 230;
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
      <div
        className="absolute -top-32 left-1/4 w-[420px] h-[420px] rounded-full blur-[100px] opacity-[0.10]"
        style={{ background: `hsl(${hue}, 80%, 65%)` }}
      />
      <div
        className="absolute top-0 right-0 w-[320px] h-[320px] rounded-full blur-[100px] opacity-[0.07]"
        style={{ background: `hsl(${hue + 30}, 80%, 60%)` }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// QuoteCard — deterministic quote-of-the-day, types itself in on load
// ---------------------------------------------------------------------------
export function QuoteCard() {
  const quote = useMemo(() => quoteOfTheDay(), []);
  const [shown, setShown] = useState("");

  useEffect(() => {
    let i = 0;
    const full = quote.text;
    const id = setInterval(() => {
      i += 2;
      setShown(full.slice(0, i));
      if (i >= full.length) clearInterval(id);
    }, 12);
    return () => clearInterval(id);
  }, [quote.text]);

  return (
    <div
      className="rounded-2xl border border-white/10 backdrop-blur-xl p-5 flex gap-3"
      style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--accent) 10%, transparent), transparent)" }}
    >
      <Quote className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
      <div>
        <p className="text-white/80 text-sm leading-relaxed min-h-[1.5em]">{shown}</p>
        <p className="text-white/30 text-xs mt-2">— {quote.author}</p>
      </div>
    </div>
  );
}
