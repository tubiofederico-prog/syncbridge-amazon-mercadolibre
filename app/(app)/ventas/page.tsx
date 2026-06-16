"use client";
import Link from "next/link";
import { useState, useMemo } from "react";
import { PageHeader, KpiCard, Card, Thumb, StatusBadge, Badge } from "@/components/ui";
import { BarChart } from "@/components/Charts";
import { IconCart, IconDollar, IconTrendUp, IconClock, IconSearch, IconReport, IconStar } from "@/components/Icons";
import { SALES, PRODUCTS, COUNTRIES, countryByCode } from "@/lib/mock/data";
import { money, dateFmt, compact } from "@/lib/format";

const STATUS_TABS = ["todas", "pendiente", "confirmado", "entregado", "cancelado"] as const;
const PAGE_SIZE = 12;

export default function VentasPage() {
  const [status, setStatus] = useState<(typeof STATUS_TABS)[number]>("todas");
  const [country, setCountry] = useState("todos");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SALES.filter((s) => {
      if (status !== "todas" && s.status !== status) return false;
      if (country !== "todos" && s.country !== country) return false;
      if (q && !s.order.toLowerCase().includes(q) && !s.buyer.toLowerCase().includes(q) && !s.product.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [status, country, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // KPIs
  const revenue = SALES.reduce((a, s) => a + s.price, 0);
  const ticket = revenue / (SALES.length || 1);
  const pendientes = SALES.filter((s) => s.status === "pendiente").length;

  // Top 5 productos más vendidos (mock ranking)
  const top5 = useMemo(() => {
    const counts = new Map<string, { id: string; name: string; color: string; n: number; total: number }>();
    for (const s of SALES) {
      const p = PRODUCTS.find((x) => x.id === s.productId);
      const cur = counts.get(s.productId) ?? { id: s.productId, name: s.product, color: p?.color ?? "from-slate-500 to-slate-700", n: 0, total: 0 };
      cur.n += 1;
      cur.total += s.price;
      counts.set(s.productId, cur);
    }
    return [...counts.values()].sort((a, b) => b.n - a.n).slice(0, 5);
  }, []);

  // ventas por país
  const byCountry = COUNTRIES.map((c) => ({ label: c.code, value: SALES.filter((s) => s.country === c.code).length }));

  const counts = {
    todas: SALES.length,
    pendiente: SALES.filter((s) => s.status === "pendiente").length,
    confirmado: SALES.filter((s) => s.status === "confirmado").length,
    entregado: SALES.filter((s) => s.status === "entregado").length,
    cancelado: SALES.filter((s) => s.status === "cancelado").length,
  };

  return (
    <div>
      <PageHeader
        title="Ventas"
        subtitle="Pedidos generados en Mercado Libre a partir del catálogo de Amazon"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Ventas" }]}
        actions={<Link href="/reportes" className="btn-primary"><IconReport className="h-4 w-4" /> Reporte de performance</Link>}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Ventas totales" value={SALES.length} icon={<IconCart className="h-5 w-5" />} accent="brand" delta="+12,4%" hint="vs. mes anterior" />
        <KpiCard label="Ingresos" value={money(revenue)} icon={<IconDollar className="h-5 w-5" />} accent="green" delta="+8,9%" hint="acumulado" />
        <KpiCard label="Ticket promedio" value={money(ticket)} icon={<IconTrendUp className="h-5 w-5" />} accent="violet" delta="+3,1%" />
        <KpiCard label="Pendientes de envío" value={pendientes} icon={<IconClock className="h-5 w-5" />} accent="amber" hint="requieren acción" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* Filters */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((t) => (
              <button
                key={t}
                onClick={() => { setStatus(t); setPage(1); }}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition ${status === t ? "bg-brand-600 text-white shadow-sm" : "bg-white text-slate-600 ring-1 ring-inset ring-slate-200 hover:bg-slate-50"}`}
              >
                {t === "todas" ? "Todas" : t} <span className="ml-1 opacity-70">{counts[t]}</span>
              </button>
            ))}
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="input pl-9"
                placeholder="Buscar por orden, comprador o producto…"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              />
            </div>
            <select className="input w-auto" value={country} onChange={(e) => { setCountry(e.target.value); setPage(1); }}>
              <option value="todos">Todos los países</option>
              {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
            </select>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3">Orden</th>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">País</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="px-4 py-3">Margen</th>
                    <th className="px-4 py-3">Comprador</th>
                    <th className="px-4 py-3">Estado</th>
                    <th className="px-4 py-3">Fecha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {rows.map((s) => {
                    const c = countryByCode(s.country);
                    const p = PRODUCTS.find((x) => x.id === s.productId);
                    return (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <Link href={`/ventas/${s.id}`} className="font-mono text-xs font-semibold text-brand-600 hover:underline">{s.order}</Link>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Thumb color={p?.color ?? "from-slate-500 to-slate-700"} label={s.product} size="sm" />
                            <span className="max-w-[180px] truncate font-medium text-navy-900">{s.product}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3"><span className="text-lg">{c?.flag}</span></td>
                        <td className="px-4 py-3 font-medium text-navy-900">{money(s.price, s.currency)}</td>
                        <td className="px-4 py-3">
                          <span className={`font-semibold ${s.margin < 8 ? "text-rose-600" : s.margin < 20 ? "text-amber-600" : "text-emerald-600"}`}>{s.margin}%</span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{s.buyer}</td>
                        <td className="px-4 py-3"><StatusBadge value={s.status} /></td>
                        <td className="px-4 py-3 text-slate-500">{dateFmt(s.date)}</td>
                      </tr>
                    );
                  })}
                  {rows.length === 0 && (
                    <tr><td colSpan={8} className="px-4 py-10 text-center text-sm text-slate-400">No hay ventas que coincidan con los filtros.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
              <span>{filtered.length} ventas · página {safePage} de {totalPages}</span>
              <div className="flex gap-2">
                <button className="btn-secondary" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Anterior</button>
                <button className="btn-secondary" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Siguiente</button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card title="Productos más vendidos" subtitle="Top 5 por unidades">
            <div className="divide-y divide-slate-50">
              {top5.map((t, i) => (
                <Link key={t.id} href={`/productos/${t.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-slate-100 text-xs font-bold text-slate-500">{i + 1}</span>
                  <Thumb color={t.color} label={t.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-navy-900">{t.name}</p>
                    <p className="text-xs text-slate-400">{t.n} ventas · {money(t.total)}</p>
                  </div>
                  <IconStar className="h-4 w-4 text-amber-400" />
                </Link>
              ))}
            </div>
          </Card>

          <Card title="Ventas por país" subtitle="Distribución de pedidos">
            <div className="p-4">
              <BarChart data={byCountry} color="#6366f1" height={180} />
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-500">
                {COUNTRIES.map((c) => (
                  <div key={c.code} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <span>{c.flag} {c.name}</span>
                    <span className="font-semibold text-navy-900">{SALES.filter((s) => s.country === c.code).length}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
