"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, RefreshCcw, ShieldCheck, Users, XCircle } from "lucide-react";
import RoleLayout from "@/components/RoleLayout";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import {
  CommercialEmptyState,
  CommercialHero,
  CommercialModalShell,
  CommercialPanel,
  CommercialSummaryGrid,
} from "@/components/commercial/CommercialUI";
import { getInternalRoles, toggleInternalRoleStatus, updateInternalRole } from "@/lib/internal-security.service";

const MODULE_LABELS = {
  ventas: "Ventas",
  inventario: "Inventario",
  categorias: "Categorias",
  ofertas: "Ofertas",
  pronosticoComercial: "Pronostico comercial",
  reportesVentas: "Reportes de ventas",
  bitacoraComercial: "Bitacora comercial",
  monitoreo: "Monitoreo",
  respaldos: "Respaldos",
  logs: "Logs",
  usuarios: "Usuarios",
  roles: "Roles",
  configuracion: "Configuracion",
};

const ACTION_LABELS = {
  view: "Ver",
  create: "Crear",
  edit: "Editar",
  delete: "Eliminar",
  export: "Exportar",
  admin: "Administrar",
};

function RoleFormModal({ open, role, saving, onClose, onSubmit }) {
  const [form, setForm] = useState(() => ({
    name: role?.name || "",
    description: role?.description || "",
    isActive: role?.isActive ?? true,
    permissions: role?.permissions || {},
  }));

  if (!open || !role) return null;

  const modules = Object.keys(role.permissions || {});
  return (
    <CommercialModalShell
      eyebrow="Roles internos"
      title={`Permisos de ${role.name}`}
      subtitle="Define accesos reales por modulo y accion para personal operativo."
      maxWidthClassName="max-w-6xl"
      onClose={onClose}
    >
      <form
        className="space-y-6 px-6 py-5 sm:px-8"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(form);
        }}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className="text-sm text-[#333]">Nombre del rol</span>
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-sm text-[#1F2933]"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm text-[#333]">Estado</span>
            <select
              value={form.isActive ? "active" : "inactive"}
              onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.value === "active" }))}
              className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-sm text-[#1F2933]"
            >
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-sm text-[#333]">Descripcion</span>
          <textarea
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            rows={3}
            className="rounded-2xl border-2 border-[#E0E0E0] bg-white px-4 py-3 text-sm text-[#1F2933] outline-none"
          />
        </label>

        <section className="rounded-3xl border border-[#E5E7EB] bg-white">
          <div className="border-b border-[#F1F5F9] px-5 py-4">
            <h3 className="text-lg font-bold text-[#1F2933]">Matriz de permisos</h3>
            <p className="mt-1 text-sm text-[#6B7280]">Cada cambio se aplicara al rol y a futuros usuarios que dependan de esa politica.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[980px] border-collapse">
              <thead className="bg-[#FFF9E6]">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Modulo</th>
                  {Object.keys(ACTION_LABELS).map((action) => (
                    <th key={action} className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                      {ACTION_LABELS[action]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {modules.map((moduleKey) => (
                  <tr key={moduleKey} className="border-t border-[#F1F5F9]">
                    <td className="px-5 py-4 font-semibold text-[#1F2933]">{MODULE_LABELS[moduleKey] || moduleKey}</td>
                    {Object.keys(ACTION_LABELS).map((action) => (
                      <td key={action} className="px-4 py-4 text-center">
                        {Object.prototype.hasOwnProperty.call(form.permissions?.[moduleKey] || {}, action) ? (
                          <input
                            type="checkbox"
                            checked={Boolean(form.permissions?.[moduleKey]?.[action])}
                            onChange={(event) =>
                              setForm((current) => ({
                                ...current,
                                permissions: {
                                  ...current.permissions,
                                  [moduleKey]: {
                                    ...(current.permissions?.[moduleKey] || {}),
                                    [action]: event.target.checked,
                                  },
                                },
                              }))
                            }
                            className="h-4 w-4 rounded border-[#CBD5E1]"
                          />
                        ) : (
                          <span className="text-xs text-[#CBD5E1]">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD] p-5">
          <h3 className="text-base font-bold text-[#1F2933]">Usuarios asignados</h3>
          <p className="mt-1 text-sm text-[#6B7280]">
            {role.userCount} usuarios usan este rol, con {role.activeUserCount || 0} accesos activos.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(role.assignedUsers || []).length ? (
              role.assignedUsers.map((user) => (
                <span
                  key={user.id}
                  className={`rounded-full border px-3 py-1 text-sm ${
                    user.isActive
                      ? "border-[#CDEBD9] bg-[#ECFDF5] text-[#047857]"
                      : "border-[#FECACA] bg-[#FFF1F2] text-[#BE123C]"
                  }`}
                >
                  {user.nombre}
                </span>
              ))
            ) : (
              <p className="text-sm text-[#6B7280]">No hay usuarios internos asignados a este rol.</p>
            )}
          </div>
        </section>

        <div className="flex justify-end gap-3 pt-2">
          <SecondaryButton type="button" onClick={onClose}>Cancelar</SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>{saving ? "Guardando..." : "Guardar permisos"}</PrimaryButton>
        </div>
      </form>
    </CommercialModalShell>
  );
}

export default function RolesPage() {
  const [data, setData] = useState({ summary: {}, items: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getInternalRoles();
      setData(response);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "No se pudo cargar el modulo de roles internos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const summaryItems = useMemo(() => {
    const summary = data.summary || {};
    return [
      {
        key: "total",
        label: "Roles internos",
        value: summary.total || 0,
        description: "Estructuras activas para personal operativo.",
        icon: ShieldCheck,
        bgClassName: "bg-[#EEF5FF]",
        iconClassName: "text-[#1D6FD1]",
      },
      {
        key: "active",
        label: "Roles activos",
        value: summary.active || 0,
        description: "Disponibles para asignar o mantener en operacion.",
        icon: CheckCircle2,
        bgClassName: "bg-[#ECFDF5]",
        iconClassName: "text-[#047857]",
      },
      {
        key: "inactive",
        label: "Roles inactivos",
        value: summary.inactive || 0,
        description: "Estructuras pausadas o reservadas para reorganizacion.",
        icon: XCircle,
        bgClassName: "bg-[#FFF1F2]",
        iconClassName: "text-[#BE123C]",
      },
      {
        key: "assigned",
        label: "Usuarios asignados",
        value: summary.assignedUsers || 0,
        description: "Personal interno vinculado a roles administrativos.",
        icon: Users,
        bgClassName: "bg-[#FFF8DB]",
        iconClassName: "text-[#8A5C00]",
      },
    ];
  }, [data.summary]);

  const handleSaveRole = async (payload) => {
    if (!selectedRole) return;
    setSaving(true);
    try {
      await updateInternalRole(selectedRole.id, payload);
      setSelectedRole(null);
      await loadData();
    } catch (saveError) {
      setError(saveError.message || "No se pudo actualizar el rol interno.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <RoleLayout
      requiredRoles={["ADMIN", "DUENO"]}
      title="Roles"
      subtitle="Controla permisos internos sin mezclar clientes del sitio publico."
    >
      <section className="space-y-6">
        <CommercialHero
          title="Roles y permisos internos"
          description="Gestiona politicas de acceso por modulo y accion para dueños, administradores y empleados del sistema."
          actions={
            <SecondaryButton type="button" onClick={loadData}>
              <RefreshCcw size={16} />
              Actualizar
            </SecondaryButton>
          }
        />

        <CommercialSummaryGrid items={summaryItems} />

        {error ? <div className="rounded-3xl border border-[#FECACA] bg-[#FFF1F2] px-5 py-4 text-sm text-[#BE123C]">{error}</div> : null}

        <CommercialPanel
          title="Roles internos"
          subtitle="Edita permisos reales por modulo y revisa cuantos usuarios internos dependen de cada rol."
        >
          {loading ? (
            <div className="space-y-3 px-6 py-6">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-28 animate-pulse rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD]" />
              ))}
            </div>
          ) : !(data.items || []).length ? (
            <CommercialEmptyState
              icon={ShieldCheck}
              title="Sin roles internos"
              description="Todavia no hay estructuras internas disponibles para administrar."
            />
          ) : (
            <div className="space-y-4 px-6 py-6">
              {data.items.map((role) => (
                <article key={role.id} className="rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD] p-5">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-xl font-bold text-[#1F2933]">{role.name}</h3>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${
                            role.isActive
                              ? "bg-[#ECFDF5] text-[#047857]"
                              : "bg-[#FFF1F2] text-[#BE123C]"
                          }`}
                        >
                          {role.isActive ? "Activo" : "Inactivo"}
                        </span>
                        {role.isSystem ? (
                          <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#1D4ED8]">
                            Sistema
                          </span>
                        ) : null}
                      </div>
                      <p className="max-w-3xl text-sm leading-6 text-[#4B5563]">{role.description || "Sin descripcion definida."}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-sm text-[#374151]">
                          {role.userCount} usuarios asignados
                        </span>
                        <span className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1 text-sm text-[#374151]">
                          {role.activeUserCount || 0} activos
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(role.assignedUsers || []).length ? (
                          role.assignedUsers.slice(0, 4).map((user) => (
                            <span key={user.id} className="rounded-full bg-[#FFF8DB] px-3 py-1 text-sm text-[#8A5C00]">
                              {user.nombre}
                            </span>
                          ))
                        ) : (
                          <span className="text-sm text-[#6B7280]">Sin usuarios internos asignados.</span>
                        )}
                        {(role.assignedUsers || []).length > 4 ? (
                          <span className="rounded-full bg-[#F3F4F6] px-3 py-1 text-sm text-[#4B5563]">
                            +{role.assignedUsers.length - 4} mas
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <SecondaryButton type="button" onClick={() => setSelectedRole(role)}>
                        Editar permisos
                      </SecondaryButton>
                      <SecondaryButton
                        type="button"
                        onClick={async () => {
                          try {
                            await toggleInternalRoleStatus(role.id);
                            await loadData();
                          } catch (toggleError) {
                            setError(toggleError.message || "No se pudo cambiar el estado del rol.");
                          }
                        }}
                      >
                        {role.isActive ? "Desactivar" : "Activar"}
                      </SecondaryButton>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </CommercialPanel>
      </section>

      <RoleFormModal
        key={`${selectedRole?.id || "none"}-${selectedRole ? "open" : "closed"}`}
        open={Boolean(selectedRole)}
        role={selectedRole}
        saving={saving}
        onClose={() => setSelectedRole(null)}
        onSubmit={handleSaveRole}
      />
    </RoleLayout>
  );
}
