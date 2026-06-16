"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader, Card, KpiCard, Badge, Thumb, MockNotice } from "@/components/ui";
import { LineChart, BarChart, Donut } from "@/components/Charts";
import { IconDollar, IconTrendUp, IconChart, IconAlert, IconReport, IconArrowRight, IconDownload } from "@/components/Icons";
import { PRODUCTS, KPIS, PROFIT_SERIES, SALES_SERIES, MONTHS, COUNTRIES, CATEGORIES } from "@/lib/mock/data";
import { money, compact, pct } from "@/lib/format";

const COUNTRY_REVENUE = [
  { code: "AR", value: 92400, color: "#6366f1" },
  { code: "BR", value: 71200, color: "#10b981" },
  { code: "MX", value: 41800, color: "#f59e0b" },
  { code: "CL", value: 25300, color: "#06b6d4" },
  { code: "CO", value: 18230, color: "#f43f5e" },
];

export default function FinanzasPage() {
  const [periodo, setPeriodo] = useState("mes");
  const [pais, setPais] = useState("todos");
  const [categoria, setCategoria] = useState("todas");

  // Scaled series for line chart (ventas in k, margen in k)
  const ventas = SALES_SERIES.map((v) => +(v * 1.6).toFixed(0));
  const margen = PROFIT_SERIES.map((v) => +(v * 6.2).toFixed(0));

  const profitBars = PROFIT_SERIES.map((v, i) => ({ label: MONTHS[i], value: +(v * 1000).toFixed(0) }));

  const donutSegments = COUNTRY_REVENUE.map((c) => {
    const country = COUNTRIES.find((x) => x.code === c.code);
    return { label: country?.name ?? c.code, value: c.value, color: c.color };
  });

  // Top profitable
  const topProfit = [...PRODUCTS]
    .filter((p) => p.status === "publicado")
    .sort((a, b) => b.margin - a.margin)
    .slice(0, 8);

  const lowProfit = PRODUCTS.filter((p) => p.margin < 8).slice(0, 8);

  const costs = 187690;
  const rentabilidad = 24.6;
  const proyeccion = 268400;

  return (
    <div>
      <PageHeader
        title="Finanzas"
        subtitle="Ingresos simulados, márgenes y rentabilidad del catálogo"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Finanzas" }]}
        actions={
          <>
            <MockNotice>Datos simulados</MockNotice>
            <button className="btn-secondary"><IconReport className="h-4 w-4" /> Reporte</button>
            <button className="btn-secondary"><IconDownload className="h-4 w-4" /> Exportar</button>
          </>
        }
      />

      {/* Filters bar */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-3 p-4">
          <div>
            <label className="label">Período</label>
            <select value={periodo} onChange={(e) => setPeriodo(e.target.value)} className="input mt-1 w-auto">
              <option value="mes">Este mes</option>
              <option value="3m">Últimos 3 meses</option>
              <option value="anio">Año</option>
            </select>
          </div>
          <div>
            <label className="label">País</label>
            <select value={pais} onChange={(e) => setPais(e.target.value)} className="input mt-1 w-auto">
              <option value="todos">Todos los países</option>
              {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Categoría</label>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className="input mt-1 w-auto">
              <option value="todas">Todas las categorías</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Badge tone="slate">Vista filtrada (demo)</Badge>
        </div>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard label="Ingresos simulados" value={money(KPIS.revenue)} icon={<IconDollar className="h-5 w-5" />} accent="brand" delta="+12.4%" deltaTone="green" hint="vs mes anterior" />
        <KpiCard label="Costos estimados" value={money(costs)} icon={<IconChart className="h-5 w-5" />} accent="amber" delta="+4.1%" deltaTone="red" hint="Amazon + comisiones" />
        <KpiCard label="Margen bruto" value={money(KPIS.estMargin)} icon={<IconTrendUp className="h-5 w-5" />} accent="green" delta="+8.7%" deltaTone="green" hint="ingresos − costos" />
        <KpiCard label="Rentabilidad" value={pct(rentabilidad)} icon={<IconReport className="h-5 w-5" />} accent="violet" delta="+1.2%" deltaTone="green" hint="margen / ingresos" />
        <KpiCard label="Proyección próx. mes" value={money(proyeccion)} icon={<IconArrowRight className="h-5 w-5" />} accent="cyan" delta="+7.8%" deltaTone="green" hint="estimado" />
      </div>

      {/* Charts row */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Ventas vs margen" subtitle="Evolución mensual (en miles US$)" className="lg:col-span-2">
          <div className="p-5">
            <div className="mb-3 flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Ventas</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Margen</span>
            </div>
            <LineChart series={ventas} series2={margen} labels={MONTHS} color="#6366f1" color2="#10b981" height={240} />
          </div>
        </Card>

        <Card title="Ingresos por país" subtitle="Distribución del último período">
          <div className="grid place-items-center p-6">
            <Donut segments={donutSegments} size={170} />
          </div>
        </Card>
      </div>

      {/* Profit bars */}
      <div className="mt-6">
        <Card title="Ganancia mensual" subtitle="Margen bruto estimado por mes (US$)">
          <div className="p-5">
            <BarChart data={profitBars} color="#10b981" height={220} />
          </div>
        </Card>
      </div>

      {/* Tables */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Top profitable */}
        <div className="lg:col-span-2">
          <Card title="Productos más rentables" subtitle="Top 8 por margen estimado">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Producto</th>
                    <th className="px-5 py-3">Categoría</th>
                    <th className="px-5 py-3">Precio ML</th>
                    <th className="px-5 py-3">Margen</th>
                    <th className="px-5 py-3">Ganancia est.</th>
                    <th className="px-5 py-3">Ventas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {topProfit.map((p, i) => {
                    const ventasU = 40 + ((p.reviews % 180));
                    const ganancia = +((p.suggestedPrice * (p.margin / 100)) * ventasU).toFixed(0);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <Link href={`/productos/${p.id}`} className="flex items-center gap-3 group">
                            <Thumb color={p.color} label={p.name} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-800 group-hover:text-brand-600">{p.name}</p>
                              <p className="text-xs text-slate-400">{p.sku}</p>
                            </div>
                          </Link>
                        </td>
                        <td className="px-5 py-3"><Badge tone="slate">{p.category}</Badge></td>
                        <td className="px-5 py-3 text-slate-600">{money(p.suggestedPrice)}</td>
                        <td className="px-5 py-3 font-semibold text-emerald-600">{pct(p.margin)}</td>
                        <td className="px-5 py-3 font-medium text-navy-900">{money(ganancia)}</td>
                        <td className="px-5 py-3 text-slate-600">{ventasU}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Revenue by country breakdown */}
        <Card title="Ingresos por país" subtitle="Detalle del período">
          <div className="divide-y divide-slate-50">
            {COUNTRY_REVENUE.map((c) => {
              const country = COUNTRIES.find((x) => x.code === c.code);
              const total = COUNTRY_REVENUE.reduce((a, x) => a + x.value, 0);
              return (
                <div key={c.code} className="flex items-center gap-3 px-5 py-3">
                  <span className="text-lg">{country?.flag}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-navy-900">{country?.name}</p>
                      <p className="text-sm font-semibold text-navy-900">{money(c.value)}</p>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full" style={{ width: `${(c.value / total) * 100}%`, background: c.color }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Low profitability */}
      <div className="mt-6">
        <Card title="Productos con baja rentabilidad" subtitle="Margen por debajo del mínimo configurado (8%)">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Producto</th>
                  <th className="px-5 py-3">Categoría</th>
                  <th className="px-5 py-3">Precio ML</th>
                  <th className="px-5 py-3">Margen</th>
                  <th className="px-5 py-3">Alerta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {lowProfit.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <Link href={`/productos/${p.id}`} className="flex items-center gap-3 group">
                        <Thumb color={p.color} label={p.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-800 group-hover:text-brand-600">{p.name}</p>
                          <p className="text-xs text-slate-400">{p.sku}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-5 py-3"><Badge tone="slate">{p.category}</Badge></td>
                    <td className="px-5 py-3 text-slate-600">{money(p.suggestedPrice)}</td>
                    <td className="px-5 py-3 font-semibold text-rose-600">{pct(p.margin)}</td>
                    <td className="px-5 py-3">
                      <Badge tone={p.margin < 0 ? "red" : "amber"} dot>
                        <IconAlert className="h-3 w-3" /> {p.margin < 0 ? "Margen negativo" : "Margen bajo"}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {lowProfit.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-slate-400">No hay productos con baja rentabilidad.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* KPI strip with deltas */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Ticket promedio" value={money(193.4)} icon={<IconDollar className="h-5 w-5" />} accent="brand" delta="+3.2%" deltaTone="green" hint="por venta" />
        <KpiCard label="Margen promedio" value={pct(KPIS.avgMargin)} icon={<IconTrendUp className="h-5 w-5" />} accent="green" delta="+1.4%" deltaTone="green" hint="catálogo completo" />
        <KpiCard label="Ventas simuladas" value={compact(KPIS.simulatedSales)} icon={<IconChart className="h-5 w-5" />} accent="violet" delta="+9.1%" deltaTone="green" hint="último período" />
        <KpiCard label="Productos baja rent." value={KPIS.lowMargin} icon={<IconAlert className="h-5 w-5" />} accent="red" delta="-5" deltaTone="green" hint="bajo el mínimo" />
      </div>
    </div>
  );
}
