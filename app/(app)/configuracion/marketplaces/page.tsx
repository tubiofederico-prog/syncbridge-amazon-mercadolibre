import { PageHeader, Card, StatusBadge, Badge } from "@/components/ui";
import { IconCheck, IconPlus, IconGlobe } from "@/components/Icons";
import ConfigTabs from "@/components/ConfigTabs";
import { COUNTRIES } from "@/lib/mock/data";

// Per-marketplace mock configuration (deterministic)
const MP_CONFIG: Record<string, { active: boolean; pubType: "clásica" | "premium"; envios: boolean; commission: number; markup: number }> = {
  AR: { active: true, pubType: "premium", envios: true, commission: 13.5, markup: 1.55 },
  BR: { active: true, pubType: "premium", envios: true, commission: 16.0, markup: 1.62 },
  CO: { active: true, pubType: "clásica", envios: true, commission: 14.0, markup: 1.5 },
  MX: { active: true, pubType: "premium", envios: true, commission: 14.5, markup: 1.58 },
  CL: { active: false, pubType: "clásica", envios: false, commission: 12.5, markup: 1.48 },
};

function Toggle({ on }: { on: boolean }) {
  return (
    <span className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition ${on ? "bg-brand-600" : "bg-slate-200"}`}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${on ? "left-[18px]" : "left-0.5"}`} />
    </span>
  );
}

export default function MarketplacesPage() {
  const activeCount = COUNTRIES.filter((c) => MP_CONFIG[c.code].active).length;

  return (
    <div>
      <PageHeader
        title="Marketplaces"
        subtitle={`${activeCount} de ${COUNTRIES.length} sitios de Mercado Libre activos`}
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Configuración" }, { label: "Marketplaces" }]}
        actions={
          <>
            <button className="btn-secondary"><IconPlus className="h-4 w-4" /> Agregar marketplace</button>
            <button className="btn-primary"><IconCheck className="h-4 w-4" /> Guardar cambios</button>
          </>
        }
      />
      <ConfigTabs />

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {COUNTRIES.map((c) => {
          const cfg = MP_CONFIG[c.code];
          return (
            <div key={c.code} className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-50 text-xl ring-1 ring-slate-200">{c.flag}</span>
                  <div>
                    <p className="font-semibold text-navy-900">{c.name}</p>
                    <p className="font-mono text-xs text-slate-400">{c.site} · {c.currency}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge value={cfg.active ? "activo" : "inactivo"} />
                  <Toggle on={cfg.active} />
                </div>
              </div>
              <div className="space-y-3 p-5 text-sm">
                <div>
                  <label className="label">Tipo de publicación por defecto</label>
                  <select className="input" defaultValue={cfg.pubType}>
                    <option value="clásica">Clásica</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-slate-600">Mercado Envíos</span>
                  <div className="flex items-center gap-2">
                    <Badge tone={cfg.envios ? "green" : "slate"}>{cfg.envios ? "Habilitado" : "Deshabilitado"}</Badge>
                    <Toggle on={cfg.envios} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Comisión estimada</label>
                    <div className="relative">
                      <input className="input pr-7" defaultValue={cfg.commission} />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">%</span>
                    </div>
                  </div>
                  <div>
                    <label className="label">Markup específico</label>
                    <div className="relative">
                      <input className="input pr-7" defaultValue={cfg.markup} />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">x</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add card */}
        <button className="flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-brand-300 hover:text-brand-600">
          <IconPlus className="h-6 w-6" />
          <span className="text-sm font-medium">Agregar marketplace</span>
        </button>
      </div>

      <Card className="mt-6 overflow-hidden" title="Resumen de marketplaces" subtitle="Configuración consolidada por sitio">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">País</th>
                <th className="px-5 py-3">Site</th>
                <th className="px-5 py-3">Moneda</th>
                <th className="px-5 py-3">Publicación</th>
                <th className="px-5 py-3">M. Envíos</th>
                <th className="px-5 py-3 text-right">Comisión</th>
                <th className="px-5 py-3 text-right">Markup</th>
                <th className="px-5 py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {COUNTRIES.map((c) => {
                const cfg = MP_CONFIG[c.code];
                return (
                  <tr key={c.code} className="hover:bg-slate-50">
                    <td className="px-5 py-3"><span className="mr-1.5">{c.flag}</span><span className="font-medium text-navy-900">{c.name}</span></td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{c.site}</td>
                    <td className="px-5 py-3 text-slate-600">{c.currency}</td>
                    <td className="px-5 py-3 capitalize text-slate-600">{cfg.pubType}</td>
                    <td className="px-5 py-3">{cfg.envios ? <Badge tone="green">Sí</Badge> : <Badge tone="slate">No</Badge>}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600">{cfg.commission}%</td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-600">{cfg.markup}x</td>
                    <td className="px-5 py-3"><StatusBadge value={cfg.active ? "activo" : "inactivo"} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
