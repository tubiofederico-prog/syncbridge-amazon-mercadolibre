"use client";

import { useState } from "react";
import { PageHeader, Card, KpiCard, Badge } from "@/components/ui";
import { IconSearch, IconList, IconCpu, IconDownload, IconSync, IconStore, IconTag, IconSettings } from "@/components/Icons";
import { LOGS, type LogType, type LogLevel } from "@/lib/mock/data";
import { dateTimeFmt, relTime } from "@/lib/format";

const TYPE_META: Record<LogType, { tone: "blue" | "violet" | "green" | "amber" | "cyan"; icon: (p: { className?: string }) => JSX.Element }> = {
  importación: { tone: "blue", icon: IconDownload },
  sincronización: { tone: "violet", icon: IconSync },
  publicación: { tone: "green", icon: IconStore },
  precio: { tone: "amber", icon: IconTag },
  sistema: { tone: "cyan", icon: IconSettings },
};

const LEVEL_TONE: Record<LogLevel, "blue" | "green" | "amber" | "red"> = {
  info: "blue", success: "green", warning: "amber", error: "red",
};

const TYPES: LogType[] = ["importación", "sincronización", "publicación", "precio", "sistema"];

const TERM_COLOR: Record<LogLevel, string> = {
  info: "text-sky-300", success: "text-emerald-300", warning: "text-amber-300", error: "text-rose-300",
};

export default function LogsPage() {
  const [type, setType] = useState<LogType | "todos">("todos");
  const [level, setLevel] = useState("todos");
  const [user, setUser] = useState("todos");
  const [q, setQ] = useState("");
  const [view, setView] = useState<"tabla" | "terminal">("tabla");

  const users = Array.from(new Set(LOGS.map((l) => l.user)));

  const counts = TYPES.reduce((acc, t) => {
    acc[t] = LOGS.filter((l) => l.type === t).length;
    return acc;
  }, {} as Record<LogType, number>);

  const filtered = LOGS.filter((l) => {
    if (type !== "todos" && l.type !== type) return false;
    if (level !== "todos" && l.level !== level) return false;
    if (user !== "todos" && l.user !== user) return false;
    if (q && !l.message.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <PageHeader
        title="Logs y actividad"
        subtitle={`Historial central de eventos · ${LOGS.length} registros`}
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Logs y actividad" }]}
        actions={<button className="btn-secondary"><IconDownload className="h-4 w-4" /> Exportar</button>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard label="Importación" value={counts.importación} icon={<IconDownload className="h-5 w-5" />} accent="brand" />
        <KpiCard label="Sincronización" value={counts.sincronización} icon={<IconSync className="h-5 w-5" />} accent="violet" />
        <KpiCard label="Publicación" value={counts.publicación} icon={<IconStore className="h-5 w-5" />} accent="green" />
        <KpiCard label="Precio" value={counts.precio} icon={<IconTag className="h-5 w-5" />} accent="amber" />
        <KpiCard label="Sistema" value={counts.sistema} icon={<IconSettings className="h-5 w-5" />} accent="cyan" />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {(["todos", ...TYPES] as const).map((t) => (
              <button
                key={t}
                onClick={() => setType(t as LogType | "todos")}
                className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${type === t ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button onClick={() => setView("tabla")} className={`grid place-items-center rounded-md px-2.5 py-1.5 transition ${view === "tabla" ? "bg-white text-navy-900 shadow-sm" : "text-slate-500"}`} title="Tabla"><IconList className="h-4 w-4" /></button>
            <button onClick={() => setView("terminal")} className={`grid place-items-center rounded-md px-2.5 py-1.5 transition ${view === "terminal" ? "bg-white text-navy-900 shadow-sm" : "text-slate-500"}`} title="Terminal"><IconCpu className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3">
          <div className="relative">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar mensaje…" className="input w-60 pl-9" />
          </div>
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="input w-auto">
            <option value="todos">Todos los niveles</option>
            <option value="info">Info</option>
            <option value="success">Éxito</option>
            <option value="warning">Advertencia</option>
            <option value="error">Error</option>
          </select>
          <select value={user} onChange={(e) => setUser(e.target.value)} className="input w-auto">
            <option value="todos">Todos los usuarios</option>
            {users.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          <input type="date" defaultValue="2026-06-06" className="input w-auto" />
          <span className="ml-auto text-xs text-slate-400">{filtered.length} resultados</span>
        </div>

        {view === "tabla" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Fecha y hora</th>
                  <th className="px-5 py-3">Tipo</th>
                  <th className="px-5 py-3">Nivel</th>
                  <th className="px-5 py-3">Mensaje</th>
                  <th className="px-5 py-3">Usuario</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.slice(0, 60).map((l) => {
                  const meta = TYPE_META[l.type];
                  const Icon = meta.icon;
                  return (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 whitespace-nowrap text-slate-500">{dateTimeFmt(l.at)}</td>
                      <td className="px-5 py-3"><span className="inline-flex items-center gap-1.5"><Icon className="h-4 w-4 text-slate-400" /><Badge tone={meta.tone}>{l.type}</Badge></span></td>
                      <td className="px-5 py-3"><Badge tone={LEVEL_TONE[l.level]} dot>{l.level}</Badge></td>
                      <td className="px-5 py-3 text-slate-700">{l.message}</td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-500">{l.user}</td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">Sin registros para este filtro.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="max-h-[560px] overflow-y-auto bg-navy-900 p-4 font-mono text-xs leading-relaxed">
            {filtered.slice(0, 80).map((l) => (
              <div key={l.id} className="flex gap-2 py-0.5 hover:bg-white/5">
                <span className="shrink-0 text-slate-500">{dateTimeFmt(l.at)}</span>
                <span className="shrink-0 text-slate-400">[{l.type.slice(0, 4)}]</span>
                <span className={`shrink-0 font-bold uppercase ${TERM_COLOR[l.level]}`}>{l.level.padEnd(7)}</span>
                <span className="text-slate-200">{l.message}</span>
                <span className="ml-auto shrink-0 text-slate-500">@{l.user}</span>
              </div>
            ))}
            {filtered.length === 0 && <div className="py-6 text-center text-slate-500">— sin registros —</div>}
          </div>
        )}

        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
          Mostrando los más recientes · último evento {relTime(filtered[0]?.at ?? LOGS[0].at)}
        </div>
      </Card>
    </div>
  );
}
