"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHeader, Card, Thumb, StatusBadge, Badge, CountryChips } from "@/components/ui";
import { IconCheck, IconBox } from "@/components/Icons";
import { getProduct, CATEGORIES, COUNTRIES } from "@/lib/mock/data";
import { money, pct } from "@/lib/format";

const STATUSES = ["publicado", "importado", "borrador", "error", "pausado"];

export default function ProductEditPage() {
  const params = useParams();
  const id = String(params.id);
  const product = getProduct(id);

  if (!product) {
    return (
      <div>
        <PageHeader
          title="Producto no encontrado"
          breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Productos", href: "/productos" }, { label: "No encontrado" }]}
        />
        <Card className="p-10 text-center">
          <p className="text-slate-500">No existe ningún producto con el identificador <span className="font-mono font-semibold text-slate-700">{id}</span>.</p>
          <Link href="/productos" className="btn-primary mt-5 inline-flex">Volver a Productos</Link>
        </Card>
      </div>
    );
  }

  const [name, setName] = useState(product.name);
  const [category, setCategory] = useState(product.category);
  const [brand, setBrand] = useState(product.brand);
  const [description, setDescription] = useState(
    `${product.name} de la marca ${product.brand}. Importado desde Amazon Prime. Garantía oficial 12 meses.`
  );
  const [amazonPrice, setAmazonPrice] = useState(product.amazonPrice);
  const [markup, setMarkup] = useState(+(product.suggestedPrice / product.amazonPrice).toFixed(2));
  const [suggestedPrice, setSuggestedPrice] = useState(product.suggestedPrice);
  const [stock, setStock] = useState(product.stock);
  const [status, setStatus] = useState(product.status);
  const [countries, setCountries] = useState<string[]>(product.countries);
  const [saved, setSaved] = useState(false);

  // Live margin
  const commission = +(suggestedPrice * 0.13).toFixed(2);
  const cost = +(amazonPrice * 1.05 + commission).toFixed(2);
  const estMargin = +(suggestedPrice - cost).toFixed(2);
  const marginPct = suggestedPrice > 0 ? +(((suggestedPrice - cost) / suggestedPrice) * 100).toFixed(1) : 0;
  const marginTone = marginPct >= 18 ? "text-emerald-600" : marginPct >= 8 ? "text-amber-600" : "text-rose-600";

  const toggleCountry = (code: string) =>
    setCountries((cs) => (cs.includes(code) ? cs.filter((c) => c !== code) : [...cs, code]));

  const onChangeMarkup = (v: number) => {
    setMarkup(v);
    setSuggestedPrice(+(amazonPrice * v).toFixed(2));
  };
  const onChangeAmazon = (v: number) => {
    setAmazonPrice(v);
    setSuggestedPrice(+(v * markup).toFixed(2));
  };

  return (
    <div>
      <PageHeader
        title={`Editar: ${product.name}`}
        subtitle="Edición visual del producto · los cambios no se persisten (demo)"
        breadcrumb={[
          { label: "Inicio", href: "/" },
          { label: "Productos", href: "/productos" },
          { label: product.name, href: `/productos/${product.id}` },
          { label: "Editar" },
        ]}
      />

      {saved && (
        <div className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
          <IconCheck className="h-5 w-5" /> Cambios guardados (simulado). No se realizó ninguna escritura real.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <div className="space-y-6 lg:col-span-2">
          <Card title="Información general">
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Field label="Nombre del producto" className="sm:col-span-2">
                <input className="input" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} />
              </Field>
              <Field label="SKU (no editable)">
                <input className="input cursor-not-allowed bg-slate-50 text-slate-500" value={product.sku} readOnly />
              </Field>
              <Field label="Marca">
                <input className="input" value={brand} onChange={(e) => { setBrand(e.target.value); setSaved(false); }} />
              </Field>
              <Field label="Categoría">
                <select className="input" value={category} onChange={(e) => { setCategory(e.target.value); setSaved(false); }}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Estado">
                <select className="input" value={status} onChange={(e) => { setStatus(e.target.value as typeof status); setSaved(false); }}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </Field>
              <Field label="Descripción" className="sm:col-span-2">
                <textarea className="input min-h-[110px]" value={description} onChange={(e) => { setDescription(e.target.value); setSaved(false); }} />
              </Field>
            </div>
          </Card>

          <Card title="Precios y stock">
            <div className="grid gap-4 p-5 sm:grid-cols-3">
              <Field label="Precio Amazon (USD)">
                <input type="number" step="0.01" className="input" value={amazonPrice} onChange={(e) => { onChangeAmazon(+e.target.value); setSaved(false); }} />
              </Field>
              <Field label="Markup">
                <input type="number" step="0.01" className="input" value={markup} onChange={(e) => { onChangeMarkup(+e.target.value); setSaved(false); }} />
              </Field>
              <Field label="Precio ML sugerido (USD)">
                <input type="number" step="0.01" className="input" value={suggestedPrice} onChange={(e) => { setSuggestedPrice(+e.target.value); setSaved(false); }} />
              </Field>
              <Field label="Stock disponible" className="sm:col-span-3">
                <input type="number" className="input sm:max-w-xs" value={stock} onChange={(e) => { setStock(+e.target.value); setSaved(false); }} />
              </Field>
            </div>
          </Card>

          <Card title="Países de publicación">
            <div className="flex flex-wrap gap-2 p-5">
              {COUNTRIES.map((c) => {
                const active = countries.includes(c.code);
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => { toggleCountry(c.code); setSaved(false); }}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${active ? "border-brand-500 bg-brand-50 text-brand-700 ring-1 ring-brand-200" : "border-slate-200 text-slate-500 hover:bg-slate-50"}`}
                  >
                    <span className="text-base">{c.flag}</span>
                    {c.name}
                    {active && <IconCheck className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          </Card>

          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSaved(true)} className="btn-primary inline-flex items-center gap-1.5">
              <IconCheck className="h-4 w-4" /> Guardar cambios
            </button>
            <Link href={`/productos/${product.id}`} className="btn-secondary">Cancelar</Link>
          </div>
        </div>

        {/* Live preview */}
        <div className="space-y-6">
          <Card title="Vista previa en vivo" subtitle="Se actualiza con tus cambios">
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-3">
                <Thumb color={product.color} label={name || product.name} size="lg" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-navy-900">{name || "Sin nombre"}</p>
                  <p className="text-xs text-slate-400">{brand} · {category}</p>
                  <div className="mt-1"><StatusBadge value={status} /></div>
                </div>
              </div>
              <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
                <Row label="Precio Amazon" value={money(amazonPrice)} />
                <Row label="Markup" value={`${markup}x`} />
                <Row label="Costo estimado" value={money(cost)} />
                <Row label="Comisión ML (13%)" value={`- ${money(commission)}`} />
                <div className="my-1 border-t border-dashed border-slate-200" />
                <Row label="Precio sugerido ML" value={money(suggestedPrice)} strong />
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Margen estimado</span>
                  <span className={`font-bold ${marginTone}`}>{money(estMargin)} · {pct(marginPct)}</span>
                </div>
              </div>
              {marginPct < 8 && (
                <Badge tone="red" dot>Margen por debajo del mínimo (8%)</Badge>
              )}
              <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm">
                <span className="inline-flex items-center gap-2 text-slate-500"><IconBox className="h-4 w-4" /> Stock</span>
                <span className="font-semibold text-navy-900">{stock} u.</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Países</span>
                {countries.length ? <CountryChips codes={countries} /> : <span className="text-xs text-slate-400">Ninguno</span>}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="label mb-1.5 block">{label}</label>
      {children}
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-500">{label}</span>
      <span className={strong ? "font-bold text-navy-900" : "font-medium text-slate-800"}>{value}</span>
    </div>
  );
}
