import { ElementType, ReactNode, InputHTMLAttributes, CSSProperties } from "react";

export function Card({
  children,
  className = "",
  style,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
}) {
  return (
    <div
      className={`neon-edge rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-xl transition-all duration-200 hover:bg-white/[0.045] ${onClick ? "cursor-pointer" : ""} ${className}`}
      style={style}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === "Enter" || e.key === " ") && onClick() : undefined}
    >
      {children}
    </div>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  onClick,
}: {
  icon: ElementType;
  label: string;
  value: ReactNode;
  sub?: string;
  onClick?: () => void;
}) {
  const content = (
    <>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs uppercase tracking-wide text-white/40">{label}</span>
        <Icon className="w-4 h-4 text-[var(--accent)]" />
      </div>
      <p className="text-2xl font-semibold text-white tracking-tight">{value}</p>
      {sub && <p className="text-white/40 text-xs mt-1">{sub}</p>}
    </>
  );

  if (onClick) {
    return (
      <Card className="p-5 hover:-translate-y-0.5">
        <button onClick={onClick} className="w-full text-left cursor-pointer">
          {content}
        </button>
      </Card>
    );
  }

  return <Card className="p-5 hover:-translate-y-0.5">{content}</Card>;
}

export function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: "linear-gradient(to right, var(--accent), var(--accent-strong))" }}
      />
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "warn" | "good";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-white/[0.06] text-white/60 border-white/10",
    warn: "bg-amber-400/10 text-amber-300 border-amber-400/20",
    good: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
  };
  return <span className={`text-[11px] px-2 py-0.5 rounded-full border ${tones[tone]}`}>{children}</span>;
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", style, ...rest } = props;
  return (
    <input
      {...rest}
      style={{ ...style }}
      onFocus={(e) => {
        e.currentTarget.style.borderColor = "var(--accent)";
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        e.currentTarget.style.borderColor = "";
        props.onBlur?.(e);
      }}
      className={`bg-white/[0.04] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition-colors ${className}`}
    />
  );
}

export function EmptyState({ icon: Icon, title, body }: { icon: ElementType; title: string; body: string }) {
  return (
    <Card className="p-10 flex flex-col items-center text-center">
      <Icon className="w-8 h-8 text-white/20 mb-3" />
      <p className="text-white/70 text-sm font-medium">{title}</p>
      <p className="text-white/30 text-xs mt-1 max-w-xs">{body}</p>
    </Card>
  );
}
