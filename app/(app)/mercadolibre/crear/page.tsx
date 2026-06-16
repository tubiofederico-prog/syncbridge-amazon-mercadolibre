"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PageHeader, Card, Thumb, Badge, StatusBadge, MockNotice } from "@/components/ui";
import { IconSearch, IconCheck, IconStore, IconStar, IconArrowRight, IconPlus, IconBox } from "@/components/Icons";
import { PRODUCTS, COUNTRIES } from "@/lib/mock/data";
import { money } from "@/lib/format";

const STEPS = [
  "Producto",
  "Validación",
  "Marketplace",
  "Precio y stock",
  "Vista previa",
  "Confirmación",
];

const VALIDATIONS = [
  "Título dentro del límite de caracteres",
  "Imágenes con fondo permitido (4 cargadas)",
  "Ficha técnica completa (atributos obligatorios)",
  "Categoría mapeada correctamente",
  "Marca registrada en catálogo ML",
  "Descripción sin términos prohibidos",
];

export default function CrearPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-400">Cargando…</div>}>
      <Wizard />
    </Suspense>
  );
}

function Wizard() {
  const params = useSearchParams();
  const preId = params.get("producto");
  const preIdx = preId ? PRODUCTS.findIndex((p) => p.id === preId) : -1;

  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string | null>(preIdx >= 0 ? PRODUCTS[preIdx].id : null);
  const [q, setQ] = useState("");
  const [countries, setCountries] = useState<string[]>(["AR", "BR"]);
  const [tipo, setTipo] = useState<"clasica" | "premium">("clasica");
  const [envios, setEnvios] = useState(true);
  const [price, setPrice] = useState(94.5);
  const [stock, setStock] = useState(42);

  const product = PRODUCTS.find((p) => p.id === selected) ?? null;
  const matches = q
    ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.asin.toLowerCase().includes(q.toLowerCase())).slice(0, 8)
    : PRODUCTS.slice(0, 8);

  const cost = product ? product.amazonPrice * 1.05 : 60;
  const commission = tipo === "premium" ? 0.16 : 0.13;
  const margin = price > 0 ? ((price - cost - price * commission) / price) * 100 : 0;

  const toggleCountry = (c: string) =>
    setCountries((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const canNext = step === 0 ? !!selected : true;
  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  return (
    <div>
      <PageHeader
        title="Crear publicación"
        subtitle="Asistente de publicación en Mercado Libre"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Mercado Libre", href: "/mercadolibre" }, { label: "Crear" }]}
        actions={<MockNotice>flujo simulado</MockNotice>}
      />

      {/* Stepper */}
      <div className="mb-6 overflow-x-auto">
        <div className="flex min-w-max items-center gap-2">
          {STEPS.map((label, i) => {
            const done = i < step;
            const current = i === step;
            return (
              <div key={label} className="flex items-center gap-2">
                <div className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition ${current ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200" : done ? "text-emerald-600" : "text-slate-400"}`}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${current ? "bg-brand-500 text-white" : done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                    {done ? <IconCheck className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span className="whitespace-nowrap">{label}</span>
                </div>
                {i < STEPS.length - 1 && <span className={`h-px w-6 ${done ? "bg-emerald-300" : "bg-slate-200"}`} />}
              </div>
            );
          })}
        </div>
      </div>

      <Card>
        <div className="p-6">
          {/* Step 1: Producto */}
          {step === 0 && (
            <div>
              <h3 className="mb-1 font-semibold text-navy-900">Seleccioná un producto</h3>
              <p className="mb-4 text-sm text-slate-500">Elegí el producto del catálogo a publicar</p>
              <div className="relative mb-4 max-w-md">
                <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o ASIN…" className="input pl-9" />
              </div>
              <div className="space-y-2">
                {matches.map((p) => {
                  const on = selected === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setSelected(p.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${on ? "border-brand-500 bg-brand-50/50 ring-1 ring-brand-200" : "border-slate-200 hover:bg-slate-50"}`}
                    >
                      <Thumb color={p.color} label={p.name} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-navy-900">{p.name}</p>
                        <p className="text-xs text-slate-400">{p.asin} · {p.category} · {money(p.suggestedPrice)}</p>
                      </div>
                      {on && <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-500 text-white"><IconCheck className="h-3.5 w-3.5" /></span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Validación */}
          {step === 1 && (
            <div>
              <h3 className="mb-1 font-semibold text-navy-900">Validación de datos</h3>
              <p className="mb-4 text-sm text-slate-500">Verificación previa a la publicación</p>
              <div className="space-y-2">
                {VALIDATIONS.map((v) => (
                  <div key={v} className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/40 px-4 py-3">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-white"><IconCheck className="h-3.5 w-3.5" /></span>
                    <span className="text-sm text-navy-900">{v}</span>
                    <Badge tone="green" dot>OK</Badge>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <IconCheck className="h-4 w-4" /> Todas las validaciones pasaron. El producto está listo para publicar.
              </div>
            </div>
          )}

          {/* Step 3: Marketplace */}
          {step === 2 && (
            <div>
              <h3 className="mb-1 font-semibold text-navy-900">Configuración de marketplace</h3>
              <p className="mb-4 text-sm text-slate-500">Países, tipo de publicación y envíos</p>
              <label className="label">Países de publicación</label>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {COUNTRIES.map((c) => {
                  const on = countries.includes(c.code);
                  return (
                    <button key={c.code} onClick={() => toggleCountry(c.code)} className={`flex items-center gap-2 rounded-xl border p-3 text-left transition ${on ? "border-brand-500 bg-brand-50/50" : "border-slate-200 hover:bg-slate-50"}`}>
                      <span className={`grid h-5 w-5 place-items-center rounded border ${on ? "border-brand-500 bg-brand-500 text-white" : "border-slate-300"}`}>{on && <IconCheck className="h-3 w-3" />}</span>
                      <span className="text-sm font-medium text-navy-900">{c.flag} {c.name}</span>
                      <span className="ml-auto text-xs text-slate-400">{c.site}</span>
                    </button>
                  );
                })}
              </div>

              <label className="label mt-6">Tipo de publicación</label>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {([["clasica", "Clásica", "Comisión 13% · sin cuotas sin interés"], ["premium", "Premium", "Comisión 16% · cuotas sin interés"]] as const).map(([key, t, d]) => (
                  <button key={key} onClick={() => setTipo(key)} className={`rounded-xl border p-4 text-left transition ${tipo === key ? "border-brand-500 bg-brand-50/50 ring-1 ring-brand-200" : "border-slate-200 hover:bg-slate-50"}`}>
                    <p className="font-semibold text-navy-900">{t}</p>
                    <p className="text-xs text-slate-500">{d}</p>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 p-4">
                <div>
                  <p className="text-sm font-medium text-navy-900">Mercado Envíos</p>
                  <p className="text-xs text-slate-400">Habilita envíos gestionados por ML</p>
                </div>
                <button onClick={() => setEnvios((v) => !v)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${envios ? "bg-brand-500" : "bg-slate-300"}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${envios ? "left-[22px]" : "left-0.5"}`} />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Precio / margen / stock */}
          {step === 3 && (
            <div>
              <h3 className="mb-1 font-semibold text-navy-900">Precio, margen y stock</h3>
              <p className="mb-4 text-sm text-slate-500">Definí el precio de venta y disponibilidad</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label">Precio de venta (USD)</label>
                  <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="input mt-1.5" />
                </div>
                <div>
                  <label className="label">Stock disponible</label>
                  <input type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} className="input mt-1.5" />
                </div>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Costo estimado</p>
                  <p className="mt-1 text-lg font-bold text-navy-900">{money(cost)}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Comisión ML ({Math.round(commission * 100)}%)</p>
                  <p className="mt-1 text-lg font-bold text-navy-900">{money(price * commission)}</p>
                </div>
                <div className={`rounded-xl p-4 ${margin >= 8 ? "bg-emerald-50" : "bg-amber-50"}`}>
                  <p className="text-xs text-slate-500">Margen estimado</p>
                  <p className={`mt-1 text-lg font-bold ${margin >= 8 ? "text-emerald-700" : "text-amber-700"}`}>{margin.toFixed(1)}%</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Vista previa */}
          {step === 4 && product && (
            <div>
              <h3 className="mb-1 font-semibold text-navy-900">Vista previa de publicación</h3>
              <p className="mb-4 text-sm text-slate-500">Así se verá tu producto en Mercado Libre</p>
              <div className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
                <div className="grid grid-cols-1 sm:grid-cols-2">
                  <div className="grid place-items-center bg-slate-50 p-8">
                    <Thumb color={product.color} label={product.name} size="lg" />
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-slate-400">Nuevo · {product.reviews} vendidos</p>
                    <h4 className="mt-1 font-semibold leading-snug text-navy-900">{product.name}</h4>
                    <div className="mt-1 flex items-center gap-1 text-amber-500">
                      {[1, 2, 3, 4, 5].map((n) => <IconStar key={n} className={`h-3.5 w-3.5 ${n <= Math.round(product.rating) ? "fill-amber-400" : "text-slate-200"}`} />)}
                      <span className="ml-1 text-xs text-slate-400">({product.rating})</span>
                    </div>
                    <p className="mt-3 text-2xl font-bold text-navy-900">{money(price)}</p>
                    <p className="text-sm text-emerald-600">en 12x {money(price / 12)} sin interés</p>
                    {envios && <p className="mt-2 text-sm font-medium text-emerald-600">Envío gratis · Mercado Envíos</p>}
                    <p className="mt-2 text-xs text-slate-500">Stock disponible: {stock} unidades</p>
                    <div className="mt-3 flex flex-wrap gap-1">{countries.map((c) => <Badge key={c} tone="blue">{COUNTRIES.find((x) => x.code === c)?.flag} {c}</Badge>)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {step === 4 && !product && <p className="text-sm text-slate-400">Seleccioná un producto en el paso 1.</p>}

          {/* Step 6: Confirmación */}
          {step === 5 && (
            <div className="relative overflow-hidden py-8 text-center">
              <div className="pointer-events-none absolute inset-0 flex justify-around opacity-60">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className={`h-2 w-2 rounded-sm ${["bg-brand-400", "bg-emerald-400", "bg-amber-400", "bg-rose-400", "bg-cyan-400"][i % 5]}`} style={{ marginTop: `${(i % 5) * 18}px` }} />
                ))}
              </div>
              <div className="relative">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-white shadow-lg">
                  <IconCheck className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-navy-900">Publicación creada (simulado)</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {product?.name} se publicó en {countries.length} marketplace{countries.length !== 1 ? "s" : ""}.
                </p>
                <div className="mt-3 flex justify-center gap-2"><StatusBadge value="activa" /><Badge tone="slate">{tipo === "premium" ? "Premium" : "Clásica"}</Badge></div>
                <div className="mt-6 flex justify-center gap-3">
                  <Link href="/mercadolibre" className="btn-primary"><IconStore className="h-4 w-4" /> Ver publicaciones</Link>
                  <button onClick={() => { setStep(0); setSelected(null); }} className="btn-secondary"><IconPlus className="h-4 w-4" /> Crear otra</button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Nav */}
        {step < 5 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
            <button onClick={back} disabled={step === 0} className="btn-secondary disabled:opacity-40">Atrás</button>
            <span className="text-xs text-slate-400">Paso {step + 1} de {STEPS.length}</span>
            <button onClick={next} disabled={!canNext} className="btn-primary disabled:opacity-40">
              {step === 4 ? "Confirmar y publicar" : "Siguiente"} <IconArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
