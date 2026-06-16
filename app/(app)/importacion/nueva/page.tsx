"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader, Card, Badge, MockNotice } from "@/components/ui";
import { IconDownload, IconCheck, IconBox, IconGlobe, IconTag } from "@/components/Icons";
import { CATEGORIES, COUNTRIES } from "@/lib/mock/data";

type Method = "categorias" | "urls";

export default function NuevaImportacionPage() {
  const router = useRouter();
  const [region, setRegion] = useState("AR");
  const [method, setMethod] = useState<Method>("categorias");
  const [cats, setCats] = useState<string[]>(["Electrónica", "Audio"]);
  const [urls, setUrls] = useState("");
  const [limit, setLimit] = useState(1000);
  const [onlyPrime, setOnlyPrime] = useState(true);
  const [importImages, setImportImages] = useState(true);
  const [markup, setMarkup] = useState(1.55);

  const toggleCat = (c: string) =>
    setCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const start = () => router.push("/importacion/progreso");

  const asinCount = urls
    .split(/\s|,|\n/)
    .map((s) => s.trim())
    .filter(Boolean).length;

  return (
    <div>
      <PageHeader
        title="Nueva importación"
        subtitle="Configurá la extracción de productos desde Amazon"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Importación", href: "/importacion" }, { label: "Nueva" }]}
        actions={<MockNotice>configuración visual</MockNotice>}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Config form */}
        <div className="space-y-6 lg:col-span-2">
          {/* Fuente */}
          <Card title="Fuente de datos" subtitle="Origen de la extracción">
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              <button className="relative flex items-center gap-3 rounded-xl border-2 border-brand-500 bg-brand-50/60 p-4 text-left ring-2 ring-brand-100">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-violet-500 text-white">
                  <IconBox className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <p className="font-semibold text-navy-900">Amazon Prime</p>
                  <p className="text-xs text-slate-500">Catálogo Prime · envío rápido</p>
                </div>
                <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-white"><IconCheck className="h-3 w-3" /></span>
              </button>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-left opacity-70">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-slate-200 text-slate-500">
                  <IconBox className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <p className="font-semibold text-slate-600">Amazon US</p>
                  <p className="text-xs text-slate-400">Próximamente</p>
                </div>
              </div>
            </div>
            <div className="border-t border-slate-100 px-5 py-4">
              <label className="label">Región de extracción</label>
              <div className="relative mt-1.5 max-w-xs">
                <IconGlobe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select value={region} onChange={(e) => setRegion(e.target.value)} className="input pl-9">
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.flag} {c.name} ({c.site})</option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Método */}
          <Card title="Método de selección" subtitle="Cómo elegir los productos a importar">
            <div className="p-5">
              <div className="mb-4 inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  onClick={() => setMethod("categorias")}
                  className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${method === "categorias" ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                >
                  Por categorías
                </button>
                <button
                  onClick={() => setMethod("urls")}
                  className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${method === "urls" ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                >
                  Por URLs / ASINs
                </button>
              </div>

              {method === "categorias" ? (
                <div>
                  <p className="mb-3 text-sm text-slate-500">Seleccioná una o más categorías a extraer ({cats.length} seleccionadas)</p>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => {
                      const on = cats.includes(c);
                      return (
                        <button
                          key={c}
                          onClick={() => toggleCat(c)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ring-1 ring-inset transition ${on ? "bg-brand-50 text-brand-700 ring-brand-200" : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"}`}
                        >
                          {on && <IconCheck className="h-3.5 w-3.5" />}
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="label">URLs de Amazon o ASINs (uno por línea)</label>
                  <textarea
                    value={urls}
                    onChange={(e) => setUrls(e.target.value)}
                    rows={6}
                    placeholder={"B08CN1XYZ4\nB092QR3318\nhttps://www.amazon.com/dp/B0TY7741\nB047LM2290"}
                    className="input mt-1.5 font-mono text-xs"
                  />
                  <p className="mt-2 text-xs text-slate-400">{asinCount} identificadores detectados</p>
                </div>
              )}
            </div>
          </Card>

          {/* Config */}
          <Card title="Configuración" subtitle="Parámetros de la importación">
            <div className="space-y-5 p-5">
              <div>
                <div className="flex items-center justify-between">
                  <label className="label">Límite de productos</label>
                  <span className="text-sm font-semibold text-brand-600">{limit.toLocaleString("es-AR")}</span>
                </div>
                <input
                  type="range" min={100} max={5000} step={100}
                  value={limit} onChange={(e) => setLimit(Number(e.target.value))}
                  className="mt-2 w-full accent-brand-500"
                />
                <div className="mt-1 flex justify-between text-[10px] text-slate-400"><span>100</span><span>5.000</span></div>
              </div>

              <Toggle label="Incluir solo productos Prime" hint="Filtra envíos no Prime" value={onlyPrime} onChange={setOnlyPrime} />
              <Toggle label="Importar imágenes" hint="Descarga y cataloga imágenes del listado" value={importImages} onChange={setImportImages} />

              <div>
                <div className="flex items-center justify-between">
                  <label className="label">Markup inicial</label>
                  <span className="text-sm font-semibold text-brand-600">{markup.toFixed(2)}x</span>
                </div>
                <input
                  type="range" min={1.1} max={2.5} step={0.05}
                  value={markup} onChange={(e) => setMarkup(Number(e.target.value))}
                  className="mt-2 w-full accent-brand-500"
                />
                <p className="mt-1 text-xs text-slate-400">Precio ML sugerido = precio Amazon × {markup.toFixed(2)}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Resumen */}
        <div className="space-y-4">
          <Card title="Resumen de configuración" className="lg:sticky lg:top-6">
            <div className="space-y-3 p-5 text-sm">
              <SummaryRow icon={<IconBox className="h-4 w-4" />} label="Fuente" value="Amazon Prime" />
              <SummaryRow icon={<IconGlobe className="h-4 w-4" />} label="Región" value={COUNTRIES.find((c) => c.code === region)?.name ?? region} />
              <SummaryRow icon={<IconTag className="h-4 w-4" />} label="Método" value={method === "categorias" ? "Por categorías" : "Por URLs / ASINs"} />
              <div className="flex items-start justify-between gap-3 border-t border-slate-100 pt-3">
                <span className="text-slate-500">{method === "categorias" ? "Categorías" : "Identificadores"}</span>
                <span className="text-right font-medium text-navy-900">
                  {method === "categorias" ? (cats.length ? cats.join(", ") : "—") : `${asinCount} ASINs`}
                </span>
              </div>
              <SummaryRow label="Límite" value={`${limit.toLocaleString("es-AR")} prod.`} />
              <SummaryRow label="Solo Prime" value={onlyPrime ? "Sí" : "No"} />
              <SummaryRow label="Imágenes" value={importImages ? "Sí" : "No"} />
              <SummaryRow label="Markup" value={`${markup.toFixed(2)}x`} />
            </div>
            <div className="border-t border-slate-100 p-5">
              <div className="mb-3 flex items-center gap-2">
                <Badge tone="cyan" dot>Estimado</Badge>
                <span className="text-xs text-slate-500">~{Math.round(limit * 0.93)} productos válidos</span>
              </div>
              <button onClick={start} className="btn-primary w-full justify-center">
                <IconDownload className="h-4 w-4" /> Iniciar extracción
              </button>
              <p className="mt-2 text-center text-xs text-slate-400">Proceso simulado · no consume APIs reales</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-navy-900">{label}</p>
        {hint && <p className="text-xs text-slate-400">{hint}</p>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${value ? "bg-brand-500" : "bg-slate-300"}`}
        aria-pressed={value}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${value ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}

function SummaryRow({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-slate-500">{icon && <span className="text-slate-400">{icon}</span>}{label}</span>
      <span className="font-medium text-navy-900">{value}</span>
    </div>
  );
}
