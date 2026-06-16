import Link from "next/link";
import { PageHeader, KpiCard, Card, StatusBadge, Thumb, MockNotice } from "@/components/ui";
import { LineChart, BarChart, Donut } from "@/components/Charts";
import { IconBox, IconStore, IconCart, IconAlert, IconDollar, IconSync, IconArrowRight, IconCheck, IconDownload, IconTrendUp } from "@/components/Icons";
import { KPIS, PUB_SERIES, SALES_SERIES, PROFIT_SERIES, MONTHS, PRODUCTS, ALERTS, SYNCS, CATEGORIES } from "@/lib/mock/data";
import { money, compact, relTime, dateTimeFmt } from "@/lib/format";

export default function DashboardPage() {
  const recentProducts = PRODUCTS.slice(0, 5);
  const openAlerts = ALERTS.filter((a) => !a.resolved).slice(0, 4);
  const lastSync = SYNCS[0];
  const catData = CATEGORIES.slice(0, 7).map((c) => ({ label: c.slice(0, 4), value: PRODUCTS.filter((p) => p.category === c).length }));

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Resumen general de la operación Amazon → Mercado Libre · Junio 2026"
        actions={
          <>
            <Link href="/importacion/nueva" className="btn-secondary"><IconDownload className="h-4 w-4" /> Importar</Link>
            <Link href="/sincronizacion" className="btn-primary"><IconSync className="h-4 w-4" /> Sincronizar ahora</Link>
          </>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Productos importados" value={KPIS.imported.toLocaleString("es-AR")} icon={<IconBox className="h-5 w-5" />} accent="brand" delta="+128 esta semana" hint="desde Amazon" />
        <KpiCard label="Publicaciones activas" value={KPIS.active.toLocaleString("es-AR")} icon={<IconStore className="h-5 w-5" />} accent="green" delta="+42 hoy" hint="en Mercado Libre" />
        <KpiCard label="Ventas simuladas" value={KPIS.simulatedSales.toLocaleString("es-AR")} icon={<IconCart className="h-5 w-5" />} accent="violet" delta="+8.4%" hint="vs. mes anterior" />
        <KpiCard label="Margen estimado" value={money(KPIS.estMargin)} icon={<IconDollar className="h-5 w-5" />} accent="cyan" delta={`${KPIS.avgMargin}% promedio`} hint="acumulado" />
      </div>

      {/* Secondary KPIs */}
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-emerald-600"><IconStore className="h-5 w-5" /></div>
          <div><div className="text-lg font-bold text-navy-900">{KPIS.published}</div><div className="text-xs text-slate-500">Productos publicados</div></div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-rose-50 text-rose-600"><IconAlert className="h-5 w-5" /></div>
          <div><div className="text-lg font-bold text-navy-900">{KPIS.errors}</div><div className="text-xs text-slate-500">Publicaciones con error</div></div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-amber-50 text-amber-600"><IconBox className="h-5 w-5" /></div>
          <div><div className="text-lg font-bold text-navy-900">{KPIS.noStock}</div><div className="text-xs text-slate-500">Sin stock</div></div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-600"><IconDollar className="h-5 w-5" /></div>
          <div><div className="text-lg font-bold text-navy-900">{money(KPIS.revenue)}</div><div className="text-xs text-slate-500">Ingresos simulados</div></div>
        </div>
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Evolución de publicaciones y ventas" subtitle="Últimos 12 meses" action={<MockNotice>datos simulados</MockNotice>}>
          <div className="p-5">
            <div className="mb-3 flex items-center gap-5 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Publicaciones</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Ventas</span>
            </div>
            <LineChart series={PUB_SERIES} series2={SALES_SERIES.map((v) => v * 4)} labels={MONTHS} color="#6366f1" color2="#10b981" height={230} />
          </div>
        </Card>

        <Card title="Distribución de catálogo" subtitle="Por estado de publicación">
          <div className="p-5">
            <Donut
              segments={[
                { label: "Publicados", value: KPIS.published, color: "#10b981" },
                { label: "Importados", value: PRODUCTS.filter((p) => p.status === "importado").length, color: "#6366f1" },
                { label: "Borrador", value: PRODUCTS.filter((p) => p.status === "borrador").length, color: "#94a3b8" },
                { label: "Pausados", value: KPIS.paused, color: "#f59e0b" },
                { label: "Error", value: KPIS.errors, color: "#ef4444" },
              ]}
              size={170}
            />
          </div>
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Rentabilidad estimada" subtitle="Ganancia mensual proyectada (en miles US$)">
          <div className="p-5">
            <BarChart data={PROFIT_SERIES.map((v, i) => ({ label: MONTHS[i], value: v }))} color="#8b5cf6" height={200} />
          </div>
        </Card>
        <Card title="Productos por categoría" subtitle="Top categorías importadas">
          <div className="p-5">
            <BarChart data={catData} color="#06b6d4" height={200} />
          </div>
        </Card>
      </div>

      {/* Activity + Alerts + Sync */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent products */}
        <Card className="lg:col-span-2" title="Productos recientes" action={<Link href="/productos" className="text-sm font-medium text-brand-600 hover:text-brand-700">Ver todos →</Link>}>
          <div className="divide-y divide-slate-50">
            {recentProducts.map((p) => (
              <Link key={p.id} href={`/productos/${p.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50">
                <Thumb color={p.color} label={p.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-navy-900">{p.name}</div>
                  <div className="text-xs text-slate-400">{p.sku} · {p.category}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-navy-900">{money(p.suggestedPrice)}</div>
                  <div className="text-xs text-slate-400">{relTime(p.updatedAt)}</div>
                </div>
                <StatusBadge value={p.status} dot={false} />
              </Link>
            ))}
          </div>
        </Card>

        {/* Alerts */}
        <Card title="Alertas importantes" action={<Link href="/alertas" className="text-sm font-medium text-brand-600 hover:text-brand-700">Ver →</Link>}>
          <div className="space-y-1 p-3">
            {openAlerts.map((a) => (
              <Link key={a.id} href={`/alertas/${a.id}`} className="flex gap-3 rounded-xl p-2.5 transition hover:bg-slate-50">
                <div className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${a.severity === "crítica" ? "bg-rose-50 text-rose-600" : a.severity === "media" ? "bg-amber-50 text-amber-600" : "bg-cyan-50 text-cyan-600"}`}>
                  <IconAlert className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-navy-900">{a.title}</div>
                  <div className="mt-0.5 flex items-center gap-2"><StatusBadge value={a.severity} /><span className="text-xs text-slate-400">{relTime(a.createdAt)}</span></div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Last sync banner */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Sincronizaciones recientes" action={<Link href="/sincronizacion/historial" className="text-sm font-medium text-brand-600 hover:text-brand-700">Historial →</Link>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-2.5">ID</th><th className="px-5 py-2.5">Inicio</th><th className="px-5 py-2.5 text-right">Actualizados</th><th className="px-5 py-2.5 text-right">Diferencias</th><th className="px-5 py-2.5">Estado</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-50">
                {SYNCS.slice(0, 5).map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-2.5"><Link href={`/sincronizacion/${s.id}`} className="font-mono text-xs font-medium text-brand-600">{s.id}</Link></td>
                    <td className="px-5 py-2.5 text-xs text-slate-500">{dateTimeFmt(s.startedAt)}</td>
                    <td className="px-5 py-2.5 text-right text-slate-600">{s.updated}</td>
                    <td className="px-5 py-2.5 text-right text-slate-600">{s.diffs}</td>
                    <td className="px-5 py-2.5"><StatusBadge value={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Estado de sincronización">
          <div className="space-y-4 p-5">
            <div className="rounded-xl bg-gradient-to-br from-brand-50 to-violet-50 p-4 ring-1 ring-brand-100">
              <div className="flex items-center gap-2 text-sm font-semibold text-brand-700"><IconCheck className="h-4 w-4" /> Último sync exitoso</div>
              <div className="mt-1 text-xs text-slate-500">{dateTimeFmt(lastSync.startedAt)} · {lastSync.duration}</div>
            </div>
            <div className="flex items-center justify-between text-sm"><span className="text-slate-500">Próximo sync</span><span className="font-medium text-navy-900">Hoy 15:00</span></div>
            <div className="flex items-center justify-between text-sm"><span className="text-slate-500">Productos sincronizados</span><span className="font-medium text-navy-900">{lastSync.products}</span></div>
            <div className="flex items-center justify-between text-sm"><span className="text-slate-500">Con diferencias</span><span className="font-medium text-amber-600">{lastSync.diffs}</span></div>
            <div className="flex items-center justify-between text-sm"><span className="text-slate-500">Errores</span><span className="font-medium text-rose-600">{lastSync.errors}</span></div>
            <Link href="/sincronizacion" className="btn-primary w-full"><IconTrendUp className="h-4 w-4" /> Ir al panel de sync</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
