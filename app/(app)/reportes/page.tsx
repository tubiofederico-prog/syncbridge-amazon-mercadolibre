"use client";
import { useState } from "react";
import { PageHeader, KpiCard, Card, Badge } from "@/components/ui";
import { LineChart, BarChart, Donut } from "@/components/Charts";
import { IconReport, IconBox, IconStore, IconDollar, IconAlert, IconSync, IconCart, IconDownload, IconDoc, IconFilter, IconTrendUp } from "@/components/Icons";
import { PRODUCTS, SALES, SYNCS, PUBLICATIONS, ALERTS, KPIS, CATEGORIES, COUNTRIES, SALES_SERIES, PROFIT_SERIES, MONTHS } from "@/lib/mock/data";
import { money, compact } from "@/lib/format";

const REPORTS = [
  { key: "catalogo", title: "Reporte de catálogo", desc: "Inventario completo, estados de productos y cobertura por país.", icon: IconBox, accent: "from-indigo-500 to-violet-500" },
  { key: "publicaciones", title: "Reporte de publicaciones", desc: "Salud, visitas y conversión de publicaciones en Mercado Libre.", icon: IconStore, accent: "from-blue-500 to-cyan-500" },
  { key: "financiero", title: "Reportes financieros", desc: "Ingresos, márgenes, comisiones y rentabilidad por categoría.", icon: IconDollar, accent: "from-emerald-500 to-teal-500" },
  { key: "errores", title: "Reporte de errores", desc: "Publicaciones rechazadas, fallos y causas más frecuentes.", icon: IconAlert, accent: "from-rose-500 to-pink-500" },
  { key: "sincronizacion", title: "Reporte de sincronización", desc: "Histórico de sincronizaciones, diferencias y reintentos.", icon: IconSync, accent: "from-amber-500 to-orange-500" },
  { key: "comercial", title: "Reporte comercial / ventas", desc: "Ventas, ticket promedio y desempeño por país y producto.", icon: IconCart, accent: "from-fuchsia-500 to-purple-600" },
];

