"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader, Card, KpiCard, Badge, StatusBadge, MockNotice } from "@/components/ui";
import { LineChart } from "@/components/Charts";
import { IconSync, IconCheck, IconAlert, IconTrendUp, IconHistory, IconChevron, IconDownload, IconList } from "@/components/Icons";
import { SYNCS } from "@/lib/mock/data";
import { dateTimeFmt } from "@/lib/format";

const PER_PAGE = 12;

export default function SyncHistoryPage() {
  const [estado, setEstado] = useState("todos");
  const [tipo, setTipo] = useState("todos");
  const [page, setPage] = useState(1);

  const filtered = SYNCS.filter((s) => {
    if (estado !== "todos" && s.status !== estado) return false;
    if (tipo !== "todos" && s.type !== tipo) return false;
    return true;
  });

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const ok = SYNCS.filter((s) => s.status === "exitoso").length;
  const warn = SYNCS.filter((s) => s.status === "advertencia").length;
  const err = SYNCS.filter((s) => s.status === "error").length;
  const successRate = Math.round((ok / SYNCS.length) * 100);

  // success rate per period (mock, derived from chronological window)
  const window = SYNCS.slice().reverse();
  const series = Array.from({ length: 8 }, (_, i) => {
    const chunk = window.slice(i * 5, i * 5 + 5);
    if (chunk.length === 0) return 90;
    return Math.round((chunk.filter((s) => s.status === "exitoso").length / chunk.length) * 100);
  });
  const labels = ["S-8", "S-7", "S-6", "S-5", "S-4", "S-3", "S-2", "S-1"];

  return (
    <div>
      <PageHeader
        title="Historial de sincronizaciones"
        subtitle="Todas las corridas del motor de sincronización Amazon → Mercado Libre"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Sincronización", href: "/sincronizacion" }, { label: "Historial" }]}
        actions={
          <>
            <MockNotice>{SYNCS.length} corridas registradas</MockNotice>
            <Link href="/sincronizacion/logs" className="btn-secondary"><IconList className="h-4 w-4" /> Logs</Link>
            <button className="btn-secondary"><IconDownload className="h-4 w-4" /> Exportar</button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Total corridas" value={SYNCS.length} icon={<IconSync className="h-5 w-5" />} accent="brand" hint="últimos 30 días" />
        <KpiCard label="Exitosas" value={ok} icon={<IconCheck className="h-5 w-5" />} accent="green" hint={`${successRate}% del total`} />
        <KpiCard label="Con advertencia" value={warn} icon={<IconTrendUp className="h-5 w-5" />} accent="amber" />
        <KpiCard label="Con errores" value={err} icon={<IconAlert className="h-5 w-5" />} accent="red" />
      </div>

      {/* Success over time */}
      <div className="mt-6">
        <Card title="Tasa de éxito en el tiempo" subtitle="Porcentaje de corridas exitosas por ventana de tiempo">
          <div className="p-5">
            <LineChart series={series} labels={labels} color="#10b981" height={200} />
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="mt-6">
        <Card>
          <div className="flex flex-wrap items-end gap-3 p-4">
            <div>
              <label className="label">Estado</label>
              <select value={estado} onChange={(e) => { setEstado(e.target.value); setPage(1); }} className="input mt-1 w-auto">
                <option value="todos">Todos</option>
                <option value="exitoso">Exitoso</option>
                <option value="advertencia">Advertencia</option>
                <option value="error">Error</option>
              </select>
            </div>
            <div>
              <label className="label">Tipo</label>
              <select value={tipo} onChange={(e) => { setTipo(e.target.value); setPage(1); }} className="input mt-1 w-auto">
                <option value="todos">Todos</option>
                <option value="automática">Automática</option>
                <option value="manual">Manual</option>
              </select>
            </div>
            <div>
              <label className="label">Desde</label>
              <input type="date" className="input mt-1 w-auto" defaultValue="2026-05-16" />
            </div>
            <div>
              <label className="label">Hasta</label>
              <input type="date" className="input mt-1 w-auto" defaultValue="2026-06-16" />
            </div>
            <Badge tone="slate">{filtered.length} resultados</Badge>
          </div>
        </Card>
      </div>

      {/* Table */}
      <div className="mt-6">
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Inicio</th>
                  <th className="px-5 py-3">Duración</th>
                  <th className="px-5 py-3">Tipo</th>
                  <th className="px-5 py-3">Productos</th>
                  <th className="px-5 py-3">Actualizados</th>
                  <th className="px-5 py-3">Diferencias</th>
                  <th className="px-5 py-3">Errores</th>
                  <th className="px-5 py-3">Estado</th>
                  <th className="px-5 py-3">Disparador</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link href={`/sincronizacion/${s.id}`} className="font-mono text-xs font-medium text-brand-600 hover:underline">{s.id}</Link>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{dateTimeFmt(s.startedAt)}</td>
                    <td className="px-5 py-3 text-slate-500">{s.duration}</td>
                    <td className="px-5 py-3"><Badge tone={s.type === "manual" ? "violet" : "slate"}>{s.type}</Badge></td>
                    <td className="px-5 py-3 text-slate-600">{s.products}</td>
                    <td className="px-5 py-3 font-medium text-navy-900">{s.updated}</td>
                    <td className="px-5 py-3 text-amber-600">{s.diffs}</td>
                    <td className={`px-5 py-3 ${s.errors > 0 ? "text-rose-600" : "text-slate-400"}`}>{s.errors}</td>
                    <td className="px-5 py-3"><StatusBadge value={s.status} /></td>
                    <td className="px-5 py-3 text-xs text-slate-500">{s.trigger}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td colSpan={10} className="px-5 py-10 text-center text-slate-400">No hay corridas que coincidan con los filtros.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm">
            <span className="text-slate-400">
              Mostrando {rows.length === 0 ? 0 : (current - 1) * PER_PAGE + 1}–{(current - 1) * PER_PAGE + rows.length} de {filtered.length}
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={current <= 1} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 disabled:opacity-40 hover:bg-slate-50">
                <IconChevron className="h-4 w-4 rotate-180" />
              </button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => setPage(p)} className={`grid h-8 w-8 place-items-center rounded-lg text-xs font-medium ${p === current ? "bg-brand-600 text-white" : "border border-slate-200 text-slate-500 hover:bg-slate-50"}`}>{p}</button>
              ))}
              <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={current >= pages} className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 disabled:opacity-40 hover:bg-slate-50">
                <IconChevron className="h-4 w-4" />
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
