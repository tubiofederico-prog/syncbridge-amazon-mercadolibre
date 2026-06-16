"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { PRODUCTS, CATEGORIES, type Product } from "@/lib/mock/data";
import { money, pct, relTime } from "@/lib/format";
import { StatusBadge, Thumb, CountryChips } from "./ui";
import { IconSearch, IconChevron } from "./Icons";

const STATUSES = ["publicado", "importado", "borrador", "error", "pausado"];
const PER_PAGE = 12;

export default function ProductsTable({ initialStatus, compact = false }: { initialStatus?: string; compact?: boolean }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState(initialStatus ?? "");
  const [avail, setAvail] = useState("");
  const [marginFilter, setMarginFilter] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (q && !(`${p.name} ${p.sku} ${p.asin}`.toLowerCase().includes(q.toLowerCase()))) return false;
      if (cat && p.category !== cat) return false;
      if (status && p.status !== status) return false;
      if (avail === "con" && p.stock === 0) return false;
      if (avail === "sin" && p.stock > 0) return false;
      if (marginFilter === "bajo" && p.margin >= 8) return false;
      if (marginFilter === "alto" && p.margin < 25) return false;
      return true;
    });
  }, [q, cat, status, avail, marginFilter]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const resetPage = () => setPage(1);

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
        <div className="relative min-w-[220px] flex-1">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => { setQ(e.target.value); resetPage(); }} className="input pl-9" placeholder="Buscar por nombre, SKU o ASIN…" />
        </div>
        <select value={cat} onChange={(e) => { setCat(e.target.value); resetPage(); }} className="input w-auto">
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); resetPage(); }} className="input w-auto">
          <option value="">Todos los estados</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <select value={avail} onChange={(e) => { setAvail(e.target.value); resetPage(); }} className="input w-auto">
          <option value="">Disponibilidad</option>
          <option value="con">Con stock</option>
          <option value="sin">Sin stock</option>
        </select>
        <select value={marginFilter} onChange={(e) => { setMarginFilter(e.target.value); resetPage(); }} className="input w-auto">
          <option value="">Margen</option>
          <option value="bajo">Margen bajo (&lt;8%)</option>
          <option value="alto">Margen alto (≥25%)</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3">SKU</th>
              {!compact && <th className="px-4 py-3">Categoría</th>}
              <th className="px-4 py-3 text-right">P. Amazon</th>
              <th className="px-4 py-3 text-right">P. ML</th>
              <th className="px-4 py-3 text-right">Margen</th>
              <th className="px-4 py-3 text-right">Stock</th>
              {!compact && <th className="px-4 py-3">Países</th>}
              <th className="px-4 py-3">Estado</th>
              {!compact && <th className="px-4 py-3">Actualizado</th>}
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {pageItems.map((p) => (
              <tr key={p.id} className="group transition hover:bg-brand-50/40">
                <td className="px-4 py-3">
                  <Link href={`/productos/${p.id}`} className="flex items-center gap-3">
                    <Thumb color={p.color} label={p.name} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate font-medium text-navy-900 group-hover:text-brand-700">{p.name}</div>
                      <div className="text-xs text-slate-400">{p.brand} · ★ {p.rating}</div>
                    </div>
                  </Link>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.sku}</td>
                {!compact && <td className="px-4 py-3 text-slate-600">{p.category}</td>}
                <td className="px-4 py-3 text-right text-slate-600">{money(p.amazonPrice)}</td>
                <td className="px-4 py-3 text-right font-medium text-navy-900">{money(p.suggestedPrice)}</td>
                <td className="px-4 py-3 text-right">
                  <span className={`font-semibold ${p.margin < 8 ? "text-rose-600" : p.margin < 18 ? "text-amber-600" : "text-emerald-600"}`}>{pct(p.margin)}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <span className={p.stock === 0 ? "font-semibold text-rose-600" : "text-slate-600"}>{p.stock}</span>
                </td>
                {!compact && <td className="px-4 py-3"><CountryChips codes={p.countries} /></td>}
                <td className="px-4 py-3"><StatusBadge value={p.status} /></td>
                {!compact && <td className="px-4 py-3 text-xs text-slate-400">{relTime(p.updatedAt)}</td>}
                <td className="px-4 py-3 text-right">
                  <Link href={`/productos/${p.id}`} className="invisible inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-brand-600 group-hover:visible">
                    <IconChevron className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-sm">
        <span className="text-slate-500">
          Mostrando <b className="text-navy-900">{pageItems.length}</b> de <b className="text-navy-900">{filtered.length.toLocaleString("es-AR")}</b> productos
        </span>
        <div className="flex items-center gap-1">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary px-3 py-1.5 disabled:opacity-40">Anterior</button>
          {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
            const n = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
            if (n > totalPages) return null;
            return (
              <button key={n} onClick={() => setPage(n)} className={`h-8 w-8 rounded-lg text-sm font-medium ${n === page ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{n}</button>
            );
          })}
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="btn-secondary px-3 py-1.5 disabled:opacity-40">Siguiente</button>
        </div>
      </div>
    </div>
  );
}
