"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconSettings, IconGlobe, IconShield, IconUsers, IconHistory } from "@/components/Icons";

const TABS: { href: string; label: string; icon: (p: { className?: string }) => JSX.Element }[] = [
  { href: "/configuracion/general", label: "General", icon: IconSettings },
  { href: "/configuracion/marketplaces", label: "Marketplaces", icon: IconGlobe },
  { href: "/configuracion/reglas", label: "Reglas", icon: IconShield },
  { href: "/configuracion/usuarios", label: "Usuarios", icon: IconUsers },
  { href: "/configuracion/auditoria", label: "Auditoría", icon: IconHistory },
];

export default function ConfigTabs() {
  const pathname = usePathname();
  return (
    <div className="mb-6 border-b border-slate-200">
      <nav className="-mb-px flex flex-wrap gap-1">
        {TABS.map((t) => {
          const active = pathname === t.href;
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? "border-brand-600 text-brand-700"
                  : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
