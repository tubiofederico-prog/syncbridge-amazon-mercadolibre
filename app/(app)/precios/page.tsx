"use client";
import { useState } from "react";
import Link from "next/link";
import { PageHeader, KpiCard, Card, Thumb, Badge, StatusBadge } from "@/components/ui";
import { BarChart } from "@/components/Charts";
import { IconBox, IconTag, IconTrendUp, IconDollar, IconAlert, IconCheck, IconArrowRight } from "@/components/Icons";
import { PRODUCTS, KPIS } from "@/lib/mock/data";
import { money, pct } from "@/lib/format";

const RULES = [
  { key: "markup", label: "Markup global", value: "1.55x", hint: "Multiplicador sobre precio Amazon" },
  { key: "minMargin", label: "Margen mínimo", value: "8%", hint: "Por debajo se genera alerta" },
  { key: "commission", label: "Comisión estimada ML", value: "13%", hint: "Comisión promedio por venta" },
  { key: "rounding", label: "Redondeo de precio", value: ".99", hint: "Termina los precios en .99" },
];

export default function PreciosPage() {
  const [onlyLowMargin, setOnlyLowMargin] = useState(false);
  const [editRules, setEditRules] = useState(false);

  const rows = PRODUCTS.slice(0, 30);
  const filtered = onlyLowMargin ? rows.filter((p) => p.margin < 8) : rows.slice(0, 15);

  // margin distribution buckets
  const buckets = [
    { label: "<0%", value: PRODUCTS.filter((p) => p.margin < 0).length },
    { label: "0-8%", value: PRODUCTS.filter((p) => p.margin >= 0 && p.margin < 8).length },
    { label: "8-15%", value: PRODUCTS.filter((p) => p.margin >= 8 && p.margin < 15).length },
    { label: "15-22%", value: PRODUCTS.filter((p) => p.margin >= 15 && p.margin < 22).length },
    { label: "22-30%", value: PRODUCTS.filter((p) => p.margin >= 22 && p.margin < 30).length },
    { label: "≥30%", value: PRODUCTS.filter((p) => p.margin >= 30).length },
  ];

  const noStock = PRODUCTS.filter((p) => p.stock === 0).slice(0, 5);
  const priceJumps = PRODUCTS.slice(40, 45);

  const marginTone = (m: number) => (m >= 18 ? "text-emerald-600" : m >= 8 ? "text-amber-600" : "text-rose-600");

  return (
    <div>
      <PageHeader
        title="Precios, stock y disponibilidad"
        subtitle="Reglas de pricing, comparativa Amazon vs Mercado Libre y alertas"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Precios y stock" }]}
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Productos sin stock" value={KPIS.noStock} icon={<IconBox className="h-5 w-5" />} accent="red" hint="pausados automáticamente" />
        <KpiCard label="Margen bajo / negativo" value={KPIS.lowMargin} icon={<IconAlert className="h-5 w-5" />} accent="amber" hint="bajo el mínimo (8%)" />
        <KpiCard label="Margen promedio" value={pct(KPIS.avgMargin)} icon={<IconTrendUp className="h-5 w-5" />} accent="green" delta="+1.4%" deltaTone="green" hint="vs mes anterior" />
        <KpiCard label="Cambios de precio (24h)" value={23} icon={<IconTag className="h-5 w-5" />} accent="cyan" hint="detectados en Amazon" />
      </div>

      {/* Rules */}
      <div className="mt-6">
        <Card
          title="Reglas de precios"
          subtitle="Configuración global aplicada al recalcular precios"
          action={
            <button onClick={() => setEditRules((v) => !v)} className="btn-secondary inline-flex items-center gap-1.5 text-xs">
              {editRules ? <><IconCheck className="h-4 w-4" /> Listo</> : <><IconTag className="h-4 w-4" /> Editar reglas</>}
            </button>
          }
        >
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            {RULES.map((r) => (
              <div key={r.key} className="rounded-xl border border-slate-100 p-4">
                <p className="text-xs font-medium text-slate-400">{r.label}</p>
                {editRules ? (
                  <input className="input mt-1.5" defaultValue={r.value} />
                ) : (
                  <p className="mt-1.5 text-xl font-bold text-navy-900">{r.value}</p>
                )}
                <p className="mt-1 text-xs text-slate-400">{r.hint}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Comparison table */}
      <div className="mt-6">
        <Card
          title="Comparación Amazon vs Mercado Libre"
          subtitle="Precios, diferencia y margen estimado por producto"
          action={
            <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-slate-500">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" checked={onlyLowMargin} onChange={(e) => setOnlyLowMargin(e.target.checked)} />
              Solo margen bajo o negativo
            </label>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Producto</th>
                  <th className="px-5 py-3">Precio Amazon</th>
                  <th className="px-5 py-3">Precio ML</th>
                  <th className="px-5 py-3">Diferencia</th>
                  <th className="px-5 py-3">Margen</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3">Alerta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((p) => {
                  const diff = +(p.suggestedPrice - p.amazonPrice).toFixed(2);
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
                      <td className="px-5 py-3 text-slate-600">{money(p.amazonPrice)}</td>
                      <td className="px-5 py-3 font-medium text-slate-800">{money(p.suggestedPrice)}</td>
                      <td className="px-5 py-3 text-emerald-600">+{money(diff)}</td>
                      <td className={`px-5 py-3 font-semibold ${marginTone(p.margin)}`}>{pct(p.margin)}</td>
                      <td className="px-5 py-3">{p.stock}</td>
                      <td className="px-5 py-3">
                        {p.stock === 0 ? (
                          <Badge tone="red" dot>Sin stock</Badge>
                        ) : p.margin < 8 ? (
                          <Badge tone="amber" dot>Margen bajo</Badge>
                        ) : (
                          <Badge tone="green" dot>OK</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-400">No hay productos con margen bajo o negativo en esta vista.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Distribution + alerts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Distribución de márgenes" subtitle="Cantidad de productos por rango de margen" className="lg:col-span-2">
          <div className="p-5">
            <BarChart data={buckets} color="#6366f1" height={220} />
          </div>
        </Card>

        <Card title="Resumen de pricing">
          <div className="space-y-3 p-5 text-sm">
            <SumRow icon={<IconDollar className="h-4 w-4" />} label="Margen promedio" value={pct(KPIS.avgMargin)} />
            <SumRow icon={<IconAlert className="h-4 w-4" />} label="Bajo el mínimo" value={`${KPIS.lowMargin} prod.`} tone="text-amber-600" />
            <SumRow icon={<IconBox className="h-4 w-4" />} label="Sin stock" value={`${KPIS.noStock} prod.`} tone="text-rose-600" />
            <SumRow icon={<IconTrendUp className="h-4 w-4" />} label="Margen saludable (≥18%)" value={`${PRODUCTS.filter((p) => p.margin >= 18).length} prod.`} tone="text-emerald-600" />
          </div>
        </Card>
      </div>

      {/* Alerts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Productos sin stock" subtitle="Publicaciones pausadas automáticamente">
          <div className="divide-y divide-slate-50">
            {noStock.map((p) => (
              <Link key={p.id} href={`/productos/${p.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
                <Thumb color={p.color} label={p.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.sku}</p>
                </div>
                <Badge tone="red" dot>0 u.</Badge>
                <IconArrowRight className="h-4 w-4 text-slate-300" />
              </Link>
            ))}
          </div>
        </Card>

        <Card title="Cambios bruscos de precio" subtitle="Variaciones detectadas en Amazon (24h)">
          <div className="divide-y divide-slate-50">
            {priceJumps.map((p, i) => {
              const up = i % 2 === 0;
              const delta = 18 + ((p.reviews % 27));
              return (
                <Link key={p.id} href={`/productos/${p.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
                  <Thumb color={p.color} label={p.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{p.name}</p>
                    <p className="text-xs text-slate-400">{money(p.amazonPrice)} en Amazon</p>
                  </div>
                  <Badge tone={up ? "red" : "green"} dot>{up ? "+" : "−"}{delta}%</Badge>
                  <IconArrowRight className="h-4 w-4 text-slate-300" />
                </Link>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

function SumRow({ icon, label, value, tone = "text-navy-900" }: { icon: React.ReactNode; label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="inline-flex items-center gap-2 text-slate-500">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 text-slate-500">{icon}</span>
        {label}
      </span>
      <span className={`font-bold ${tone}`}>{value}</span>
    </div>
  );
}
