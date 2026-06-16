import Link from "next/link";
import { PageHeader, Card, KpiCard, Badge, StatusBadge, Thumb } from "@/components/ui";
import { IconBox, IconCheck, IconAlert, IconTrendUp, IconClock, IconSync, IconList, IconTag } from "@/components/Icons";
import { getSync, PRODUCTS, LOGS } from "@/lib/mock/data";
import { money, dateTimeFmt } from "@/lib/format";

const LEVEL_META: Record<string, { tag: string; cls: string }> = {
  info: { tag: "INFO", cls: "text-cyan-400" },
  success: { tag: "OK", cls: "text-emerald-400" },
  warning: { tag: "WARN", cls: "text-amber-400" },
  error: { tag: "ERROR", cls: "text-rose-400" },
};

export default function SyncDetail({ params }: { params: { id: string } }) {
  const sync = getSync(params.id);

  if (!sync) {
    return (
      <div>
        <PageHeader title="Sincronización no encontrada" breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Sincronización", href: "/sincronizacion" }, { label: params.id }]} />
        <Card><div className="p-8 text-center text-sm text-slate-500">
          No existe una corrida con el ID <span className="font-mono">{params.id}</span>.
          <div className="mt-4"><Link href="/sincronizacion/historial" className="btn-primary">Volver al historial</Link></div>
        </div></Card>
      </div>
    );
  }

  // Products with differences (mock changes)
  const diffProducts = PRODUCTS.slice(0, Math.min(8, Math.max(3, sync.diffs % 9))).map((p, i) => {
    const field = i % 2 === 0 ? "precio" : "stock";
    const prev = field === "precio" ? money(p.suggestedPrice) : `${p.stock + 5} u.`;
    const next = field === "precio" ? money(+(p.suggestedPrice * 1.04).toFixed(2)) : `${p.stock} u.`;
    return { p, field, prev, next };
  });

  // Stages
  const hasErrors = sync.errors > 0;
  const stages = [
    { label: "Conexión con Amazon", status: "ok", detail: "Sesión autenticada · API SP disponible" },
    { label: "Extracción de precios", status: "ok", detail: `${sync.products} ASINs consultados` },
    { label: "Cálculo de márgenes", status: "ok", detail: "Reglas de markup aplicadas (1.55x)" },
    { label: "Detección de diferencias", status: sync.diffs > 25 ? "warn" : "ok", detail: `${sync.diffs} diferencias detectadas` },
    { label: "Actualización en Mercado Libre", status: hasErrors ? "warn" : "ok", detail: `${sync.updated} publicaciones actualizadas` },
    { label: "Reintentos y cierre", status: hasErrors ? "error" : "ok", detail: hasErrors ? `${sync.errors} productos no pudieron actualizarse` : "Sin errores pendientes" },
  ];

  const logs = LOGS.filter((l) => l.type === "sincronización").slice(0, 14);

  return (
    <div>
      <PageHeader
        title={`Sincronización ${sync.id}`}
        subtitle={`${sync.trigger} · ${dateTimeFmt(sync.startedAt)}`}
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Sincronización", href: "/sincronizacion" }, { label: "Historial", href: "/sincronizacion/historial" }, { label: sync.id }]}
        actions={
          <>
            <Link href="/sincronizacion/logs" className="btn-secondary"><IconList className="h-4 w-4" /> Ver logs completos</Link>
            <button className="btn-primary"><IconSync className="h-4 w-4" /> Re-ejecutar</button>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <StatusBadge value={sync.status} />
        <Badge tone={sync.type === "manual" ? "violet" : "slate"}>{sync.type}</Badge>
        <Badge tone="slate">{sync.trigger}</Badge>
        <span className="inline-flex items-center gap-1.5 text-sm text-slate-500"><IconClock className="h-4 w-4 text-slate-400" /> {dateTimeFmt(sync.startedAt)}</span>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard label="Productos" value={sync.products} icon={<IconBox className="h-5 w-5" />} accent="brand" />
        <KpiCard label="Actualizados" value={sync.updated} icon={<IconCheck className="h-5 w-5" />} accent="green" />
        <KpiCard label="Diferencias" value={sync.diffs} icon={<IconTrendUp className="h-5 w-5" />} accent="amber" />
        <KpiCard label="Errores" value={sync.errors} icon={<IconAlert className="h-5 w-5" />} accent="red" />
        <KpiCard label="Duración" value={sync.duration} icon={<IconClock className="h-5 w-5" />} accent="cyan" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Diffs table */}
        <div className="lg:col-span-2">
          <Card title="Productos con diferencias" subtitle="Cambios detectados y aplicados en esta corrida">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Producto</th>
                    <th className="px-5 py-3">Campo</th>
                    <th className="px-5 py-3">Valor anterior</th>
                    <th className="px-5 py-3">Valor nuevo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {diffProducts.map(({ p, field, prev, next }) => (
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
                      <td className="px-5 py-3">
                        <Badge tone={field === "precio" ? "violet" : "cyan"}>
                          {field === "precio" ? <IconTag className="h-3 w-3" /> : <IconBox className="h-3 w-3" />} {field}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-slate-400 line-through">{prev}</td>
                      <td className="px-5 py-3 font-semibold text-navy-900">{next}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Embedded log feed */}
          <div className="mt-6 overflow-hidden rounded-2xl bg-navy-900 shadow-card">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                <span className="ml-3 font-mono text-xs text-slate-400">syncbridge — {sync.id}.log</span>
              </div>
              <Link href="/sincronizacion/logs" className="font-mono text-xs text-cyan-400 hover:underline">ver todo →</Link>
            </div>
            <div className="max-h-[320px] overflow-y-auto p-4 font-mono text-xs leading-relaxed text-slate-300">
              {logs.map((l) => {
                const m = LEVEL_META[l.level];
                return (
                  <div key={l.id} className="flex flex-wrap gap-x-2 border-b border-white/5 py-1.5">
                    <span className="text-slate-500">{dateTimeFmt(l.at)}</span>
                    <span className={`font-semibold ${m.cls}`}>[{m.tag}]</span>
                    <span className="flex-1 text-slate-200">{l.message}</span>
                    <span className="text-slate-500">@{l.user}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Stages */}
        <div>
          <Card title="Resultado por etapa" subtitle="Pipeline de sincronización">
            <div className="p-5">
              <ol className="relative space-y-5 border-l border-slate-200 pl-6">
                {stages.map((st, i) => {
                  const color = st.status === "ok" ? "bg-emerald-500" : st.status === "warn" ? "bg-amber-500" : "bg-rose-500";
                  return (
                    <li key={i} className="relative">
                      <span className={`absolute -left-[31px] grid h-6 w-6 place-items-center rounded-full text-white ${color}`}>
                        {st.status === "ok" ? <IconCheck className="h-3.5 w-3.5" /> : <IconAlert className="h-3.5 w-3.5" />}
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-navy-900">{st.label}</p>
                        <Badge tone={st.status === "ok" ? "green" : st.status === "warn" ? "amber" : "red"}>
                          {st.status === "ok" ? "✓" : st.status === "warn" ? "⚠" : "✕"}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">{st.detail}</p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </Card>

          <Card title="Resumen" className="mt-6">
            <div className="space-y-3 p-5 text-sm">
              <Row label="ID de corrida" value={sync.id} mono />
              <Row label="Tipo" value={sync.type} />
              <Row label="Inicio" value={dateTimeFmt(sync.startedAt)} />
              <Row label="Duración" value={sync.duration} />
              <Row label="Disparador" value={sync.trigger} />
              <Row label="Estado" value={sync.status} tone={sync.status === "exitoso" ? "text-emerald-600" : sync.status === "error" ? "text-rose-600" : "text-amber-600"} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono, tone = "text-navy-900" }: { label: string; value: string; mono?: boolean; tone?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className={`font-semibold ${tone} ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}
