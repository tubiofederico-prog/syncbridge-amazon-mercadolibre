import Link from "next/link";
import { PageHeader, KpiCard, Card, Thumb, Badge, CountryChips, MockNotice } from "@/components/ui";
import { IconAlert, IconSync, IconStore, IconArrowRight, IconCheck } from "@/components/Icons";
import { PUBLICATIONS, countryByCode } from "@/lib/mock/data";
import { relTime } from "@/lib/format";

const HINTS: Record<string, string> = {
  "Ficha técnica incompleta: falta atributo obligatorio 'Marca'": "Completá los atributos obligatorios en la ficha del producto antes de republicar.",
  "Imagen principal con fondo no permitido": "Usá una imagen con fondo blanco puro (RGB 255,255,255) sin marcas de agua.",
  "Categoría no admite envío Mercado Envíos Full": "Cambiá el tipo de envío a Mercado Envíos estándar o flex para esta categoría.",
  "Precio fuera de rango permitido para la categoría": "Ajustá el precio dentro del rango permitido o revisá el markup configurado.",
  "Título excede límite de caracteres": "Acortá el título a un máximo de 60 caracteres.",
};

function severity(msg?: string): { label: string; tone: "red" | "amber" } {
  if (!msg) return { label: "Media", tone: "amber" };
  if (msg.includes("Ficha") || msg.includes("Imagen")) return { label: "Crítica", tone: "red" };
  return { label: "Media", tone: "amber" };
}

export default function ErroresPage() {
  const errors = PUBLICATIONS.filter((p) => p.status === "error");

  const byType: Record<string, number> = {};
  for (const e of errors) {
    const key = e.errorMsg ?? "Otro";
    byType[key] = (byType[key] ?? 0) + 1;
  }
  const topTypes = Object.entries(byType).sort((a, b) => b[1] - a[1]);

  return (
    <div>
      <PageHeader
        title="Errores de publicación"
        subtitle="Publicaciones rechazadas por Mercado Libre"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Mercado Libre", href: "/mercadolibre" }, { label: "Errores" }]}
        actions={
          <>
            <MockNotice>resolución simulada</MockNotice>
            <Link href="/mercadolibre" className="btn-secondary"><IconStore className="h-4 w-4" /> Todas las publicaciones</Link>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Total errores" value={errors.length} icon={<IconAlert className="h-5 w-5" />} accent="red" />
        <KpiCard label="Tipos de error" value={topTypes.length} icon={<IconAlert className="h-5 w-5" />} accent="amber" />
        <KpiCard label="Críticos" value={errors.filter((e) => severity(e.errorMsg).tone === "red").length} icon={<IconAlert className="h-5 w-5" />} accent="red" />
        <KpiCard label="Reintentables" value={errors.length} icon={<IconSync className="h-5 w-5" />} accent="cyan" hint="auto-fix disponible" />
      </div>

      {/* Hints by type */}
      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {topTypes.map(([msg, count]) => (
          <Card key={msg} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-rose-50 text-rose-600"><IconAlert className="h-4 w-4" /></span>
              <Badge tone="red">{count}</Badge>
            </div>
            <p className="mt-3 text-sm font-medium text-navy-900">{msg}</p>
            <p className="mt-1 text-xs text-slate-500">{HINTS[msg] ?? "Revisá los requisitos de la categoría."}</p>
          </Card>
        ))}
      </div>

      {/* Errors table */}
      <Card title="Listado de errores" subtitle={`${errors.length} publicaciones con error`} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Producto</th>
                <th className="px-5 py-3">ML ID</th>
                <th className="px-5 py-3">País</th>
                <th className="px-5 py-3">Mensaje de error</th>
                <th className="px-5 py-3">Severidad</th>
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {errors.map((e) => {
                const sev = severity(e.errorMsg);
                return (
                  <tr key={e.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Thumb color="from-rose-500 to-pink-500" label={e.title} size="sm" />
                        <Link href={`/mercadolibre/${e.id}`} className="block max-w-[180px] truncate font-medium text-navy-900 hover:text-brand-600">{e.title}</Link>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{e.mlId}</td>
                    <td className="px-5 py-3"><CountryChips codes={[e.country]} /></td>
                    <td className="px-5 py-3 max-w-[260px] text-rose-600">{e.errorMsg}</td>
                    <td className="px-5 py-3"><Badge tone={sev.tone} dot>{sev.label}</Badge></td>
                    <td className="px-5 py-3 text-slate-500">{relTime(e.createdAt)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button className="btn-ghost px-2 py-1 text-xs text-emerald-600"><IconCheck className="h-3.5 w-3.5" /> Resolver</button>
                        <button className="btn-ghost px-2 py-1 text-xs"><IconSync className="h-3.5 w-3.5" /> Reintentar</button>
                        <Link href={`/mercadolibre/${e.id}`} className="btn-ghost px-2 py-1 text-xs"><IconArrowRight className="h-3.5 w-3.5" /></Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {errors.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">No hay errores de publicación.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
