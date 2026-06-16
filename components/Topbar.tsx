"use client";
import React, { useState } from "react";
import Link from "next/link";
import { IconSearch, IconBell, IconChevronDown, IconMenu, IconSync, IconLogout, IconSettings, IconGlobe } from "./Icons";

export default function Topbar({ onMenu }: { onMenu?: () => void }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md lg:px-6">
      <button onClick={onMenu} className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden">
        <IconMenu />
      </button>

      <div className="relative hidden flex-1 max-w-md md:block">
        <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Buscar productos, publicaciones, órdenes, SKU…" />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-400">⌘K</kbd>
      </div>

      <div className="flex-1 md:hidden" />

      <div className="flex items-center gap-1.5">
        <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200 sm:flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          Sync activa
        </span>

        <Link href="/sincronizacion" className="hidden h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 sm:grid" title="Sincronización">
          <IconSync className="h-[18px] w-[18px]" />
        </Link>

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => { setNotifOpen((o) => !o); setUserOpen(false); }} className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100">
            <IconBell className="h-[18px] w-[18px]" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="text-sm font-semibold text-navy-900">Notificaciones</span>
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">3 nuevas</span>
              </div>
              {[
                { t: "Error de publicación", d: "5 productos rechazados en MLA", tone: "bg-rose-500" },
                { t: "Sync completada", d: "412 precios actualizados · 03:00", tone: "bg-emerald-500" },
                { t: "Producto sin stock", d: "Anker Power bank 20000mAh", tone: "bg-amber-500" },
              ].map((n, i) => (
                <Link key={i} href="/alertas" onClick={() => setNotifOpen(false)} className="flex gap-3 rounded-lg px-2 py-2.5 hover:bg-slate-50">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.tone}`} />
                  <div>
                    <div className="text-sm font-medium text-navy-900">{n.t}</div>
                    <div className="text-xs text-slate-500">{n.d}</div>
                  </div>
                </Link>
              ))}
              <Link href="/alertas" onClick={() => setNotifOpen(false)} className="mt-1 block rounded-lg bg-slate-50 px-3 py-2 text-center text-xs font-medium text-brand-600 hover:bg-slate-100">
                Ver todas las alertas
              </Link>
            </div>
          )}
        </div>

        {/* User */}
        <div className="relative">
          <button onClick={() => { setUserOpen((o) => !o); setNotifOpen(false); }} className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-slate-100">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 text-xs font-bold text-white">FT</span>
            <div className="hidden text-left sm:block">
              <div className="text-sm font-semibold leading-tight text-navy-900">Federico Tubío</div>
              <div className="text-[11px] leading-tight text-slate-400">Administrador</div>
            </div>
            <IconChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
          </button>
          {userOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
              <div className="px-3 py-2">
                <div className="text-sm font-semibold text-navy-900">Federico Tubío</div>
                <div className="text-xs text-slate-400">f.tubio@syncbridge.io</div>
              </div>
              <div className="my-1 h-px bg-slate-100" />
              <Link href="/configuracion/general" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"><IconSettings className="h-4 w-4" /> Configuración</Link>
              <Link href="/configuracion/marketplaces" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"><IconGlobe className="h-4 w-4" /> Marketplaces</Link>
              <div className="my-1 h-px bg-slate-100" />
              <button className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"><IconLogout className="h-4 w-4" /> Cerrar sesión</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