export default function ReportesPage() {
  const [period, setPeriod] = useState("12m");
  const [country, setCountry] = useState("todos");
  const [category, setCategory] = useState("todas");
  const [type, setType] = useState("comercial");
  const [genNote, setGenNote] = useState<string | null>(null);

  function generate(label: string) {
    setGenNote(label);
    setTimeout(() => setGenNote(null), 2600);
  }

  // sample report data — resumen por categoría
  const catRows = CATEGORIES.map((cat) => {
    const prods = PRODUCTS.filter((p) => p.category === cat);
    const pubs = PUBLICATIONS.filter((p) => p.category === cat);
    const sales = SALES.filter((s) => {
      const p = PRODUCTS.find((x) => x.id === s.productId);
      return p?.category === cat;
    });
    const avgMargin = prods.length ? prods.reduce((a, p) => a + p.margin, 0) / prods.length : 0;
    return { cat, productos: prods.length, publicados: pubs.length, ventas: sales.length, margen: +avgMargin.toFixed(1) };
  }).sort((a, b) => b.ventas - a.ventas);

  const revenue = SALES.reduce((a, s) => a + s.price, 0);
  const donutSegs = COUNTRIES.map((c, i) => ({
    label: c.name,
    value: SALES.filter((s) => s.country === c.code).length,
    color: ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ec4899"][i],
  }));

  return (
    <div>
      <PageHeader
        title="Reportes"
        subtitle="Generación y exportación de informes operativos, comerciales y financieros"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Reportes" }]}
        actions={<button className="btn-secondary" onClick={() => generate("Reporte consolidado")}><IconDownload className="h-4 w-4" /> Exportar todo</button>}
      />

      {/* Filters bar */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-4 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-600"><IconFilter className="h-4 w-4 text-brand-500" /> Filtros avanzados</div>
          <Field label="Período">
            <select className="input w-auto" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="7d">Últimos 7 días</option>
              <option value="30d">Últimos 30 días</option>
              <option value="3m">Último trimestre</option>
              <option value="12m">Últimos 12 meses</option>
            </select>
          </Field>
          <Field label="País">
            <select className="input w-auto" value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="todos">Todos</option>
              {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
            </select>
          </Field>
          <Field label="Categoría">
            <select className="input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="todas">Todas</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Tipo de reporte">
            <select className="input w-auto" value={type} onChange={(e) => setType(e.target.value)}>
              {REPORTS.map((r) => <option key={r.key} value={r.key}>{r.title}</option>)}
            </select>
          </Field>
          <button className="btn-primary ml-auto" onClick={() => generate("Reporte personalizado")}><IconReport className="h-4 w-4" /> Generar reporte</button>
        </div>
      </Card>

      {genNote && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-3 text-sm text-brand-700">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-300 border-t-brand-600" />
          Generando archivo de “{genNote}”… (simulado)
        </div>
      )}

      {/* Report category cards */}
      <div className="mb-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => {
          const Icon = r.icon;
          return (
            <Card key={r.key}>
              <div className="p-5">
                <div className="flex items-start gap-3">
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${r.accent} text-white shadow-sm`}><Icon className="h-5 w-5" /></span>
                  <div>
                    <h3 className="font-semibold text-navy-900">{r.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{r.desc}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button className="btn-primary" onClick={() => generate(r.title)}><IconReport className="h-4 w-4" /> Generar</button>
                  <button className="btn-secondary" onClick={() => generate(`${r.title} (CSV)`)}><IconDoc className="h-4 w-4" /> CSV</button>
                  <button className="btn-ghost" onClick={() => generate(`${r.title} (PDF)`)}><IconDownload className="h-4 w-4" /> PDF</button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Sample rendered report */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-navy-900">Vista previa · Reporte comercial</h2>
          <p className="text-sm text-slate-500">Datos de los últimos 12 meses · todos los países</p>
        </div>
        <Badge tone="violet" dot>Generado {MONTHS[MONTHS.length - 1]} 2026</Badge>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Ingresos" value={money(revenue)} icon={<IconDollar className="h-5 w-5" />} accent="green" delta="+8,9%" />
        <KpiCard label="Ventas" value={SALES.length} icon={<IconCart className="h-5 w-5" />} accent="brand" delta="+12,4%" />
        <KpiCard label="Publicaciones" value={PUBLICATIONS.length} icon={<IconStore className="h-5 w-5" />} accent="cyan" />
        <KpiCard label="Margen promedio" value={`${KPIS.avgMargin}%`} icon={<IconTrendUp className="h-5 w-5" />} accent="violet" />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card title="Ventas vs. utilidad" subtitle="Evolución mensual" className="lg:col-span-2">
          <div className="p-5">
            <LineChart series={SALES_SERIES} series2={PROFIT_SERIES.map((v) => v * 12)} labels={MONTHS} color="#6366f1" color2="#10b981" height={220} />
            <div className="mt-2 flex gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand-500" /> Ventas</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Utilidad estimada</span>
            </div>
          </div>
        </Card>
        <Card title="Ventas por país">
          <div className="p-5"><Donut segments={donutSegs} size={150} /></div>
        </Card>
      </div>

      <Card title="Ventas por categoría" subtitle="Unidades vendidas" className="mb-6">
        <div className="p-5">
          <BarChart data={catRows.slice(0, 8).map((r) => ({ label: r.cat.slice(0, 4), value: r.ventas }))} color="#8b5cf6" height={200} />
        </div>
      </Card>

      {/* Data table */}
      <Card title="Resumen por categoría" subtitle="Detalle del reporte" action={<button className="btn-secondary" onClick={() => generate("Resumen por categoría (CSV)")}><IconDownload className="h-4 w-4" /> Exportar CSV</button>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Categoría</th>
                <th className="px-5 py-3">Productos</th>
                <th className="px-5 py-3">Publicados</th>
                <th className="px-5 py-3">Ventas</th>
                <th className="px-5 py-3">Margen prom.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {catRows.map((r) => (
                <tr key={r.cat} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-navy-900">{r.cat}</td>
                  <td className="px-5 py-3 text-slate-600">{r.productos}</td>
                  <td className="px-5 py-3 text-slate-600">{r.publicados}</td>
                  <td className="px-5 py-3 text-slate-600">{r.ventas}</td>
                  <td className="px-5 py-3">
                    <span className={`font-semibold ${r.margen < 8 ? "text-rose-600" : r.margen < 20 ? "text-amber-600" : "text-emerald-600"}`}>{r.margen}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label mb-1 block text-xs">{label}</label>
      {children}
    </div>
  );
}
