import Link from "next/link";
import { PageHeader, Card, KpiCard, Thumb, Badge, StatusBadge, CountryChips } from "@/components/ui";
import { IconExternal, IconStar, IconCart, IconShield, IconTrendUp, IconPause, IconPlay, IconEdit, IconAlert, IconSync, IconBox } from "@/components/Icons";
import { getPublication, getProduct, countryByCode } from "@/lib/mock/data";
import { money, compact, dateFmt } from "@/lib/format";

export default function PublicationDetail({ params }: { params: { id: string } }) {
  const pub = getPublication(params.id);

  if (!pub) {
    return (
      <div>
        <PageHeader title="Publicación no encontrada" breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Mercado Libre", href: "/mercadolibre" }, { label: params.id }]} />
        <Card><div className="p-8 text-center text-sm text-slate-500">
          No existe una publicación con el ID <span className="font-mono">{params.id}</span>.
          <div className="mt-4"><Link href="/mercadolibre" className="btn-primary">Volver a publicaciones</Link></div>
        </div></Card>
      </div>
    );
  }

  const product = getProduct(pub.productId);
  const country = countryByCode(pub.country);
  const conversion = pub.visits > 0 ? (pub.sales / pub.visits) * 100 : 0;
  const isError = pub.status === "error";

  return (
    <div>
      <PageHeader
        title={pub.title}
        subtitle={`${pub.mlId} · ${country?.name ?? pub.country} · ${pub.category}`}
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Mercado Libre", href: "/mercadolibre" }, { label: pub.id }]}
        actions={
          <>
            <a href="#" className="btn-secondary"><IconExternal className="h-4 w-4" /> Ver en Mercado Libre</a>
            {pub.status === "pausada" ? (
              <button className="btn-secondary"><IconPlay className="h-4 w-4" /> Reanudar</button>
            ) : (
              <button className="btn-secondary"><IconPause className="h-4 w-4" /> Pausar</button>
            )}
            <button className="btn-primary"><IconEdit className="h-4 w-4" /> Editar</button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <StatusBadge value={pub.status} />
        <CountryChips codes={[pub.country]} />
        <Badge tone="slate">{pub.category}</Badge>
      </div>

      {isError && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rose-500 text-white"><IconAlert className="h-5 w-5" /></span>
            <div>
              <p className="font-semibold text-rose-900">Error de publicación</p>
              <p className="text-sm text-rose-700">{pub.errorMsg}</p>
            </div>
          </div>
          <button className="btn-primary"><IconSync className="h-4 w-4" /> Reintentar publicación</button>
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Visitas" value={compact(pub.visits)} icon={<IconBox className="h-5 w-5" />} accent="cyan" />
        <KpiCard label="Ventas" value={pub.sales} icon={<IconCart className="h-5 w-5" />} accent="green" />
        <KpiCard label="Salud" value={`${Math.round(pub.health * 100)}%`} icon={<IconShield className="h-5 w-5" />} accent={pub.health >= 0.8 ? "green" : "amber"} />
        <KpiCard label="Conversión" value={`${conversion.toFixed(2)}%`} icon={<IconTrendUp className="h-5 w-5" />} accent="violet" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ML-style preview */}
        <div className="lg:col-span-2">
          <Card title="Vista en Mercado Libre">
            <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2">
              <div className="grid place-items-center rounded-xl bg-slate-50 p-8">
                <Thumb color={product?.color ?? "from-slate-500 to-slate-700"} label={pub.title} size="lg" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Nuevo · {pub.sales} vendidos</p>
                <h3 className="mt-1 font-semibold leading-snug text-navy-900">{pub.title}</h3>
                {product && (
                  <div className="mt-1 flex items-center gap-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map((n) => <IconStar key={n} className={`h-3.5 w-3.5 ${n <= Math.round(product.rating) ? "fill-amber-400" : "text-slate-200"}`} />)}
                    <span className="ml-1 text-xs text-slate-400">({product.rating})</span>
                  </div>
                )}
                <p className="mt-3 text-2xl font-bold text-navy-900">{money(pub.price, pub.currency)}</p>
                <p className="text-sm text-emerald-600">en 12x {money(pub.price / 12, pub.currency)} sin interés</p>
                <p className="mt-2 text-sm font-medium text-emerald-600">Envío gratis · Mercado Envíos</p>
                <p className="mt-2 text-xs text-slate-500">Stock disponible: {pub.stock} unidades</p>
                <button className="mt-4 w-full rounded-lg bg-blue-500 py-2.5 text-sm font-semibold text-white">Comprar ahora</button>
                <button className="mt-2 w-full rounded-lg bg-blue-50 py-2.5 text-sm font-semibold text-blue-600">Agregar al carrito</button>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card title="Detalles">
            <div className="space-y-3 p-5 text-sm">
              <Row label="Precio" value={money(pub.price, pub.currency)} />
              <Row label="Moneda" value={pub.currency} />
              <Row label="Stock" value={`${pub.stock} u.`} />
              <Row label="Categoría" value={pub.category} />
              <Row label="País" value={`${country?.flag ?? ""} ${country?.name ?? pub.country}`} />
              <Row label="ML ID" value={pub.mlId} mono />
              <Row label="Creación" value={dateFmt(pub.createdAt)} />
            </div>
          </Card>

          {product && (
            <Card title="Producto vinculado">
              <Link href={`/productos/${product.id}`} className="flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50">
                <Thumb color={product.color} label={product.name} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-navy-900">{product.name}</p>
                  <p className="text-xs text-slate-400">{product.asin} · {money(product.amazonPrice)} en Amazon</p>
                </div>
                <IconExternal className="h-4 w-4 text-slate-300" />
              </Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className={`font-medium text-navy-900 ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}
