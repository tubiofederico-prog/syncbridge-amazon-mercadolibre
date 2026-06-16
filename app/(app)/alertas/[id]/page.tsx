import Link from "next/link";
import { PageHeader, Card, StatusBadge, Badge, Thumb } from "@/components/ui";
import { IconAlert, IconCheck, IconExternal, IconHistory, IconBox, IconArrowRight, IconBell } from "@/components/Icons";
import { getAlert, getProduct, ALERTS, type AlertType } from "@/lib/mock/data";
import { dateTimeFmt, relTime } from "@/lib/format";

const ACTIONS: Record<AlertType, string[]> = {
  "publicación": [
    "Revisar la ficha técnica y completar atributos obligatorios",
    "Verificar que la imagen principal cumpla la política de Mercado Libre",
    "Reintentar la publicación desde el módulo Mercado Libre",
  ],
  "stock": [
    "Confirmar disponibilidad real en Amazon",
    "Pausar las publicaciones afectadas hasta reponer stock",
    "Activar reabastecimiento automático si corresponde",
  ],
  "precio": [
    "Revisar la regla de markup aplicada al producto",
    "Comparar contra precios de la competencia en Mercado Libre",
    "Recalcular el precio sugerido y sincronizar",
  ],
  "margen": [
    "Ajustar la regla de precios para recuperar margen",
    "Evaluar pausar el producto si el margen es negativo",
    "Revisar comisiones y costos de envío asociados",
  ],
  "sincronización": [
    "Revisar el detalle de la sincronización fallida en Logs",
    "Reintentar la sincronización de los productos con error",
    "Verificar la conexión con la API de Amazon y Mercado Libre",
  ],
};

const TIMELINE = ["Detectada", "Notificada", "En revisión"];

export default function AlertDetail({ params }: { params: { id: string } }) {
  const alert = getAlert(params.id);

  if (!alert) {
    return (
      <div>
        <PageHeader title="Alerta no encontrada" breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Alertas", href: "/alertas" }, { label: params.id }]} />
        <Card><div className="p-8 text-center text-sm text-slate-500">
          No existe una alerta con el ID <span className="font-mono">{params.id}</span>.
          <div className="mt-4"><Link href="/alertas" className="btn-primary">Volver a alertas</Link></div>
        </div></Card>
      </div>
    );
  }

  const product = alert.productId ? getProduct(alert.productId) : undefined;
  const actions = ACTIONS[alert.type];
  const related = ALERTS.filter((a) => a.id !== alert.id && a.type === alert.type).slice(0, 4);
  const currentStep = alert.resolved ? 3 : 2;

  return (
    <div>
      <PageHeader
        title={alert.title}
        subtitle={`Alerta de ${alert.type} · creada ${relTime(alert.createdAt)}`}
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Alertas", href: "/alertas" }, { label: alert.id }]}
        actions={
          <>
            <Link href="/logs" className="btn-secondary"><IconHistory className="h-4 w-4" /> Ver logs relacionados</Link>
            {product && <Link href={`/productos/${product.id}`} className="btn-secondary"><IconBox className="h-4 w-4" /> Ir al producto</Link>}
            <button className="btn-primary"><IconCheck className="h-4 w-4" /> Marcar como resuelta</button>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <StatusBadge value={alert.severity} />
        <Badge tone="slate">{alert.type}</Badge>
        <span className="text-sm text-slate-400">{dateTimeFmt(alert.createdAt)}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Descripción">
            <div className="p-5">
              <div className="flex items-start gap-3">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white ${alert.resolved ? "bg-emerald-500" : alert.severity === "crítica" ? "bg-rose-500" : alert.severity === "media" ? "bg-amber-500" : "bg-cyan-500"}`}>
                  {alert.resolved ? <IconCheck className="h-5 w-5" /> : <IconAlert className="h-5 w-5" />}
                </span>
                <p className="text-sm leading-relaxed text-slate-600">{alert.detail}</p>
              </div>
            </div>
          </Card>

          <Card title="Acciones recomendadas">
            <ul className="divide-y divide-slate-50">
              {actions.map((a, i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-3.5 text-sm">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md border border-slate-300 text-transparent">
                    <IconCheck className="h-3 w-3" />
                  </span>
                  <span className="text-slate-600">{a}</span>
                </li>
              ))}
            </ul>
          </Card>

          {product && (
            <Card title="Producto afectado">
              <Link href={`/productos/${product.id}`} className="flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50">
                <Thumb color={product.color} label={product.name} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-navy-900">{product.name}</p>
                  <p className="text-xs text-slate-400">{product.asin} · {product.category} · margen {product.margin}%</p>
                </div>
                <IconExternal className="h-4 w-4 text-slate-300" />
              </Link>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card title="Línea de tiempo">
            <div className="p-6">
              <ol className="relative ml-3 border-l-2 border-slate-100">
                {TIMELINE.map((step, i) => {
                  const done = i < currentStep;
                  const current = i === currentStep - 1;
                  return (
                    <li key={step} className="mb-6 ml-6 last:mb-0">
                      <span className={`absolute -left-[11px] grid h-5 w-5 place-items-center rounded-full ring-4 ring-white ${done ? "bg-brand-500 text-white" : "bg-slate-200 text-slate-400"}`}>
                        {done ? <IconCheck className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                      </span>
                      <p className={`text-sm font-semibold ${done ? "text-navy-900" : "text-slate-400"}`}>{step}</p>
                      <p className="text-xs text-slate-400">{current ? "En curso" : done ? "Completado" : "Pendiente"}</p>
                    </li>
                  );
                })}
              </ol>
            </div>
          </Card>

          <Card title="Metadatos">
            <div className="space-y-2.5 p-5 text-sm">
              <Row label="ID" value={alert.id} mono />
              <Row label="Tipo" value={alert.type} />
              <Row label="Severidad" value={alert.severity} />
              <Row label="Creada" value={dateTimeFmt(alert.createdAt)} />
              <Row label="Estado" value={alert.resolved ? "Resuelta" : "Abierta"} />
            </div>
          </Card>

          <Card title="Alertas relacionadas" subtitle={`Mismo tipo: ${alert.type}`}>
            <div className="divide-y divide-slate-50">
              {related.map((r) => (
                <Link key={r.id} href={`/alertas/${r.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50">
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-white ${r.resolved ? "bg-emerald-500" : r.severity === "crítica" ? "bg-rose-500" : r.severity === "media" ? "bg-amber-500" : "bg-cyan-500"}`}>
                    <IconAlert className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-navy-900">{r.title}</p>
                    <p className="text-xs text-slate-400">{relTime(r.createdAt)}</p>
                  </div>
                  <IconArrowRight className="h-4 w-4 text-slate-300" />
                </Link>
              ))}
              {related.length === 0 && <div className="px-5 py-6 text-center text-xs text-slate-400">Sin alertas relacionadas.</div>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className={`font-medium capitalize text-navy-900 ${mono ? "font-mono text-xs normal-case" : ""}`}>{value}</span>
    </div>
  );
}
