import Link from "next/link";
import { PageHeader, Card, StatusBadge, Badge, Thumb } from "@/components/ui";
import { IconCart, IconExternal, IconBox, IconCheck, IconClock, IconUsers, IconDoc } from "@/components/Icons";
import { getSale, getProduct, countryByCode } from "@/lib/mock/data";
import { money, dateTimeFmt, dateFmt } from "@/lib/format";

const STEPS = ["pendiente", "confirmado", "en camino", "entregado"] as const;

export default function SaleDetail({ params }: { params: { id: string } }) {
  const sale = getSale(params.id);

  if (!sale) {
    return (
      <div>
        <PageHeader title="Venta no encontrada" breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Ventas", href: "/ventas" }, { label: params.id }]} />
        <Card><div className="p-8 text-center text-sm text-slate-500">
          No existe una venta con el ID <span className="font-mono">{params.id}</span>.
          <div className="mt-4"><Link href="/ventas" className="btn-primary">Volver a ventas</Link></div>
        </div></Card>
      </div>
    );
  }

  const product = getProduct(sale.productId);
  const country = countryByCode(sale.country);
  const cancelled = sale.status === "cancelado";

  // mock financials
  const qty = 1;
  const unit = sale.price;
  const commission = +(sale.price * 0.13).toFixed(2);
  const cost = +(sale.price * (1 - sale.margin / 100) - commission).toFixed(2);
  const total = +(sale.price - commission).toFixed(2);

  // current step index from status
  const stepIndex = cancelled
    ? -1
    : sale.status === "pendiente" ? 0
    : sale.status === "confirmado" ? 1
    : sale.status === "entregado" ? 3
    : 2;

  const mockAddress = {
    line: ["Av. Corrientes 1234, 4°B", "Rua Augusta 980, Apto 21", "Cra. 13 #45-67", "Av. Reforma 222, Piso 5", "Av. Providencia 1455"][Number(sale.id.slice(2)) % 5],
    city: { AR: "Buenos Aires", BR: "São Paulo", CO: "Bogotá", MX: "Ciudad de México", CL: "Santiago" }[sale.country] ?? "—",
  };

  return (
    <div>
      <PageHeader
        title={`Pedido ${sale.order}`}
        subtitle={`${country?.name ?? sale.country} · ${dateTimeFmt(sale.date)}`}
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Ventas", href: "/ventas" }, { label: sale.id }]}
        actions={
          <>
            <button className="btn-secondary"><IconUsers className="h-4 w-4" /> Contactar comprador</button>
            <button className="btn-primary"><IconDoc className="h-4 w-4" /> Imprimir etiqueta</button>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <StatusBadge value={sale.status} />
        <Badge tone="slate"><span className="font-mono">{sale.order}</span></Badge>
        <span className="text-sm text-slate-400">{dateFmt(sale.date)}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Order summary */}
          <Card title="Resumen del pedido">
            <div className="p-5">
              <Link href={`/productos/${sale.productId}`} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50">
                <Thumb color={product?.color ?? "from-slate-500 to-slate-700"} label={sale.product} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy-900">{sale.product}</p>
                  <p className="text-xs text-slate-400">{product?.asin ?? "—"} · {product?.brand ?? ""} · {product?.category ?? ""}</p>
                  <p className="mt-1 text-xs text-brand-600">Ver ficha del producto →</p>
                </div>
                <IconExternal className="h-4 w-4 text-slate-300" />
              </Link>

              <div className="mt-5 space-y-2.5 text-sm">
                <Row label="Cantidad" value={`${qty} unidad`} />
                <Row label="Precio unitario" value={money(unit, sale.currency)} />
                <Row label="Comisión Mercado Libre (13%)" value={`- ${money(commission, sale.currency)}`} tone="rose" />
                <Row label="Costo estimado (Amazon)" value={money(cost, sale.currency)} tone="slate" />
                <Row label="Margen" value={`${sale.margin}%`} tone={sale.margin < 8 ? "rose" : "emerald"} />
                <div className="my-1 border-t border-dashed border-slate-200" />
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-navy-900">Total recibido</span>
                  <span className="text-xl font-bold text-navy-900">{money(total, sale.currency)}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Timeline */}
          <Card title="Estado del pedido">
            <div className="p-6">
              {cancelled ? (
                <div className="flex items-center gap-3 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-rose-500 text-white"><IconClock className="h-4 w-4" /></span>
                  Este pedido fue cancelado. No se realizaron envíos ni cobros.
                </div>
              ) : (
                <ol className="relative ml-3 border-l-2 border-slate-100">
                  {STEPS.map((step, i) => {
                    const done = i <= stepIndex;
                    const current = i === stepIndex;
                    return (
                      <li key={step} className="mb-6 ml-6 last:mb-0">
                        <span className={`absolute -left-[11px] grid h-5 w-5 place-items-center rounded-full ring-4 ring-white ${done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-400"}`}>
                          {done ? <IconCheck className="h-3 w-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                        </span>
                        <p className={`text-sm font-semibold capitalize ${done ? "text-navy-900" : "text-slate-400"}`}>{step}</p>
                        <p className="text-xs text-slate-400">
                          {current ? "Estado actual" : done ? "Completado" : "Pendiente"}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card title="Comprador">
            <div className="p-5 text-sm">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 font-bold text-white">{sale.buyer.slice(0, 2).toUpperCase()}</span>
                <div>
                  <p className="font-semibold text-navy-900">{sale.buyer}</p>
                  <p className="text-xs text-slate-400">Comprador Mercado Libre</p>
                </div>
              </div>
              <div className="mt-4 space-y-2.5">
                <Row label="País" value={`${country?.flag ?? ""} ${country?.name ?? sale.country}`} />
                <Row label="Dirección" value={mockAddress.line} />
                <Row label="Ciudad" value={mockAddress.city} />
              </div>
            </div>
          </Card>

          <Card title="Pago y envío">
            <div className="space-y-3 p-5 text-sm">
              <div className="flex items-center gap-3 rounded-xl bg-cyan-50 px-3 py-2.5 ring-1 ring-inset ring-cyan-100">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-cyan-500 text-white"><IconCart className="h-4 w-4" /></span>
                <div>
                  <p className="font-medium text-navy-900">Mercado Pago</p>
                  <p className="text-xs text-slate-500">Acreditado · 12x sin interés</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-3 py-2.5 ring-1 ring-inset ring-emerald-100">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-500 text-white"><IconBox className="h-4 w-4" /></span>
                <div>
                  <p className="font-medium text-navy-900">Mercado Envíos Full</p>
                  <p className="text-xs text-slate-500">Envío gratis · entrega 48h</p>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Datos del pedido">
            <div className="space-y-2.5 p-5 text-sm">
              <Row label="ID interno" value={sale.id} mono />
              <Row label="Orden ML" value={sale.order} mono />
              <Row label="Sitio" value={country?.site ?? "—"} />
              <Row label="Fecha" value={dateTimeFmt(sale.date)} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono, tone }: { label: string; value: string; mono?: boolean; tone?: "rose" | "emerald" | "slate" }) {
  const color = tone === "rose" ? "text-rose-600" : tone === "emerald" ? "text-emerald-600" : tone === "slate" ? "text-slate-500" : "text-navy-900";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className={`text-right font-medium ${color} ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}
