"use client";

import { useState } from "react";
import { PageHeader, Card, Badge, MockNotice } from "@/components/ui";
import { IconList, IconSearch, IconDownload } from "@/components/Icons";
import { LOGS, type LogLevel, type LogType } from "@/lib/mock/data";
import { dateTimeFmt } from "@/lib/format";

const LEVEL_META: Record<LogLevel, { tag: string; cls: string }> = {
  info: { tag: "INFO", cls: "text-cyan-400" },
  success: { tag: "OK", cls: "text-emerald-400" },
  warning: { tag: "WARN", cls: "text-amber-400" },
  error: { tag: "ERROR", cls: "text-rose-400" },
};

const TYPES: { key: LogType | "todos"; label: string }[] = [
  { key: "importación", label: "Importación" },
  { key: "sincronización", label: "Sincronización" },
  { key: "publicación", label: "Publicación" },
  { key: "precio", label: "Precio" },
  { key: "sistema", label: "Sistema" },
  { key: "todos", label: "Todos" },
];

export default function LogsPage() {
  const [type, setType] = useState<LogType | "todos">("importación");
  const [level, setLevel] = useState<LogLevel | "todos">("todos");
  const [q, setQ] = useState("");

  const filtered = LOGS.filter((l) => {
    if (type !== "todos" && l.type !== type) return false;
    if (level !== "todos" && l.level !== level) return false;
    if (q && !l.message.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  }).slice(0, 60);

  return (
    <div>
      <PageHeader
        title="Logs de importación"
        subtitle="Registro detallado de eventos del sistema"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Importación", href: "/importacion" }, { label: "Logs" }]}
        actions={
          <>
            <MockNotice>{LOGS.length} eventos registrados</MockNotice>
            <button className="btn-secondary"><IconDownload className="h-4 w-4" /> Descargar</button>
          </>
        }
      />

      {/* Type tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button
            key={t.key}
            onClick={() => setType(t.key)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ring-inset transition ${type === t.key ? "bg-brand-50 text-brand-700 ring-brand-200" : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"}`}
          >
            <IconList className="h-3.5 w-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {/* Filter controls */}
      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[220px] flex-1">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en mensajes…" className="input pl-9" />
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
          <Badge tone="slate">{filtered.length} resultados</Badge>
        </div>
      </Card>

      {/* Terminal viewer */}
      <div className="overflow-hidden rounded-2xl bg-navy-900 shadow-card">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-rose-400/80" />
          <span className="h-3 w-3 rounded-full bg-amber-400/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
          <span className="ml-3 font-mono text-xs text-slate-400">syncbridge — logs/{type === "todos" ? "all" : type}.log</span>
        </div>
        <div className="max-h-[560px] overflow-y-auto p-4 font-mono text-xs leading-relaxed text-slate-300">
          {filtered.map((l) => {
            const m = LEVEL_META[l.level];
            return (
              <div key={l.id} className="flex flex-wrap gap-x-2 border-b border-white/5 py-1.5 hover:bg-white/5">
                <span className="text-slate-500">{dateTimeFmt(l.at)}</span>
                <span className={`font-semibold ${m.cls}`}>[{m.tag}]</span>
                <span className="text-slate-500">[{l.type}]</span>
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
