import Link from "next/link";
import { PageHeader, KpiCard, Card, StatusBadge, MockNotice } from "@/components/ui";
import { IconDownload, IconBox, IconClock, IconCheck, IconArrowRight, IconList, IconChart, IconPlay } from "@/components/Icons";
import { KPIS, CATEGORIES } from "@/lib/mock/data";
import { relTime } from "@/lib/format";

type ImportRow = {
  id: string;
  fuente: string;
  categoria: string;
  encontrados: number;
  procesados: number;
  errores: number;
  estado: string;
  at: string;
};

const RECENT: ImportRow[] = [
  { id: "IMP-2041", fuente: "Amazon Prime", categoria: "Electrónica", encontrados: 342, procesados: 318, errores: 24, estado: "exitoso", at: "2026-06-16T09:12:00" },
  { id: "IMP-2040", fuente: "Amazon Prime", categoria: "Hogar y Cocina", encontrados: 286, procesados: 271, errores: 15, estado: "exitoso", at: "2026-06-15T18:40:00" },
  { id: "IMP-2039", fuente: "Amazon US", categoria: "Informática", encontrados: 198, procesados: 90, errores: 12, estado: "advertencia", at: "2026-06-15T11:05:00" },
  { id: "IMP-2038", fuente: "Amazon Prime", categoria: "Audio", encontrados: 154, procesados: 149, errores: 5, estado: "exitoso", at: "2026-06-14T16:22:00" },
  { id: "IMP-2037", fuente: "Amazon US", categoria: "Herramientas", encontrados: 120, procesados: 0, errores: 120, estado: "error", at: "2026-06-14T08:30:00" },
  { id: "IMP-2036", fuente: "Amazon Prime", categoria: "Deportes", encontrados: 210, procesados: 203, errores: 7, estado: "exitoso", at: "2026-06-13T20:15:00" },
];

export default function ImportacionPage() {
  const totalImports = 41;
  const successRate = 92.4;

  return (
    <div>
      <PageHeader
        title="Importación Amazon"
        subtitle="Extracción y catalogación automática de productos desde Amazon"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Importación" }]}
        actions={
          <>
            <Link href="/importacion/logs" className="btn-secondary"><IconList className="h-4 w-4" /> Ver logs</Link>
            <Link href="/importacion/nueva" className="btn-primary"><IconDownload className="h-4 w-4" /> Nueva importación</Link>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Importaciones totales" value={totalImports} icon={<IconDownload className="h-5 w-5" />} accent="brand" delta="+6 este mes" deltaTone="green" />
        <KpiCard label="Productos importados" value={KPIS.imported.toLocaleString("es-AR")} icon={<IconBox className="h-5 w-5" />} accent="violet" hint="acumulado" />
        <KpiCard label="Última importación" value="hace 5 h" icon={<IconClock className="h-5 w-5" />} accent="cyan" hint="IMP-2041" />
        <KpiCard label="Tasa de éxito" value={`${successRate}%`} icon={<IconCheck className="h-5 w-5" />} accent="green" delta="+1.8 pts" deltaTone="green" />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        {/* Big CTA */}
        <div className="lg:col-span-2 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-violet-600 p-7 text-white shadow-card">
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
                <IconDownload className="h-3.5 w-3.5" /> Motor de extracción
              </div>
              <h2 className="text-2xl font-bold leading-tight">Nueva importación desde Amazon</h2>
              <p className="mt-2 max-w-md text-sm text-white/80">
                Extraé productos por categoría o por listado de ASINs. Configurá markup inicial, imágenes y filtros Prime en segundos.
              </p>
              <Link href="/importacion/nueva" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-white/90">
                Iniciar nueva importación <IconArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="hidden shrink-0 sm:block">
              <div className="grid h-24 w-24 place-items-center rounded-2xl bg-white/10 backdrop-blur">
                <IconDownload className="h-12 w-12 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick links */}
        <Card title="Accesos rápidos">
          <div className="divide-y divide-slate-50">
            <Link href="/importacion/progreso" className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-50 text-amber-600"><IconPlay className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-navy-900">Progreso en vivo</p>
                <p className="text-xs text-slate-500">Seguimiento de extracción activa</p>
              </div>
              <IconChevronRight />
            </Link>
            <Link href="/importacion/resultados" className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-50 text-emerald-600"><IconChart className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-navy-900">Resultados</p>
                <p className="text-xs text-slate-500">Productos extraídos y errores</p>
              </div>
              <IconChevronRight />
            </Link>
            <Link href="/importacion/logs" className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-600"><IconList className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-navy-900">Logs del sistema</p>
                <p className="text-xs text-slate-500">Registro detallado de eventos</p>
              </div>
              <IconChevronRight />
            </Link>
          </div>
        </Card>
      </div>

      <Card
        title="Importaciones recientes"
        subtitle="Últimas extracciones ejecutadas"
        action={<MockNotice>datos simulados</MockNotice>}
        className="overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Fuente</th>
                <th className="px-5 py-3">Categoría</th>
                <th className="px-5 py-3 text-right">Encontrados</th>
                <th className="px-5 py-3 text-right">Procesados</th>
                <th className="px-5 py-3 text-right">Errores</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {RECENT.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-brand-600">
                    <Link href="/importacion/resultados" className="hover:underline">{r.id}</Link>
                  </td>
                  <td className="px-5 py-3 font-medium text-navy-900">{r.fuente}</td>
                  <td className="px-5 py-3 text-slate-600">{r.categoria}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-slate-700">{r.encontrados}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-emerald-700">{r.procesados}</td>
                  <td className="px-5 py-3 text-right tabular-nums text-rose-600">{r.errores}</td>
                  <td className="px-5 py-3"><StatusBadge value={r.estado} /></td>
                  <td className="px-5 py-3 text-slate-500">{relTime(r.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="mt-4 text-xs text-slate-400">
        Categorías disponibles para extracción: {CATEGORIES.join(" · ")}.
      </p>
    </div>
  );
}

function IconChevronRight() {
  return <IconArrowRight className="h-4 w-4 shrink-0 text-slate-300" />;
}
