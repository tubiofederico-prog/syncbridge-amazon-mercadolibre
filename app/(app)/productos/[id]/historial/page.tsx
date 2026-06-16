import Link from "next/link";
import { PageHeader, Card, Thumb, Badge } from "@/components/ui";
import { IconTag, IconBox, IconStore, IconEdit, IconDownload, IconArrowRight } from "@/components/Icons";
import { getProduct, PRODUCT_HISTORY } from "@/lib/mock/data";
import { relTime, dateTimeFmt } from "@/lib/format";

const FILTERS = ["Todos", "Precio", "Stock", "Publicación", "Edición"];

function eventMeta(action: string): { icon: React.ReactNode; ring: string; bg: string } {
  const a = action.toLowerCase();
  if (a.includes("precio")) return { icon: <IconTag className="h-4 w-4" />, ring: "ring-amber-200", bg: "bg-amber-50 text-amber-600" };
  if (a.includes("stock")) return { icon: <IconBox className="h-4 w-4" />, ring: "ring-cyan-200", bg: "bg-cyan-50 text-cyan-600" };
  if (a.includes("public")) return { icon: <IconStore className="h-4 w-4" />, ring: "ring-emerald-200", bg: "bg-emerald-50 text-emerald-600" };
  if (a.includes("edit")) return { icon: <IconEdit className="h-4 w-4" />, ring: "ring-violet-200", bg: "bg-violet-50 text-violet-600" };
  if (a.includes("import")) return { icon: <IconDownload className="h-4 w-4" />, ring: "ring-blue-200", bg: "bg-blue-50 text-blue-600" };
  return { icon: <IconEdit className="h-4 w-4" />, ring: "ring-slate-200", bg: "bg-slate-100 text-slate-500" };
}

export default function ProductHistoryPage({ params }: { params: { id: string } }) {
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

  return (
    <div>
      <PageHeader
        title={`Historial: ${product.name}`}
        subtitle="Registro cronológico de cambios del producto"
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Productos", href: "/productos" },
          { label: product.name, href: `/productos/${product.id}` },
          { label: "Historial" },
        ]}
        actions={
          <Link href={`/productos/${product.id}`} className="btn-secondary inline-flex items-center gap-1.5">
            <IconArrowRight className="h-4 w-4 rotate-180" /> Volver al detalle
          </Link>
        }
      />

      <Card className="mb-6 p-5">
        <div className="flex flex-wrap items-center gap-4">
          <Thumb color={product.color} label={product.name} size="md" />
          <div>
            <p className="font-semibold text-navy-900">{product.name}</p>
            <p className="text-xs text-slate-400">SKU {product.sku} · {PRODUCT_HISTORY.length} eventos registrados</p>
          </div>
        </div>
      </Card>

      {/* Filter chips (visual only) */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {FILTERS.map((f, i) => (
          <button
            key={f}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${i === 0 ? "bg-brand-600 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50"}`}
          >
            {f}
          </button>
        ))}
      </div>

      <Card title="Línea de tiempo">
        <div className="p-5">
          <ol className="relative ml-4 space-y-6 border-l border-slate-200 pl-8">
            {PRODUCT_HISTORY.map((ev, i) => {
              const m = eventMeta(ev.action);
              return (
                <li key={i} className="relative">
                  <span className={`absolute -left-[3.05rem] grid h-8 w-8 place-items-center rounded-full bg-white ring-2 ${m.ring}`}>
                    <span className={`grid h-7 w-7 place-items-center rounded-full ${m.bg}`}>{m.icon}</span>
                  </span>
                  <div className="rounded-xl border border-slate-100 p-4 transition hover:shadow-card-hover">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-navy-900">{ev.action}</p>
                      <span className="text-xs text-slate-400" title={dateTimeFmt(ev.at)}>{relTime(ev.at)}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{ev.detail}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <Badge tone="slate">
                        <span className="grid h-4 w-4 place-items-center rounded-full bg-brand-600 text-[9px] font-bold text-white">
                          {ev.user.split(/[.\s_]/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                        </span>
                        {ev.user}
                      </Badge>
                      <span className="text-xs text-slate-400">{dateTimeFmt(ev.at)}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </Card>
    </div>
  );
}
