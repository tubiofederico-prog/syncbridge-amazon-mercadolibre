import { PageHeader, Card, Badge, MockNotice } from "@/components/ui";
import { IconCheck, IconSync, IconBox, IconStore } from "@/components/Icons";
import ConfigTabs from "@/components/ConfigTabs";

function Toggle({ on = false, label, hint }: { on?: boolean; label: string; hint?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div>
        <p className="text-sm font-medium text-navy-900">{label}</p>
        {hint && <p className="text-xs text-slate-400">{hint}</p>}
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition ${
          on ? "bg-brand-600" : "bg-slate-200"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${on ? "left-[22px]" : "left-0.5"}`}
        />
      </span>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

const INTEGRATIONS = [
  {
    name: "Amazon Prime",
    desc: "Marketplace de origen · extracción de catálogo",
    color: "from-amber-500 to-orange-500",
    token: "amzn-prime-7f3a••••••e21c",
    last: "Hoy, 03:00",
    icon: IconBox,
  },
  {
    name: "Mercado Libre",
    desc: "Marketplace de destino · publicación y ventas",
    color: "from-yellow-400 to-amber-500",
    token: "APP_USR-4821••••••9d0b",
    last: "Hoy, 03:02",
    icon: IconStore,
  },
];

export default function GeneralPage() {
  return (
    <div>
      <PageHeader
        title="Configuración general"
        subtitle="Datos de la empresa, preferencias del sistema e integraciones"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Configuración" }, { label: "General" }]}
        actions={<button className="btn-primary"><IconCheck className="h-4 w-4" /> Guardar cambios</button>}
      />
      <ConfigTabs />

      <div className="mb-4"><MockNotice>Los cambios son simulados y no se persisten en este prototipo.</MockNotice></div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Datos de la empresa" subtitle="Información base de la cuenta">
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Nombre de la empresa">
              <input className="input" defaultValue="SyncBridge" />
            </Field>
            <Field label="País">
              <select className="input" defaultValue="AR">
                <option value="AR">🇦🇷 Argentina</option>
                <option value="BR">🇧🇷 Brasil</option>
                <option value="MX">🇲🇽 México</option>
                <option value="CO">🇨🇴 Colombia</option>
                <option value="CL">🇨🇱 Chile</option>
              </select>
            </Field>
            <Field label="Moneda base">
              <select className="input" defaultValue="USD">
                <option value="USD">USD · Dólar estadounidense</option>
                <option value="ARS">ARS · Peso argentino</option>
                <option value="BRL">BRL · Real brasileño</option>
              </select>
            </Field>
            <Field label="Zona horaria">
              <select className="input" defaultValue="GMT-3">
                <option value="GMT-3">(GMT-3) Buenos Aires</option>
                <option value="GMT-5">(GMT-5) Bogotá / Lima</option>
                <option value="GMT-6">(GMT-6) Ciudad de México</option>
              </select>
            </Field>
          </div>
        </Card>

        <Card title="Preferencias del sistema" subtitle="Idioma, formato y apariencia">
          <div className="grid gap-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Idioma">
                <select className="input" defaultValue="es">
                  <option value="es">Español</option>
                  <option value="en">English</option>
                  <option value="pt">Português</option>
                </select>
              </Field>
              <Field label="Formato de fecha">
                <select className="input" defaultValue="dmy">
                  <option value="dmy">DD/MM/AAAA</option>
                  <option value="mdy">MM/DD/AAAA</option>
                  <option value="iso">AAAA-MM-DD</option>
                </select>
              </Field>
            </div>
            <div className="divide-y divide-slate-100 border-t border-slate-100 pt-1">
              <Toggle label="Tema oscuro" hint="Cambia la apariencia de la interfaz" />
              <Toggle on label="Densidad compacta" hint="Reduce el espaciado en tablas y listas" />
            </div>
          </div>
        </Card>

        <Card title="Notificaciones" subtitle="Canales y eventos de aviso">
          <div className="divide-y divide-slate-100 p-5">
            <Toggle on label="Notificaciones por email" hint="Resúmenes diarios y alertas a tu correo" />
            <Toggle on label="Notificaciones push" hint="Avisos en tiempo real en el navegador" />
            <Toggle on label="Alertas críticas" hint="Errores de sincronización y publicaciones rechazadas" />
            <Toggle label="Reporte semanal de rentabilidad" hint="Cada lunes a las 08:00" />
          </div>
        </Card>

        <Card title="Integraciones" subtitle="Conexiones con marketplaces">
          <div className="space-y-3 p-5">
            {INTEGRATIONS.map((it) => {
              const Icon = it.icon;
              return (
                <div key={it.name} className="flex items-center gap-4 rounded-xl border border-slate-200 p-4">
                  <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${it.color} text-white shadow-sm`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-navy-900">{it.name}</p>
                      <Badge tone="green" dot>Conectado</Badge>
                    </div>
                    <p className="truncate text-xs text-slate-400">{it.desc}</p>
                    <p className="mt-1 font-mono text-xs text-slate-500">{it.token} · última conexión {it.last}</p>
                  </div>
                  <button className="btn-secondary shrink-0"><IconSync className="h-4 w-4" /> Reconectar</button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <button className="btn-secondary">Cancelar</button>
        <button className="btn-primary"><IconCheck className="h-4 w-4" /> Guardar cambios</button>
      </div>
    </div>
  );
}
