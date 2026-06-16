"use client";
import Link from "next/link";
import { useState, useMemo } from "react";
import { PageHeader, KpiCard, Card, Badge, StatusBadge, Thumb } from "@/components/ui";
import { IconAlert, IconCheck, IconBell, IconBox, IconExternal, IconArrowRight } from "@/components/Icons";
import { ALERTS, getProduct, type AlertType } from "@/lib/mock/data";
import { relTime } from "@/lib/format";

const SEVERITIES = ["todas", "crítica", "media", "baja", "resuelta"] as const;
const TYPES: ("todos" | AlertType)[] = ["todos", "publicación", "stock", "precio", "margen", "sincronización"];

const SEV_STRIPE: Record<string, string> = {
  "crítica": "bg-rose-500", "media": "bg-amber-500", "baja": "bg-cyan-500", "resuelta": "bg-emerald-500",
};

export default function AlertasPage() {
  const [alerts, setAlerts] = useState(ALERTS);
  const [sev, setSev] = useState<(typeof SEVERITIES)[number]>("todas");
  const [type, setType] = useState<(typeof TYPES)[number]>("todos");

  const counts = useMemo(() => ({
    criticas: alerts.filter((a) => a.severity === "crítica" && !a.resolved).length,
    medias: alerts.filter((a) => a.severity === "media" && !a.resolved).length,
    bajas: alerts.filter((a) => a.severity === "baja" && !a.resolved).length,
    resueltas: alerts.filter((a) => a.resolved).length,
  }), [alerts]);

  const filtered = alerts.filter((a) => {
    if (sev !== "todas" && a.severity !== sev) return false;
    if (type !== "todos" && a.type !== type) return false;
    return true;
  });

  function resolve(id: string) {
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, resolved: true, severity: "resuelta" } : a));
  }

  return (
    <div>
      <PageHeader
        title="Centro de alertas"
        subtitle="Incidencias detectadas en catálogo, publicaciones, precios y sincronización"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Alertas" }]}
        actions={<Link href="/logs" className="btn-secondary"><IconBell className="h-4 w-4" /> Ver logs del sistema</Link>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Críticas" value={counts.criticas} icon={<IconAlert className="h-5 w-5" />} accent="red" hint="requieren acción inmediata" />
        <KpiCard label="Medias" value={counts.medias} icon={<IconAlert className="h-5 w-5" />} accent="amber" />
        <KpiCard label="Bajas" value={counts.bajas} icon={<IconAlert className="h-5 w-5" />} accent="cyan" />
        <KpiCard label="Resueltas" value={counts.resueltas} icon={<IconCheck className="h-5 w-5" />} accent="green" />
      </div>

      {/* Filters */}
      <div className="mb-2 flex flex-wrap items-center gap-2">
        {SEVERITIES.map((s) => (
          <button key={s} onClick={() => setSev(s)} className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition ${sev === s ? "bg-brand-600 text-white shadow-sm" : "bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"}`}>
            {s === "todas" ? "Todas las severidades" : s}
          </button>
        ))}
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {TYPES.map((t) => (
          <button key={t} onClick={() => setType(t)} className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${type === t ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
            {t === "todos" ? "Todos los tipos" : t}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((a) => {
          const product = a.productId ? getProduct(a.productId) : undefined;
          return (
            <div key={a.id} className={`card relative overflow-hidden ${a.resolved ? "opacity-70" : ""}`}>
              <span className={`absolute inset-y-0 left-0 w-1.5 ${SEV_STRIPE[a.severity]}`} />
              <div className="flex flex-wrap items-start gap-4 p-5 pl-6">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white ${a.resolved ? "bg-emerald-500" : a.severity === "crítica" ? "bg-rose-500" : a.severity === "media" ? "bg-amber-500" : "bg-cyan-500"}`}>
                  {a.resolved ? <IconCheck className="h-5 w-5" /> : <IconAlert className="h-5 w-5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={a.severity} />
                    <Badge tone="slate">{a.type}</Badge>
                    <span className="text-xs text-slate-400">{relTime(a.createdAt)}</span>
                  </div>
                  <h3 className={`mt-2 font-semibold ${a.resolved ? "text-slate-500 line-through decoration-slate-300" : "text-navy-900"}`}>{a.title}</h3>
                  <p className="mt-0.5 text-sm text-slate-500">{a.detail}</p>
                  {product && (
                    <Link href={`/productos/${product.id}`} className="mt-2 inline-flex items-center gap-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:bg-slate-100">
                      <Thumb color={product.color} label={product.name} size="sm" />
                      <span className="max-w-[200px] truncate font-medium">{product.name}</span>
                      <IconExternal className="h-3.5 w-3.5 text-slate-400" />
                    </Link>
                  )}
                </div>
                <div className="flex shrink-0 flex-col gap-2">
                  <Link href={`/alertas/${a.id}`} className="btn-secondary"><IconArrowRight className="h-4 w-4" /> Revisar</Link>
                  {a.resolved ? (
                    <span className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-emerald-600"><IconCheck className="h-4 w-4" /> Resuelta</span>
                  ) : (
                    <button onClick={() => resolve(a.id)} className="btn-primary"><IconCheck className="h-4 w-4" /> Marcar resuelta</button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <Card><div className="p-10 text-center text-sm text-slate-400">No hay alertas que coincidan con los filtros seleccionados.</div></Card>
        )}
      </div>
    </div>
  );
}
