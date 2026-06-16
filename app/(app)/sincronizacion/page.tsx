"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { PageHeader, Card, KpiCard, Badge, StatusBadge, MockNotice } from "@/components/ui";
import { Sparkline } from "@/components/Charts";
import { IconSync, IconBox, IconAlert, IconCheck, IconTrendUp, IconPlay, IconPause, IconClock, IconHistory, IconList, IconArrowRight, IconSettings } from "@/components/Icons";
import { SYNCS, KPIS, PRODUCTS } from "@/lib/mock/data";
import { dateTimeFmt, relTime } from "@/lib/format";

const SYNC_TARGETS = [
  { key: "precios", label: "Precios", hint: "Recalcula precios ML según markup" },
  { key: "stock", label: "Stock", hint: "Sincroniza disponibilidad desde Amazon" },
  { key: "disponibilidad", label: "Disponibilidad", hint: "Pausa publicaciones sin stock" },
  { key: "titulos", label: "Títulos y atributos", hint: "Actualiza fichas técnicas" },
];

export default function SyncPanelPage() {
  const [active, setActive] = useState(true);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [targets, setTargets] = useState<Record<string, boolean>>({ precios: true, stock: true, disponibilidad: true, titulos: false });
  const [freq, setFreq] = useState("diaria");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const runManual = () => {
    if (running) return;
    setRunning(true);
    setProgress(0);
    timer.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          if (timer.current) clearInterval(timer.current);
          setRunning(false);
          setToast("Sincronización manual completada · 412 productos actualizados");
          setTimeout(() => setToast(null), 4000);
          return 100;
        }
        return Math.min(100, p + Math.random() * 14 + 6);
      });
    }, 320);
  };

  const last = SYNCS[0];
  const successRate = Math.round((SYNCS.filter((s) => s.status === "exitoso").length / SYNCS.length) * 100);
  const totalDiffs = SYNCS.slice(0, 6).reduce((a, s) => a + s.diffs, 0);
  const totalErrors = SYNCS.slice(0, 6).reduce((a, s) => a + s.errors, 0);
  const trend = SYNCS.slice(0, 12).reverse().map((s) => s.updated);

  return (
    <div>
      <PageHeader
        title="Panel de sincronización"
        subtitle="Mantené Amazon y Mercado Libre alineados de forma automática"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Sincronización" }]}
        actions={
          <>
            <MockNotice>Motor de sync simulado</MockNotice>
            <Link href="/sincronizacion/historial" className="btn-secondary"><IconHistory className="h-4 w-4" /> Historial</Link>
            <Link href="/sincronizacion/logs" className="btn-secondary"><IconList className="h-4 w-4" /> Logs</Link>
          </>
        }
      />

      {toast && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <IconCheck className="h-4 w-4" /> {toast}
        </div>
      )}

      {/* Big status card */}
      <div className={`mb-6 overflow-hidden rounded-2xl border shadow-card transition ${active ? "border-emerald-200 bg-gradient-to-br from-white to-emerald-50/40" : "border-amber-200 bg-gradient-to-br from-white to-amber-50/40"}`}>
        <div className="flex flex-wrap items-center justify-between gap-6 p-6">
          <div className="flex items-start gap-4">
            <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-sm ${active ? "bg-gradient-to-br from-emerald-500 to-teal-500" : "bg-gradient-to-br from-amber-500 to-orange-500"}`}>
              <IconSync className={`h-7 w-7 ${running ? "animate-spin" : ""}`} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-navy-900">Sincronización automática</h2>
                <StatusBadge value={active ? "activa" : "pausada"} />
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {running ? "Ejecutando sincronización en curso…" : active ? "El sistema sincroniza tu catálogo de forma programada." : "La sincronización está en pausa. No se realizarán cambios automáticos."}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <span className="inline-flex items-center gap-1.5 text-slate-600"><IconClock className="h-4 w-4 text-slate-400" /> Próximo sync: <strong className="text-navy-900">Hoy 15:00</strong></span>
                <span className="inline-flex items-center gap-1.5 text-slate-600"><IconSync className="h-4 w-4 text-slate-400" /> Frecuencia: <strong className="text-navy-900">Diaria · 03:00 y 15:00</strong></span>
                <span className="inline-flex items-center gap-1.5 text-slate-600"><IconHistory className="h-4 w-4 text-slate-400" /> Último sync: <strong className="text-navy-900">{relTime(last.startedAt)}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-3">
            <label className="flex cursor-pointer select-none items-center gap-2">
              <span className="text-sm font-medium text-slate-500">{active ? "Activa" : "Pausada"}</span>
              <button
                type="button"
                onClick={() => setActive((v) => !v)}
                className={`relative h-7 w-12 rounded-full transition ${active ? "bg-emerald-500" : "bg-slate-300"}`}
              >
                <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${active ? "left-6" : "left-1"}`} />
              </button>
            </label>
            <div className="flex gap-2">
              <button onClick={runManual} disabled={running} className="btn-primary disabled:opacity-60">
                <IconSync className={`h-4 w-4 ${running ? "animate-spin" : ""}`} /> {running ? "Sincronizando…" : "Ejecutar sync manual"}
              </button>
              <button onClick={() => setActive((v) => !v)} className="btn-secondary">
                {active ? <><IconPause className="h-4 w-4" /> Pausar</> : <><IconPlay className="h-4 w-4" /> Reanudar</>}
              </button>
            </div>
          </div>
        </div>

        {running && (
          <div className="border-t border-emerald-100 bg-white/70 px-6 py-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Conectando con Amazon y publicando cambios en Mercado Libre…</span>
              <span className="font-mono text-navy-900">{Math.round(progress)}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Productos sincronizados" value={last.updated} icon={<IconBox className="h-5 w-5" />} accent="brand" hint="en el último sync" />
        <KpiCard label="Con diferencias" value={totalDiffs} icon={<IconTrendUp className="h-5 w-5" />} accent="amber" hint="últimas 6 corridas" />
        <KpiCard label="Errores detectados" value={totalErrors} icon={<IconAlert className="h-5 w-5" />} accent="red" hint="requieren revisión" />
        <KpiCard label="Tasa de éxito" value={`${successRate}%`} icon={<IconCheck className="h-5 w-5" />} accent="green" delta="+2.1%" deltaTone="green" hint="vs semana anterior" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Config */}
        <Card title="Configuración de sincronización" subtitle="Frecuencia, horarios y alcance" className="lg:col-span-2">
          <div className="grid gap-6 p-5 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label className="label">Frecuencia</label>
                <select value={freq} onChange={(e) => setFreq(e.target.value)} className="input mt-1">
                  <option value="cada6">Cada 6 horas</option>
                  <option value="diaria">Diaria (2 veces)</option>
                  <option value="semanal">Semanal</option>
                  <option value="manual">Solo manual</option>
                </select>
              </div>
              <div>
                <label className="label">Horarios programados</label>
                <div className="mt-1 flex flex-wrap gap-2">
                  {["03:00", "15:00"].map((h) => (
                    <span key={h} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">
                      <IconClock className="h-3.5 w-3.5 text-slate-400" /> {h}
                    </span>
                  ))}
                  <button className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-50">+ Agregar</button>
                </div>
              </div>
              <div>
                <label className="label">Reintentos ante error</label>
                <select className="input mt-1" defaultValue="3">
                  <option>1</option><option>3</option><option>5</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Qué sincronizar</label>
              <div className="mt-1 space-y-2">
                {SYNC_TARGETS.map((t) => (
                  <label key={t.key} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={!!targets[t.key]}
                      onChange={(e) => setTargets((v) => ({ ...v, [t.key]: e.target.checked }))}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600"
                    />
                    <span>
                      <span className="block text-sm font-medium text-navy-900">{t.label}</span>
                      <span className="block text-xs text-slate-400">{t.hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
            <p className="text-xs text-slate-400">Los cambios se aplican en la próxima corrida programada.</p>
            <button className="btn-primary"><IconCheck className="h-4 w-4" /> Guardar configuración</button>
          </div>
        </Card>

        {/* Last sync summary */}
        <Card title="Último sync" subtitle={last.id}>
          <div className="p-5">
            <div className="flex items-center justify-between">
              <StatusBadge value={last.status} />
              <span className="text-xs text-slate-400">{dateTimeFmt(last.startedAt)}</span>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <Row label="Productos analizados" value={last.products.toString()} />
              <Row label="Actualizados" value={last.updated.toString()} />
              <Row label="Diferencias" value={last.diffs.toString()} tone="text-amber-600" />
              <Row label="Errores" value={last.errors.toString()} tone={last.errors > 0 ? "text-rose-600" : "text-emerald-600"} />
              <Row label="Duración" value={last.duration} />
              <Row label="Disparador" value={last.trigger} />
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3">
              <p className="mb-1 text-xs font-medium text-slate-400">Productos actualizados (12 corridas)</p>
              <Sparkline data={trend} color="#6366f1" width={240} height={40} />
            </div>
            <Link href={`/sincronizacion/${last.id}`} className="btn-secondary mt-4 w-full justify-center">
              Ver detalle <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Recent syncs mini table */}
      <div className="mt-6">
        <Card
          title="Sincronizaciones recientes"
          subtitle="Últimas 6 corridas del motor"
          action={<Link href="/sincronizacion/historial" className="text-sm font-medium text-brand-600 hover:text-brand-700">Ver historial completo →</Link>}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Inicio</th>
                  <th className="px-5 py-3">Tipo</th>
                  <th className="px-5 py-3">Productos</th>
                  <th className="px-5 py-3">Actualizados</th>
                  <th className="px-5 py-3">Diferencias</th>
                  <th className="px-5 py-3">Errores</th>
                  <th className="px-5 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {SYNCS.slice(0, 6).map((s) => (
                  <tr key={s.id} className="cursor-pointer hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link href={`/sincronizacion/${s.id}`} className="font-mono text-xs font-medium text-brand-600 hover:underline">{s.id}</Link>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{dateTimeFmt(s.startedAt)}</td>
                    <td className="px-5 py-3"><Badge tone={s.type === "manual" ? "violet" : "slate"}>{s.type}</Badge></td>
                    <td className="px-5 py-3 text-slate-600">{s.products}</td>
                    <td className="px-5 py-3 font-medium text-navy-900">{s.updated}</td>
                    <td className="px-5 py-3 text-amber-600">{s.diffs}</td>
                    <td className={`px-5 py-3 ${s.errors > 0 ? "text-rose-600" : "text-slate-400"}`}>{s.errors}</td>
                    <td className="px-5 py-3"><StatusBadge value={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value, tone = "text-navy-900" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className={`font-semibold ${tone}`}>{value}</span>
    </div>
  );
}
