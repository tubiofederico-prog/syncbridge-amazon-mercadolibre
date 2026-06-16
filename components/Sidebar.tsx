"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import {
  IconDashboard, IconBox, IconDownload, IconStore, IconSync, IconTag, IconChart,
  IconCart, IconReport, IconBell, IconSettings, IconChevronDown, IconCpu, IconList,
} from "./Icons";

type Item = { label: string; href: string; icon: React.FC<{ className?: string }>; badge?: string; children?: { label: string; href: string }[] };

const NAV: Item[] = [
  { label: "Dashboard", href: "/", icon: IconDashboard },
  { label: "Productos", href: "/productos", icon: IconBox, children: [
    { label: "Todos los productos", href: "/productos" },
    { label: "Precios y stock", href: "/precios" },
  ] },
  { label: "Importación Amazon", href: "/importacion", icon: IconDownload, children: [
    { label: "Nueva importación", href: "/importacion/nueva" },
    { label: "Progreso", href: "/importacion/progreso" },
    { label: "Resultados", href: "/importacion/resultados" },
    { label: "Logs", href: "/importacion/logs" },
  ] },
  { label: "Mercado Libre", href: "/mercadolibre", icon: IconStore, children: [
    { label: "Publicaciones", href: "/mercadolibre" },
    { label: "Crear publicación", href: "/mercadolibre/crear" },
    { label: "Errores", href: "/mercadolibre/errores" },
  ] },
  { label: "Sincronización", href: "/sincronizacion", icon: IconSync, children: [
    { label: "Panel de sync", href: "/sincronizacion" },
    { label: "Historial", href: "/sincronizacion/historial" },
    { label: "Logs", href: "/sincronizacion/logs" },
  ] },
  { label: "Finanzas", href: "/finanzas", icon: IconChart },
  { label: "Ventas", href: "/ventas", icon: IconCart },
  { label: "Reportes", href: "/reportes", icon: IconReport },
  { label: "Alertas", href: "/alertas", icon: IconBell, badge: "12" },
  { label: "Configuración", href: "/configuracion/general", icon: IconSettings, children: [
    { label: "General", href: "/configuracion/general" },
    { label: "Marketplaces", href: "/configuracion/marketplaces" },
    { label: "Reglas", href: "/configuracion/reglas" },
    { label: "Usuarios", href: "/configuracion/usuarios" },
    { label: "Auditoría", href: "/configuracion/auditoria" },
  ] },
  { label: "Logs y actividad", href: "/logs", icon: IconList },
];

export default function Sidebar({ mobileOpen, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    NAV.forEach((n) => { if (n.children?.some((c) => isActive(c.href)) || isActive(n.href)) init[n.label] = true; });
    return init;
  });

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col bg-navy-900 text-slate-300 transition-transform lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 shadow-lg shadow-brand-500/30">
            <IconCpu className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="text-base font-bold text-white">SyncBridge</div>
            <div className="text-[11px] text-slate-400">Amazon → Mercado Libre</div>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
          {NAV.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            const hasChildren = !!item.children;
            return (
              <div key={item.label}>
                <div className="flex items-center">
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={`group flex flex-1 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "bg-brand-600/90 text-white shadow-sm" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}
                  >
                    <Icon className={`h-[18px] w-[18px] ${active ? "text-white" : "text-slate-400 group-hover:text-white"}`} />
                    <span className="flex-1">{item.label}</span>
                    {item.badge && <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{item.badge}</span>}
                  </Link>
                  {hasChildren && (
                    <button onClick={() => setOpen((o) => ({ ...o, [item.label]: !o[item.label] }))} className="ml-1 grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white">
                      <IconChevronDown className={`h-4 w-4 transition-transform ${open[item.label] ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
                {hasChildren && open[item.label] && (
                  <div className="ml-6 mt-0.5 space-y-0.5 border-l border-white/10 pl-3">
                    {item.children!.map((c) => (
                      <Link key={c.href} href={c.href} onClick={onClose} className={`block rounded-md px-3 py-2 text-[13px] transition ${pathname === c.href ? "text-white font-medium" : "text-slate-400 hover:text-white"}`}>
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl bg-gradient-to-br from-brand-600/20 to-violet-600/20 p-3 ring-1 ring-white/10">
            <div className="text-xs font-semibold text-white">Plan Enterprise</div>
            <div className="mt-1 text-[11px] text-slate-400">1.000 / 1.000 productos · Sync diaria activa</div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-full bg-gradient-to-r from-brand-400 to-violet-400" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
