import React from "react";
import Link from "next/link";

// ---------------- Badge ----------------
type Tone = "green" | "amber" | "red" | "blue" | "violet" | "slate" | "cyan";
const toneMap: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  red: "bg-rose-50 text-rose-700 ring-rose-200",
  blue: "bg-blue-50 text-blue-700 ring-blue-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
  cyan: "bg-cyan-50 text-cyan-700 ring-cyan-200",
};

export function Badge({ tone = "slate", children, dot }: { tone?: Tone; children: React.ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${toneMap[tone]}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${tone === "green" ? "bg-emerald-500" : tone === "amber" ? "bg-amber-500" : tone === "red" ? "bg-rose-500" : tone === "blue" ? "bg-blue-500" : tone === "violet" ? "bg-violet-500" : tone === "cyan" ? "bg-cyan-500" : "bg-slate-400"}`} />}
      {children}
    </span>
  );
}

const STATUS_TONE: Record<string, Tone> = {
  publicado: "green", activa: "green", exitoso: "green", entregado: "green", activo: "green", ok: "green", resuelta: "green", success: "green", confirmado: "blue",
  importado: "blue", borrador: "slate", pendiente: "amber", pausada: "amber", pausado: "amber", advertencia: "amber", diferencia: "amber", media: "amber", warning: "amber", inactivo: "slate", baja: "cyan", info: "blue",
  error: "red", crítica: "red", cancelado: "red", alta: "red",
};

export function StatusBadge({ value, dot = true }: { value: string; dot?: boolean }) {
  const tone = STATUS_TONE[value.toLowerCase()] ?? "slate";
  return <Badge tone={tone} dot={dot}>{value.charAt(0).toUpperCase() + value.slice(1)}</Badge>;
}

// ---------------- Page header ----------------
export function PageHeader({ title, subtitle, actions, breadcrumb }: { title: string; subtitle?: string; actions?: React.ReactNode; breadcrumb?: { label: string; href?: string }[] }) {
  return (
    <div className="mb-6">
      {breadcrumb && (
        <nav className="mb-2 flex items-center gap-1.5 text-sm text-slate-400">
          {breadcrumb.map((b, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {b.href ? <Link href={b.href} className="hover:text-brand-600">{b.label}</Link> : <span className="text-slate-600">{b.label}</span>}
              {i < breadcrumb.length - 1 && <span>/</span>}
            </span>
          ))}
        </nav>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

// ---------------- KPI Card ----------------
export function KpiCard({ label, value, icon, delta, deltaTone = "green", hint, accent = "brand" }: {
  label: string; value: string | number; icon?: React.ReactNode; delta?: string; deltaTone?: "green" | "red" | "slate"; hint?: string; accent?: "brand" | "green" | "amber" | "red" | "violet" | "cyan";
}) {
  const accents: Record<string, string> = {
    brand: "from-brand-500 to-violet-500", green: "from-emerald-500 to-teal-500", amber: "from-amber-500 to-orange-500", red: "from-rose-500 to-pink-500", violet: "from-violet-500 to-fuchsia-500", cyan: "from-cyan-500 to-blue-500",
  };
  return (
    <div className="card p-5 transition hover:shadow-card-hover group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-navy-900">{value}</p>
        </div>
        {icon && (
          <div className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${accents[accent]} text-white shadow-sm`}>{icon}</div>
        )}
      </div>
      <div className="mt-3 flex items-center gap-2">
        {delta && (
          <span className={`text-xs font-semibold ${deltaTone === "green" ? "text-emerald-600" : deltaTone === "red" ? "text-rose-600" : "text-slate-500"}`}>{delta}</span>
        )}
        {hint && <span className="text-xs text-slate-400">{hint}</span>}
      </div>
    </div>
  );
}

// ---------------- Card wrapper ----------------
export function Card({ children, className = "", title, subtitle, action }: { children: React.ReactNode; className?: string; title?: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className={`card ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            {title && <h3 className="font-semibold text-navy-900">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

// ---------------- Product thumbnail (mock) ----------------
export function Thumb({ color, label, size = "md" }: { color: string; label: string; size?: "sm" | "md" | "lg" }) {
  const s = size === "sm" ? "h-9 w-9 text-[10px]" : size === "lg" ? "h-20 w-20 text-lg" : "h-11 w-11 text-xs";
  const initials = label.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <div className={`grid ${s} shrink-0 place-items-center rounded-lg bg-gradient-to-br ${color} font-bold text-white shadow-sm`}>{initials}</div>
  );
}

// ---------------- Empty hint / mock notice ----------------
export function MockNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700 ring-1 ring-inset ring-brand-100">
      <span className="font-semibold">Demo</span>
      <span className="text-brand-600/80">{children}</span>
    </div>
  );
}

// ---------------- Country flag chip ----------------
export function CountryChips({ codes }: { codes: string[] }) {
  const map: Record<string, string> = { AR: "🇦🇷", BR: "🇧🇷", CO: "🇨🇴", MX: "🇲🇽", CL: "🇨🇱" };
  return (
    <div className="flex -space-x-1">
      {codes.map((c) => (
        <span key={c} title={c} className="grid h-6 w-6 place-items-center rounded-full bg-white text-sm ring-1 ring-slate-200">{map[c]}</span>
      ))}
    </div>
  );
}
