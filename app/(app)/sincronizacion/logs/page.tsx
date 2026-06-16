"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader, Card, Badge, MockNotice } from "@/components/ui";
import { IconSearch, IconDownload, IconList, IconSync } from "@/components/Icons";
import { LOGS, type LogLevel } from "@/lib/mock/data";
import { dateTimeFmt } from "@/lib/format";

const LEVEL_META: Record<LogLevel, { tag: string; cls: string; dot: string }> = {
  info: { tag: "INFO", cls: "text-cyan-400", dot: "bg-cyan-400" },
  success: { tag: "OK", cls: "text-emerald-400", dot: "bg-emerald-400" },
  warning: { tag: "WARN", cls: "text-amber-400", dot: "bg-amber-400" },
  error: { tag: "ERROR", cls: "text-rose-400", dot: "bg-rose-400" },
};

export default function SyncLogsPage() {
  const [level, setLevel] = useState<LogLevel | "todos">("todos");
  const [q, setQ] = useState("");

  const syncLogs = LOGS.filter((l) => l.type === "sincronización");
  const counts: Record<LogLevel, number> = { info: 0, success: 0, warning: 0, error: 0 };
  syncLogs.forEach((l) => { counts[l.level]++; });

  const filtered = syncLogs.filter((l) => {
    if (level !== "todos" && l.level !== level) return false;
    if (q && !l.message.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <PageHeader
        title="Logs de sincronización"
        subtitle="Registro detallado del motor de sincronización Amazon → Mercado Libre"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Sincronización", href: "/sincronizacion" }, { label: "Logs" }]}
        actions={
          <>
            <MockNotice>{syncLogs.length} eventos de sync</MockNotice>
            <Link href="/sincronizacion/historial" className="btn-secondary"><IconList className="h-4 w-4" /> Historial</Link>
            <button className="btn-secondary"><IconDownload className="h-4 w-4" /> Descargar</button>
          </>
        }
      />

      {/* Summary strip */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(Object.keys(counts) as LogLevel[]).map((lv) => {
          const m = LEVEL_META[lv];
          return (
            <button
              key={lv}
              onClick={() => setLevel((cur) => (cur === lv ? "todos" : lv))}
              className={`card flex items-center justify-between p-4 text-left transition hover:shadow-card-hover ${level === lv ? "ring-2 ring-brand-300" : ""}`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${m.dot.replace("400", "500")}`} />
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{m.tag}</span>
                </div>
                <p className="mt-1 text-2xl font-bold text-navy-900">{counts[lv]}</p>
              </div>
              <IconSync className="h-5 w-5 text-slate-300" />
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[220px] flex-1">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en mensajes de sync…" className="input pl-9" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Nivel:</span>
            <select value={level} onChange={(e) => setLevel(e.target.value as LogLevel | "todos")} className="input w-auto">
              <option value="todos">Todos</option>
              <option value="info">Info</option>
              <option value="success">OK</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
            </select>
          </div>
          <input type="date" className="input w-auto" defaultValue="2026-06-16" />
          <Badge tone="slate">{filtered.length} resultados</Badge>
        </div>
      </Card>

      {/* Terminal viewer */}
      <div className="overflow-hidden rounded-2xl bg-navy-900 shadow-card">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-rose-400/80" />
          <span className="h-3 w-3 rounded-full bg-amber-400/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
          <span className="ml-3 font-mono text-xs text-slate-400">syncbridge — logs/sincronizacion.log</span>
        </div>
        <div className="max-h-[600px] overflow-y-auto p-4 font-mono text-xs leading-relaxed text-slate-300">
          {filtered.map((l) => {
            const m = LEVEL_META[l.level];
            return (
              <div key={l.id} className="flex flex-wrap gap-x-2 border-b border-white/5 py-1.5 hover:bg-white/5">
                <span className="text-slate-500">{dateTimeFmt(l.at)}</span>
                <span className={`font-semibold ${m.cls}`}>[{m.tag}]</span>
                <span className="text-slate-500">[sync]</span>
                <span className="flex-1 text-slate-200">{l.message}</span>
                <span className="text-slate-500">@{l.user}</span>
              </div>
            );
          })}
          {filtered.length === 0 && <div className="py-8 text-center text-slate-500">No hay eventos para este filtro.</div>}
        </div>
      </div>
    </div>
  );
}
