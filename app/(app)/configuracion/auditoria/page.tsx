"use client";

import { Fragment, useState } from "react";
import { PageHeader, Card, StatusBadge, Badge } from "@/components/ui";
import { IconSearch, IconDownload, IconHistory, IconChevronDown, IconShield } from "@/components/Icons";
import ConfigTabs from "@/components/ConfigTabs";
import { LOGS, type LogLevel } from "@/lib/mock/data";
import { dateTimeFmt } from "@/lib/format";

// Audit trail focuses on "sistema" events (config / security relevant)
const AUDIT = LOGS.filter((l) => l.type === "sistema");

// deterministic mock IP per log id
function mockIp(id: string): string {
  const n = parseInt(id.replace(/\D/g, ""), 10);
  return `190.${(n * 7) % 256}.${(n * 13) % 256}.${(n % 254) + 1}`;
}

const LEVEL_TONE: Record<LogLevel, "blue" | "green" | "amber" | "red"> = {
  info: "blue", success: "green", warning: "amber", error: "red",
};

export default function AuditoriaPage() {
  const [q, setQ] = useState("");
  const [user, setUser] = useState("todos");
  const [level, setLevel] = useState("todos");
  const [expanded, setExpanded] = useState<string | null>(null);

  const users = Array.from(new Set(AUDIT.map((l) => l.user)));

  const filtered = AUDIT.filter((l) => {
    if (user !== "todos" && l.user !== user) return false;
    if (level !== "todos" && l.level !== level) return false;
    if (q && !l.message.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <PageHeader
        title="Registro de auditoría"
        subtitle="Trazabilidad de cambios de configuración, seguridad y accesos"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Configuración" }, { label: "Auditoría" }]}
        actions={<button className="btn-secondary"><IconDownload className="h-4 w-4" /> Exportar CSV</button>}
      />
      <ConfigTabs />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <div className="flex items-center gap-2 text-sm font-medium text-navy-900">
            <IconShield className="h-4 w-4 text-brand-600" /> {filtered.length} eventos de auditoría
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar evento…" className="input w-56 pl-9" />
            </div>
            <select value={user} onChange={(e) => setUser(e.target.value)} className="input w-auto">
              <option value="todos">Todos los usuarios</option>
              {users.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="input w-auto">
              <option value="todos">Todos los niveles</option>
              <option value="info">Info</option>
              <option value="success">Éxito</option>
              <option value="warning">Advertencia</option>
              <option value="error">Error</option>
            </select>
            <input type="date" defaultValue="2026-06-06" className="input w-auto" />
            <input type="date" defaultValue="2026-06-16" className="input w-auto" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Fecha y hora</th>
                <th className="px-5 py-3">Usuario</th>
                <th className="px-5 py-3">Evento</th>
                <th className="px-5 py-3">Tipo</th>
                <th className="px-5 py-3">Nivel</th>
                <th className="px-5 py-3">IP</th>
                <th className="px-5 py-3 w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((l) => (
                <Fragment key={l.id}>
                  <tr className="cursor-pointer hover:bg-slate-50" onClick={() => setExpanded(expanded === l.id ? null : l.id)}>
                    <td className="px-5 py-3 whitespace-nowrap text-slate-600">{dateTimeFmt(l.at)}</td>
                    <td className="px-5 py-3 font-medium text-navy-900">{l.user}</td>
                    <td className="px-5 py-3 text-slate-700">{l.message}</td>
                    <td className="px-5 py-3"><Badge tone="slate">{l.type}</Badge></td>
                    <td className="px-5 py-3"><Badge tone={LEVEL_TONE[l.level]} dot>{l.level}</Badge></td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{mockIp(l.id)}</td>
                    <td className="px-5 py-3 text-slate-400">
                      <IconChevronDown className={`h-4 w-4 transition ${expanded === l.id ? "rotate-180" : ""}`} />
                    </td>
                  </tr>
                  {expanded === l.id && (
                    <tr className="bg-slate-50/60">
                      <td colSpan={7} className="px-5 py-4">
                        <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                          <div><span className="block font-semibold uppercase text-slate-400">ID de evento</span><span className="font-mono text-slate-700">{l.id}</span></div>
                          <div><span className="block font-semibold uppercase text-slate-400">User-Agent</span><span className="text-slate-700">Chrome 124 · macOS</span></div>
                          <div><span className="block font-semibold uppercase text-slate-400">Origen</span><span className="text-slate-700">Panel web · sesión autenticada</span></div>
                          <div><span className="block font-semibold uppercase text-slate-400">Resultado</span><StatusBadge value={l.level === "error" ? "error" : "exitoso"} /></div>
                          <div className="sm:col-span-2 lg:col-span-4"><span className="block font-semibold uppercase text-slate-400">Detalle</span><span className="text-slate-700">{l.message}. Acción registrada para fines de auditoría y cumplimiento.</span></div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">Sin eventos para este filtro.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-2 border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
          <IconHistory className="h-4 w-4" /> Retención de logs de auditoría: 365 días · Cumplimiento ISO 27001 (demo)
        </div>
      </Card>
    </div>
  );
}
