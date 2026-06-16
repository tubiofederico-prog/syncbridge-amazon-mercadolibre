"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader, KpiCard, Card, Thumb, StatusBadge, CountryChips } from "@/components/ui";
import { IconStore, IconPlay, IconPause, IconClock, IconAlert, IconPlus, IconSearch, IconChevron } from "@/components/Icons";
import { PUBLICATIONS, COUNTRIES, countryByCode, type PubStatus } from "@/lib/mock/data";
import { money, compact } from "@/lib/format";

const PER_PAGE = 12;

const STATUS_TABS: { key: PubStatus | "todas"; label: string }[] = [
  { key: "todas", label: "Todas" },
  { key: "activa", label: "Activas" },
  { key: "pausada", label: "Pausadas" },
  { key: "pendiente", label: "Pendientes" },
  { key: "error", label: "Con error" },
];

function HealthBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-rose-500";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs tabular-nums text-slate-500">{pct}%</span>
    </div>
  );
}

export default function MercadoLibrePage() {
  const [tab, setTab] = useState<PubStatus | "todas">("todas");
  const [country, setCountry] = useState<string>("todos");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const counts = {
    activa: PUBLICATIONS.filter((p) => p.status === "activa").length,
    pausada: PUBLICATIONS.filter((p) => p.status === "pausada").length,
    pendiente: PUBLICATIONS.filter((p) => p.status === "pendiente").length,
    error: PUBLICATIONS.filter((p) => p.status === "error").length,
  };

  const filtered = PUBLICATIONS.filter((p) => {
    if (tab !== "todas" && p.status !== tab) return false;
    if (country !== "todos" && p.country !== country) return false;
    if (q && !p.title.toLowerCase().includes(q.toLowerCase()) && !p.mlId.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const reset = (fn: () => void) => { fn(); setPage(1); };

  return (
    <div>
      <PageHeader
        title="Publicaciones Mercado Libre"
        subtitle={`${PUBLICATIONS.length} publicaciones en 5 marketplaces`}
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Mercado Libre" }]}
        actions={
          <>
            <Link href="/mercadolibre/errores" className="btn-secondary"><IconAlert className="h-4 w-4" /> Errores ({counts.error})</Link>
            <Link href="/mercadolibre/crear" className="btn-primary"><IconPlus className="h-4 w-4" /> Crear publicación</Link>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Activas" value={counts.activa} icon={<IconPlay className="h-5 w-5" />} accent="green" />
        <KpiCard label="Pausadas" value={counts.pausada} icon={<IconPause className="h-5 w-5" />} accent="amber" />
        <KpiCard label="Pendientes" value={counts.pendiente} icon={<IconClock className="h-5 w-5" />} accent="cyan" />
        <KpiCard label="Con error" value={counts.error} icon={<IconAlert className="h-5 w-5" />} accent="red" />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            {STATUS_TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => reset(() => setTab(t.key))}
                className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition ${tab === t.key ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => reset(() => setQ(e.target.value))} placeholder="Buscar título o ID…" className="input w-56 pl-9" />
            </div>
            <select value={country} onChange={(e) => reset(() => setCountry(e.target.value))} className="input w-auto">
              <option value="todos">Todos los países</option>
              {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Título</th>
                <th className="px-5 py-3">ML ID</th>
                <th className="px-5 py-3">País</th>
                <th className="px-5 py-3 text-right">Precio</th>
                <th className="px-5 py-3 text-right">Stock</th>
                <th className="px-5 py-3 text-right">Visitas</th>
                <th className="px-5 py-3 text-right">Ventas</th>
                <th className="px-5 py-3">Salud</th>
                <th className="px-5 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rows.map((p) => {
                const c = countryByCode(p.country);
                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Thumb color="from-slate-500 to-slate-700" label={p.title} size="sm" />
                        <Link href={`/mercadolibre/${p.id}`} className="block max-w-[220px] truncate font-medium text-navy-900 hover:text-brand-600">{p.title}</Link>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{p.mlId}</td>
                    <td className="px-5 py-3"><CountryChips codes={[p.country]} /></td>
                    <td className="px-5 py-3 text-right tabular-nums text-navy-900">{money(p.price, p.currency)}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600">{p.stock}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600">{compact(p.visits)}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600">{p.sales}</td>
                    <td className="px-5 py-3"><HealthBar value={p.health} /></td>
                    <td className="px-5 py-3"><StatusBadge value={p.status} /></td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr><td colSpan={9} className="px-5 py-10 text-center text-sm text-slate-400">Sin publicaciones para este filtro.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm">
          <span className="text-slate-500">{filtered.length} resultados · página {safePage} de {totalPages}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1} className="btn-ghost px-2 disabled:opacity-40">
              <IconChevron className="h-4 w-4 rotate-180" />
            </button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages} className="btn-ghost px-2 disabled:opacity-40">
              <IconChevron className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
