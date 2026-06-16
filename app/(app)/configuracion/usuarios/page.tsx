"use client";

import { useState } from "react";
import { PageHeader, Card, StatusBadge, Badge } from "@/components/ui";
import { IconPlus, IconCheck, IconX, IconEdit, IconUsers, IconShield } from "@/components/Icons";
import ConfigTabs from "@/components/ConfigTabs";
import { USERS, type Role } from "@/lib/mock/data";
import { relTime } from "@/lib/format";

const ROLE_TONE: Record<Role, "violet" | "blue" | "cyan"> = {
  Administrador: "violet",
  Operador: "blue",
  Analista: "cyan",
};

const ROLES: Role[] = ["Administrador", "Operador", "Analista"];
const PERMISSIONS = ["Ver", "Editar", "Publicar", "Sincronizar", "Configurar", "Administrar"];

// matrix[role][permission] = boolean
const MATRIX: Record<Role, boolean[]> = {
  Administrador: [true, true, true, true, true, true],
  Operador: [true, true, true, true, false, false],
  Analista: [true, false, false, false, false, false],
};

const AVATAR_GRADIENT: Record<Role, string> = {
  Administrador: "from-violet-500 to-fuchsia-500",
  Operador: "from-blue-500 to-cyan-500",
  Analista: "from-emerald-500 to-teal-500",
};

export default function UsuariosPage() {
  const [showInvite, setShowInvite] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Operador");

  return (
    <div>
      <PageHeader
        title="Usuarios y permisos"
        subtitle={`${USERS.length} usuarios · ${USERS.filter((u) => u.status === "activo").length} activos`}
        breadcrumb={[{ label: "Inicio", href: "/" }, { label: "Configuración" }, { label: "Usuarios" }]}
        actions={<button onClick={() => setShowInvite((v) => !v)} className="btn-primary"><IconPlus className="h-4 w-4" /> Invitar usuario</button>}
      />
      <ConfigTabs />

      {showInvite && (
        <Card className="mb-6 ring-2 ring-brand-100" title="Invitar nuevo usuario" subtitle="Se enviará una invitación por email (simulado)" action={<button onClick={() => setShowInvite(false)} className="btn-ghost px-2"><IconX className="h-4 w-4" /></button>}>
          <div className="grid gap-4 p-5 sm:grid-cols-3">
            <div>
              <label className="label">Nombre completo</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Laura Gómez" />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="laura@syncbridge.io" />
            </div>
            <div>
              <label className="label">Rol</label>
              <select className="input" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
            <button onClick={() => setShowInvite(false)} className="btn-secondary">Cancelar</button>
            <button onClick={() => setShowInvite(false)} className="btn-primary"><IconCheck className="h-4 w-4" /> Enviar invitación</button>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden" title="Equipo" subtitle="Miembros con acceso a la plataforma" action={<span className="flex items-center gap-1.5 text-xs text-slate-400"><IconUsers className="h-4 w-4" /> {USERS.length} usuarios</span>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Usuario</th>
                <th className="px-5 py-3">Rol</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Última actividad</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {USERS.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br ${AVATAR_GRADIENT[u.role]} text-xs font-bold text-white shadow-sm`}>{u.avatar}</span>
                      <div>
                        <p className="font-medium text-navy-900">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3"><Badge tone={ROLE_TONE[u.role]}>{u.role}</Badge></td>
                  <td className="px-5 py-3"><StatusBadge value={u.status} /></td>
                  <td className="px-5 py-3 text-slate-500">{relTime(u.lastActive)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button className="btn-ghost px-2" title="Editar"><IconEdit className="h-4 w-4" /></button>
                      <button className="btn-ghost px-2 text-rose-600 hover:bg-rose-50" title={u.status === "activo" ? "Desactivar" : "Activar"}><IconX className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-6 overflow-hidden" title="Roles y permisos" subtitle="Matriz de capacidades por rol" action={<span className="flex items-center gap-1.5 text-xs text-slate-400"><IconShield className="h-4 w-4" /> {ROLES.length} roles</span>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3">Permiso</th>
                {ROLES.map((r) => <th key={r} className="px-5 py-3 text-center">{r}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {PERMISSIONS.map((perm, pi) => (
                <tr key={perm} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-navy-900">{perm}</td>
                  {ROLES.map((r) => (
                    <td key={r} className="px-5 py-3 text-center">
                      {MATRIX[r][pi] ? (
                        <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200"><IconCheck className="h-4 w-4" /></span>
                      ) : (
                        <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-slate-50 text-slate-300 ring-1 ring-inset ring-slate-200"><IconX className="h-4 w-4" /></span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
