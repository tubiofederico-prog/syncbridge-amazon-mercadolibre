import Link from "next/link";
import { PageHeader, Card, Thumb, StatusBadge, Badge, CountryChips } from "@/components/ui";
import { IconEdit, IconHistory, IconStore, IconStar, IconArrowRight, IconBox } from "@/components/Icons";
import { getProduct, PUBLICATIONS, countryByCode } from "@/lib/mock/data";
import { money, pct, relTime } from "@/lib/format";

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const product = getProduct(params.id);

  if (!product) {
    return (
      <div>
        <PageHeader
          title="Producto no encontrado"
          breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Productos", href: "/productos" }, { label: "No encontrado" }]}
        />
        <Card className="p-10 text-center">
          <p className="text-slate-500">No existe ningún producto con el identificador <span className="font-mono font-semibold text-slate-700">{params.id}</span>.</p>
          <Link href="/productos" className="btn-primary mt-5 inline-flex">Volver a Productos</Link>
        </Card>
      </div>
    );
  }

  const commissionRate = 0.13;
  const markup = +(product.suggestedPrice / product.amazonPrice).toFixed(2);
  const commission = +(product.suggestedPrice * commissionRate).toFixed(2);
  const cost = +(product.amazonPrice * 1.05 + commission).toFixed(2);
  const estMargin = +(product.suggestedPrice - cost).toFixed(2);
  const marginTone =
    product.margin >= 18 ? "text-emerald-600" : product.margin >= 8 ? "text-amber-600" : "text-rose-600";

  const pubs = PUBLICATIONS.filter((p) => p.productId === product.id);

  const attributes: [string, string][] = [
    ["Marca", product.brand],
    ["Categoría", product.category],
    ["Modelo", `${product.brand.slice(0, 3).toUpperCase()}-${product.id.split("-")[1]}`],
    ["Peso", `${(0.3 + (product.reviews % 30) / 10).toFixed(2)} kg`],
    ["Garantía", "12 meses (fabricante)"],
    ["Dimensiones", `${15 + (product.reviews % 20)} × ${10 + (product.reviews % 12)} × ${4 + (product.reviews % 6)} cm`],
    ["Origen", "Importado vía Amazon Prime"],
    ["Condición", "Nuevo"],
  ];

  return (
    <div>
      <PageHeader
        title={product.name}
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Productos", href: "/productos" },
          { label: product.name },
        ]}
        actions={
          <>
            <Link href={`/productos/${product.id}/editar`} className="btn-secondary inline-flex items-center gap-1.5">
              <IconEdit className="h-4 w-4" /> Editar
            </Link>
            <Link href={`/productos/${product.id}/historial`} className="btn-secondary inline-flex items-center gap-1.5">
              <IconHistory className="h-4 w-4" /> Historial
            </Link>
            <Link href={`/mercadolibre/crear?producto=${product.id}`} className="btn-primary inline-flex items-center gap-1.5">
              <IconStore className="h-4 w-4" /> Publicar en Mercado Libre
            </Link>
          </>
        }
      />

      {/* Big header */}
      <Card className="mb-6 p-6">
        <div className="flex flex-wrap items-center gap-5">
          <Thumb color={product.color} label={product.name} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-navy-900">{product.name}</h2>
              <StatusBadge value={product.status} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-500">
              <span><span className="text-slate-400">Marca:</span> <span className="font-medium text-slate-700">{product.brand}</span></span>
              <span><span className="text-slate-400">SKU:</span> <span className="font-mono text-slate-700">{product.sku}</span></span>
              <span><span className="text-slate-400">ASIN:</span> <span className="font-mono text-slate-700">{product.asin}</span></span>
              <span className="inline-flex items-center gap-1">
                <IconStar className="h-4 w-4 text-amber-400" />
                <span className="font-medium text-slate-700">{product.rating}</span>
                <span className="text-slate-400">({product.reviews.toLocaleString("es-AR")} reseñas)</span>
              </span>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-2">
          <Card title="Galería" subtitle="Imágenes simuladas del producto">
            <div className="grid grid-cols-4 gap-3 p-5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="aspect-square overflow-hidden rounded-xl ring-1 ring-slate-100">
                  <div className={`grid h-full w-full place-items-center bg-gradient-to-br ${product.color} text-2xl font-bold text-white`}>
                    {product.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Descripción">
            <div className="space-y-3 p-5 text-sm leading-relaxed text-slate-600">
              <p>
                {product.name} de la marca <span className="font-semibold text-slate-800">{product.brand}</span>, importado
                directamente desde Amazon Prime dentro de la categoría {product.category}. Producto premium con excelente
                relación calidad-precio y una valoración promedio de {product.rating}/5 según {product.reviews.toLocaleString("es-AR")} reseñas verificadas.
              </p>
              <p>
                Diseñado para ofrecer máximo rendimiento y durabilidad, incluye garantía oficial de 12 meses del fabricante.
                Ideal para revender en los marketplaces de Mercado Libre de la región con sincronización automática de stock y precios.
              </p>
              <ul className="ml-5 list-disc space-y-1 text-slate-500">
                <li>Calidad premium certificada por el fabricante.</li>
                <li>Stock sincronizado en tiempo real desde Amazon.</li>
                <li>Precio recalculado automáticamente según markup y comisión de Mercado Libre.</li>
                <li>Disponible para publicación en {product.countries.length} {product.countries.length === 1 ? "país" : "países"}.</li>
              </ul>
            </div>
          </Card>

          <Card title="Atributos técnicos" subtitle="Ficha de producto (datos simulados)">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-50">
                  {attributes.map(([k, v]) => (
                    <tr key={k} className="hover:bg-slate-50">
                      <td className="w-1/3 px-5 py-3 text-slate-500">{k}</td>
                      <td className="px-5 py-3 font-medium text-slate-800">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card
            title="Publicaciones de este producto"
            subtitle={`${pubs.length} ${pubs.length === 1 ? "publicación" : "publicaciones"} en Mercado Libre`}
            action={
              <Link href={`/mercadolibre/crear?producto=${product.id}`} className="btn-ghost inline-flex items-center gap-1 text-xs">
                <IconArrowRight className="h-3.5 w-3.5" /> Nueva publicación
              </Link>
            }
          >
            {pubs.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
                  <IconStore className="h-6 w-6" />
                </div>
                <p className="text-sm text-slate-500">Este producto aún no tiene publicaciones en Mercado Libre.</p>
                <Link href={`/mercadolibre/crear?producto=${product.id}`} className="btn-primary inline-flex">Publicar ahora</Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-3">ID Publicación</th>
                      <th className="px-5 py-3">País</th>
                      <th className="px-5 py-3">Precio</th>
                      <th className="px-5 py-3">Stock</th>
                      <th className="px-5 py-3">Visitas</th>
                      <th className="px-5 py-3">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {pubs.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <Link href={`/mercadolibre/${p.id}`} className="font-mono text-brand-600 hover:underline">{p.mlId}</Link>
                        </td>
                        <td className="px-5 py-3">{countryByCode(p.country)?.flag} {p.country}</td>
                        <td className="px-5 py-3 font-medium text-slate-800">{money(p.price, p.currency)}</td>
                        <td className="px-5 py-3">{p.stock}</td>
                        <td className="px-5 py-3 text-slate-500">{p.visits.toLocaleString("es-AR")}</td>
                        <td className="px-5 py-3"><StatusBadge value={p.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          <Card title="Precios y margen">
            <div className="space-y-3 p-5 text-sm">
              <Row label="Precio Amazon" value={money(product.amazonPrice)} />
              <Row label="Markup aplicado" value={`${markup}x`} />
              <Row label="Costo estimado" value={money(cost)} />
              <Row label="Comisión ML (13%)" value={`- ${money(commission)}`} />
              <div className="my-2 border-t border-dashed border-slate-200" />
              <Row label="Precio sugerido ML" value={money(product.suggestedPrice)} strong />
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Margen estimado</span>
                <span className={`font-bold ${marginTone}`}>{money(estMargin)} · {pct(product.margin)}</span>
              </div>
            </div>
          </Card>

          <Card title="Stock y disponibilidad">
            <div className="space-y-3 p-5 text-sm">
              <div className="flex items-center gap-3">
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${product.stock === 0 ? "bg-rose-50 text-rose-500" : "bg-emerald-50 text-emerald-500"}`}>
                  <IconBox className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-navy-900">{product.stock}</p>
                  <p className="text-xs text-slate-400">unidades disponibles</p>
                </div>
              </div>
              <Row
                label="Disponibilidad"
                valueNode={product.stock === 0 ? <Badge tone="red" dot>Sin stock</Badge> : product.stock < 10 ? <Badge tone="amber" dot>Stock bajo</Badge> : <Badge tone="green" dot>Disponible</Badge>}
              />
              <Row label="Última actualización" value={relTime(product.updatedAt)} />
            </div>
          </Card>

          <Card title="Países publicados">
            <div className="flex items-center justify-between p-5">
              <CountryChips codes={product.countries} />
              <span className="text-sm text-slate-500">{product.countries.length} {product.countries.length === 1 ? "país" : "países"}</span>
            </div>
          </Card>

          <Card title="Sincronización">
            <div className="space-y-3 p-5 text-sm">
              <Row label="Estado de sync" valueNode={<StatusBadge value={product.syncState} />} />
              <Row label="Sincronizado" value={relTime(product.updatedAt)} />
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                {product.syncState === "ok"
                  ? "Precio y stock alineados con Amazon."
                  : product.syncState === "diferencia"
                  ? "Existen diferencias entre Amazon y Mercado Libre. Se resolverán en la próxima sincronización."
                  : "La última sincronización presentó errores. Revisar la publicación."}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, valueNode, strong }: { label: string; value?: string; valueNode?: React.ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-500">{label}</span>
      {valueNode ?? <span className={strong ? "font-bold text-navy-900" : "font-medium text-slate-800"}>{value}</span>}
    </div>
  );
}
