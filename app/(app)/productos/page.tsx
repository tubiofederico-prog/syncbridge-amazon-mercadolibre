import Link from "next/link";
import { PageHeader, KpiCard } from "@/components/ui";
import ProductsTable from "@/components/ProductsTable";
import { IconBox, IconStore, IconAlert, IconDownload, IconDollar } from "@/components/Icons";
import { KPIS } from "@/lib/mock/data";
import { money } from "@/lib/format";

export default function ProductosPage() {
  return (
    <div>
      <PageHeader
        title="Productos"
        subtitle="Catálogo importado desde Amazon · 1.000 productos sincronizados"
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Productos" }]}
        actions={
          <>
            <Link href="/precios" className="btn-secondary"><IconDollar className="h-4 w-4" /> Precios y stock</Link>
            <Link href="/importacion/nueva" className="btn-primary"><IconDownload className="h-4 w-4" /> Importar productos</Link>
          </>
        }
      />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Total productos" value={KPIS.imported.toLocaleString("es-AR")} icon={<IconBox className="h-5 w-5" />} accent="brand" />
        <KpiCard label="Publicados" value={KPIS.published} icon={<IconStore className="h-5 w-5" />} accent="green" />
        <KpiCard label="Sin stock" value={KPIS.noStock} icon={<IconAlert className="h-5 w-5" />} accent="amber" />
        <KpiCard label="Margen promedio" value={`${KPIS.avgMargin}%`} icon={<IconDollar className="h-5 w-5" />} accent="cyan" />
      </div>
      <ProductsTable />
    </div>
  );
}
