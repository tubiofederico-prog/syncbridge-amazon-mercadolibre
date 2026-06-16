"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader, KpiCard, Card, Thumb, Badge, MockNotice } from "@/components/ui";
import { IconBox, IconCheck, IconAlert, IconDownload, IconStore, IconList } from "@/components/Icons";
import { PRODUCTS } from "@/lib/mock/data";
import { money } from "@/lib/format";

type ImpState = "ok" | "error" | "duplicado";

// Assign a deterministic import state per product (mock)
const ROWS = PRODUCTS.slice(0, 20).map((p, i) => {
  const state: ImpState = i % 9 === 4 ? "error" : i % 7 === 3 ? "duplicado" : "ok";
  return { p, state };
});

const TABS = [
  { key: "todos", label: "Todos" },
  { key: "ok", label: "Importados" },
  { key: "error", label: "Errores" },
] as const;

function stateBadge(s: ImpState) {
  if (s === "ok") return <Badge tone="green" dot>Importado</Badge>;
  if (s === "error") return <Badge tone="red" dot>Error</Badge>;
  return <Badge tone="amber" dot>Duplicado</Badge>;
}

export default function ResultadosPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("todos");

  const filtered = ROWS.filter((r) => tab === "todos" || (tab === "ok" ? r.state === "ok" : r.state === "error"));

  return (
    <div>
      <PageHeader
        title="Resultados de importación"
        subtitle="IMP-2041 · Amazon Prime · Electrónica — finalizada hace 5 h"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Importación", href: "/importacion" }, { label: "Resultados" }]}
        actions={
          <>
            <Link href="/importacion/logs" className="btn-secondary"><IconList className="h-4 w-4" /> Ver logs</Link>
            <button className="btn-secondary"><IconDownload className="h-4 w-4" /> Exportar CSV</button>
            <Link href="/mercadolibre/crear" className="btn-primary"><IconStore className="h-4 w-4" /> Publicar seleccionados en ML</Link>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Encontrados" value={342} icon={<IconBox className="h-5 w-5" />} accent="brand" />
        <KpiCard label="Procesados" value={318} icon={<IconCheck className="h-5 w-5" />} accent="green" delta="93%" deltaTone="green" />
        <KpiCard label="Errores" value={24} icon={<IconAlert className="h-5 w-5" />} accent="red" hint="7% del total" />
        <KpiCard label="Duplicados" value={12} icon={<IconList className="h-5 w-5" />} accent="amber" hint="omitidos" />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${tab === t.key ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <MockNotice>vista previa de productos extraídos</MockNotice>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3"><input type="checkbox" className="rounded border-slate-300" /></th>
                <th className="px-5 py-3">Producto</th>
                <th className="px-5 py-3">ASIN</th>
                <th className="px-5 py-3">Categoría</th>
                <th className="px-5 py-3 text-right">Precio Amazon</th>
                <th className="px-5 py-3 text-right">Precio ML sug.</th>
                <th className="px-5 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(({ p, state }) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3"><input type="checkbox" defaultChecked={state === "ok"} className="rounded border-slate-300" /></td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Thumb color={p.color} label={p.name} size="sm" />
                      <div className="min-w-0">
                        <Link href={`/productos`} className="block max-w-[220px] truncate font-medium text-navy-900 hover:text-brand-600">{p.name}</Link>
                        <p className="text-xs text-slate-400">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">{p.asin}</td>
                  <td className="px-5 py-3 text-slate-600">{p.category}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-slate-700">{money(p.amazonPrice)}</td>
                  <td className="px-5 py-3 text-right font-medium tabular-nums text-navy-900">{money(p.suggestedPrice)}</td>
                  <td className="px-5 py-3">{stateBadge(state)}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">Sin productos en este filtro.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>Mostrando {filtered.length} de {ROWS.length} productos</span>
          <span>Seleccionados se publicarán en Mercado Libre</span>
        </div>
      </Card>
    </div>
  );
}
