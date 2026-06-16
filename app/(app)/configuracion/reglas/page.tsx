import { PageHeader, Card, Badge } from "@/components/ui";
import { IconCheck, IconTag, IconBox, IconArrowRight, IconShield, IconAlert } from "@/components/Icons";
import ConfigTabs from "@/components/ConfigTabs";
import { CATEGORIES } from "@/lib/mock/data";

function Toggle({ on = false }: { on?: boolean }) {
  return (
    <span className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-brand-600" : "bg-slate-200"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${on ? "left-[22px]" : "left-0.5"}`} />
    </span>
  );
}

const CATEGORY_MAP = [
  { amazon: "Electronics", ml: "Electrónica, Audio y Video" },
  { amazon: "Home & Kitchen", ml: "Hogar, Muebles y Jardín" },
  { amazon: "Tools & Home Improvement", ml: "Herramientas y Construcción" },
  { amazon: "Computers", ml: "Computación" },
  { amazon: "Sports & Outdoors", ml: "Deportes y Fitness" },
];

const VALIDATIONS = [
  { label: "Título entre 10 y 60 caracteres", on: true },
  { label: "Al menos 1 imagen con fondo blanco", on: true },
  { label: "Marca y modelo completos", on: true },
  { label: "Categoría mapeada a Mercado Libre", on: true },
  { label: "Garantía declarada", on: false },
  { label: "Ficha técnica con atributos obligatorios", on: true },
];

const ACTIVE_RULES = [
  { name: "Auto-publicar al importar", desc: "Publica automáticamente productos sin errores de validación", on: true, tone: "blue" as const },
  { name: "Pausar al quedar sin stock", desc: "Pausa la publicación si Amazon reporta stock 0", on: true, tone: "amber" as const },
  { name: "Recalcular precio diario", desc: "Aplica markup y comisión cada sincronización", on: true, tone: "green" as const },
  { name: "Bloquear margen negativo", desc: "Impide publicar si el margen estimado es < 0%", on: true, tone: "red" as const },
  { name: "Republicar automáticamente errores resueltos", desc: "Reintenta publicaciones rechazadas corregidas", on: false, tone: "violet" as const },
];

export default function ReglasPage() {
  return (
    <div>
      <PageHeader
        title="Reglas de automatización"
        subtitle="Define cómo se publican y se calculan los precios de tus productos"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Configuración" }, { label: "Reglas" }]}
        actions={<button className="btn-primary"><IconCheck className="h-4 w-4" /> Guardar reglas</button>}
      />
      <ConfigTabs />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Publicación */}
        <Card title="Reglas de publicación" subtitle="Validaciones y mapeos al publicar en Mercado Libre">
          <div className="space-y-5 p-5">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600"><IconBox className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-medium text-navy-900">Auto-publicar al importar</p>
                  <p className="text-xs text-slate-400">Sin intervención manual si pasa validaciones</p>
                </div>
              </div>
              <Toggle on />
            </div>

            <div>
              <label className="label">Categorías permitidas</label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.slice(0, 8).map((c, i) => (
                  <Badge key={c} tone={i < 6 ? "violet" : "slate"}>{c}</Badge>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Mapeo de categorías Amazon → Mercado Libre</label>
              <div className="space-y-2">
                {CATEGORY_MAP.map((m) => (
                  <div key={m.amazon} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <span className="flex-1 font-medium text-slate-700">{m.amazon}</span>
                    <IconArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="flex-1 text-right font-medium text-brand-700">{m.ml}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Validaciones obligatorias</label>
              <div className="space-y-1.5">
                {VALIDATIONS.map((v) => (
                  <label key={v.label} className="flex items-center gap-2.5 text-sm text-slate-700">
                    <span className={`grid h-5 w-5 place-items-center rounded-md ${v.on ? "bg-brand-600 text-white" : "border border-slate-300 bg-white"}`}>
                      {v.on && <IconCheck className="h-3.5 w-3.5" />}
                    </span>
                    {v.label}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Plantilla de título</label>
              <input className="input font-mono text-xs" defaultValue="{marca} {modelo} {tipo} - {atributo} | Envío Full" />
              <p className="mt-1.5 text-xs text-slate-400">
                Variables disponibles:{" "}
                {["{marca}", "{modelo}", "{tipo}", "{atributo}", "{color}"].map((v) => (
                  <code key={v} className="mr-1 rounded bg-slate-100 px-1 py-0.5 text-[11px] text-brand-700">{v}</code>
                ))}
              </p>
            </div>
          </div>
        </Card>

        {/* Precios */}
        <Card title="Reglas de precios" subtitle="Cálculo de precios de venta en cada marketplace">
          <div className="space-y-5 p-5">
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-50 text-emerald-600"><IconTag className="h-5 w-5" /></span>
                  <p className="text-sm font-medium text-navy-900">Markup global</p>
                </div>
                <span className="text-lg font-bold tabular-nums text-navy-900">1.55x</span>
              </div>
              <input type="range" min={100} max={250} defaultValue={155} className="mt-3 w-full accent-brand-600" />
              <div className="flex justify-between text-[11px] text-slate-400"><span>1.0x</span><span>1.5x</span><span>2.5x</span></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Margen mínimo</label>
                <div className="relative">
                  <input className="input pr-7" defaultValue="8" />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">%</span>
                </div>
              </div>
              <div>
                <label className="label">Comisión ML</label>
                <div className="relative">
                  <input className="input pr-7" defaultValue="13" />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">%</span>
                </div>
              </div>
            </div>

            <div>
              <label className="label">Redondeo de precios</label>
              <select className="input" defaultValue="99">
                <option value="99">Terminar en ,99</option>
                <option value="90">Terminar en ,90</option>
                <option value="00">Sin decimales (,00)</option>
                <option value="none">Sin redondeo</option>
              </select>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
              <div>
                <p className="text-sm font-medium text-navy-900">Regla de precio competitivo</p>
                <p className="text-xs text-slate-400">Iguala el precio del competidor más bajo (respetando margen mínimo)</p>
              </div>
              <Toggle on />
            </div>

            <div>
              <label className="label">Acción si margen negativo</label>
              <select className="input" defaultValue="pausar">
                <option value="pausar">Pausar publicación</option>
                <option value="alertar">Solo alertar</option>
                <option value="ajustar">Ajustar al margen mínimo</option>
              </select>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-700 ring-1 ring-inset ring-amber-200">
              <IconAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Con la configuración actual, 47 publicaciones quedarían por debajo del margen mínimo y serían pausadas.</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Reglas activas */}
      <Card className="mt-6" title="Reglas activas" subtitle="Activa o desactiva reglas de automatización" action={<span className="flex items-center gap-1.5 text-xs text-slate-400"><IconShield className="h-4 w-4" /> {ACTIVE_RULES.filter((r) => r.on).length} activas</span>}>
        <div className="divide-y divide-slate-100">
          {ACTIVE_RULES.map((r) => (
            <div key={r.name} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <Badge tone={r.tone} dot>{r.on ? "On" : "Off"}</Badge>
                <div>
                  <p className="text-sm font-medium text-navy-900">{r.name}</p>
                  <p className="text-xs text-slate-400">{r.desc}</p>
                </div>
              </div>
              <Toggle on={r.on} />
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-6 flex justify-end gap-2">
        <button className="btn-secondary">Restaurar valores</button>
        <button className="btn-primary"><IconCheck className="h-4 w-4" /> Guardar reglas</button>
      </div>
    </div>
  );
}
