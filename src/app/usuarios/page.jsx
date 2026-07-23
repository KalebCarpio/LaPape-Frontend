"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, KeyRound, RefreshCcw, Search, ShieldCheck, Trash2, UserCog, Users } from "lucide-react";
import RoleLayout from "@/components/RoleLayout";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import {
  CommercialEmptyState,
  CommercialFilterCard,
  CommercialHero,
  CommercialModalShell,
  CommercialPanel,
  CommercialSummaryGrid,
} from "@/components/commercial/CommercialUI";
import Input from "@/components/Inputs";
import { getBranches } from "@/lib/branches.service";
import {
  createInternalUser,
  getInternalSecurityCatalog,
  getInternalUsers,
  resetInternalUserAccess,
  deleteInternalUser,
  toggleInternalUserStatus,
  updateInternalUser,
} from "@/lib/internal-security.service";

function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(Number(value || 0));
}

function UserFormModal({ open, mode, user, roles, branches, shifts, onClose, onSubmit, saving }) {
  const [form, setForm] = useState(() => ({
    nombre: user?.nombre || "",
    email: user?.email || "",
    telefono: user?.telefono || "",
    tempPassword: "",
    rol: user?.rol === "TRABAJADOR" ? "EMPLEADO" : user?.rol || "CLIENTE",
    branchId: user?.branchId || "",
    turno: user?.turno || "",
    salario: user?.salario !== undefined ? String(user.salario) : "",
    fechaIngreso: user?.fechaIngreso || "",
    isActive: user?.isActive ?? true,
  }));

  const roleOptions = useMemo(() => {
    const currentRole = user?.rol;
    if (currentRole && !roles.some((role) => role.value === currentRole)) {
      return [...roles, { value: currentRole, label: user?.roleName || currentRole }];
    }
    return roles;
  }, [roles, user]);
  const normalizedRole = String(form.rol || "").toUpperCase();
  const isEmployeeRole = normalizedRole === "TRABAJADOR" || normalizedRole === "EMPLEADO";
  const isOwnerRole = String(user?.rol || "").toUpperCase() === "DUENO";

  if (!open) return null;

  return (
    <CommercialModalShell
      eyebrow="Usuarios"
      title={mode === "create" ? "Alta de usuario" : "Editar usuario"}
      subtitle="Gestiona clientes, empleados y administradores desde un único módulo."
      maxWidthClassName="max-w-4xl"
      onClose={onClose}
    >
      <form
        className="grid gap-4 px-6 py-5 sm:px-8 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit({
            ...form,
            salario: Number(form.salario || 0),
          });
        }}
      >
        <Input label="Nombre completo" value={form.nombre} onChange={(e) => setForm((c) => ({ ...c, nombre: e.target.value }))} />
        <Input label="Correo" type="email" value={form.email} onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))} />
        <Input label="Teléfono" value={form.telefono} onChange={(e) => setForm((c) => ({ ...c, telefono: e.target.value }))} />
        {mode === "create" ? (
          <Input
            label="Contraseña temporal"
            type="password"
            value={form.tempPassword}
            onChange={(e) => setForm((c) => ({ ...c, tempPassword: e.target.value }))}
          />
        ) : (
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Acceso</p>
            <p className="mt-2 text-sm text-[#4B5563]">El reseteo de contraseña se hace desde la tabla principal.</p>
          </div>
        )}

        <label className="flex flex-col gap-2">
          <span className="text-sm text-[#333]">Rol</span>
          <select value={form.rol} disabled={isOwnerRole} onChange={(e) => setForm((c) => ({ ...c, rol: e.target.value }))} className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 disabled:bg-[#F8FAFC]">
            {roleOptions.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm text-[#333]">Sucursal {isEmployeeRole ? "*" : "(opcional)"}</span>
          <select value={form.branchId} onChange={(e) => setForm((c) => ({ ...c, branchId: e.target.value }))} className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3">
            <option value="">Selecciona</option>
            {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm text-[#333]">Turno {isEmployeeRole ? "*" : "(opcional)"}</span>
          <select value={form.turno} onChange={(e) => setForm((c) => ({ ...c, turno: e.target.value }))} className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3">
            <option value="">Sin turno</option>
            {shifts.map((shift) => <option key={shift.value} value={shift.value}>{shift.label}</option>)}
          </select>
        </label>
        <Input label={`Salario ${isEmployeeRole ? "*" : "(opcional)"}`} type="number" min="0" step="0.01" value={form.salario} onChange={(e) => setForm((c) => ({ ...c, salario: e.target.value }))} />
        <Input label={`Fecha de ingreso ${isEmployeeRole ? "*" : "(opcional)"}`} type="date" value={form.fechaIngreso} onChange={(e) => setForm((c) => ({ ...c, fechaIngreso: e.target.value }))} />

        <label className="md:col-span-2 flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3">
          <input type="checkbox" disabled={isOwnerRole} checked={form.isActive} onChange={(e) => setForm((c) => ({ ...c, isActive: e.target.checked }))} className="h-4 w-4" />
          <span className="text-sm text-[#1F2933]">Usuario activo</span>
        </label>

        <div className="md:col-span-2 flex justify-end gap-3 pt-2">
          <SecondaryButton type="button" onClick={onClose}>Cancelar</SecondaryButton>
          <PrimaryButton type="submit" disabled={saving}>{saving ? "Guardando..." : mode === "create" ? "Crear usuario" : "Guardar cambios"}</PrimaryButton>
        </div>
      </form>
    </CommercialModalShell>
  );
}

function UserDetailModal({ user, onClose }) {
  if (!user) return null;

  return (
    <CommercialModalShell
      eyebrow="Usuarios"
      title={user.nombre}
      subtitle="Detalle completo del usuario registrado."
      maxWidthClassName="max-w-4xl"
      onClose={onClose}
    >
      <div className="grid gap-4 px-6 py-5 sm:px-8 md:grid-cols-2">
        {[
          ["Correo", user.email],
          ["Rol", user.roleName],
          ["Sucursal", user.branchName],
          ["Turno", user.turno || "Sin turno"],
          ["Salario", formatCurrency(user.salario)],
          ["Fecha de ingreso", user.fechaIngreso || "Sin fecha"],
          ["Estado", user.isActive ? "Activo" : "Inactivo"],
          ["Último acceso", user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString("es-MX") : "Sin acceso"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">{label}</p>
            <p className="mt-2 font-semibold text-[#1F2933]">{value}</p>
          </div>
        ))}
      </div>
    </CommercialModalShell>
  );
}

export default function UsuariosPage() {
  const pageSize = 10;
  const [branches, setBranches] = useState([]);
  const [catalog, setCatalog] = useState({ shifts: [], roleKeys: [] });
  const [data, setData] = useState({ summary: {}, items: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [detailUser, setDetailUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);
  const [formMode, setFormMode] = useState("create");
  const [formOpen, setFormOpen] = useState(false);
  const [filters, setFilters] = useState({
    query: "",
    roleKey: "",
    branchId: "",
    shift: "",
    status: "",
  });

  const loadData = useCallback(async (nextFilters = filters) => {
    setLoading(true);
    try {
      const [branchesData, catalogData, usersData] = await Promise.all([
        getBranches(),
        getInternalSecurityCatalog(),
        getInternalUsers(nextFilters),
      ]);
      setBranches(branchesData);
      setCatalog({
        ...catalogData,
        roleKeys: (catalogData.roleKeys || []).map((role) => ({
          value: role.value,
          label: role.value === "TRABAJADOR" ? "Empleado" : role.label,
        })),
      });
      setData(usersData);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "No se pudo cargar el módulo de usuarios.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, data.items]);

  const manageableRoles = useMemo(
    () => (catalog.roleKeys || []).filter((role) => role.value !== "DUENO"),
    [catalog.roleKeys]
  );

  const summaryItems = useMemo(() => {
    const summary = data.summary || {};
    return [
      { key: "total", label: "Usuarios totales", value: summary.total || 0, description: "Todas las cuentas registradas en la plataforma", icon: Users, bgClassName: "bg-[#EEF5FF]", iconClassName: "text-[#1D6FD1]" },
      { key: "admins", label: "Administradores", value: summary.admins || 0, description: "Cuentas con acceso administrativo activo", icon: ShieldCheck, bgClassName: "bg-[#FFF8DB]", iconClassName: "text-[#8A5C00]" },
      { key: "employees", label: "Empleados", value: summary.employees || 0, description: "Usuarios operativos con permisos de trabajo", icon: UserCog, bgClassName: "bg-[#ECFDF5]", iconClassName: "text-[#047857]" },
      { key: "clients", label: "Clientes", value: summary.clients || 0, description: "Usuarios registrados desde el flujo público", icon: Users, bgClassName: "bg-[#FFF1F2]", iconClassName: "text-[#BE123C]" },
    ];
  }, [data.summary]);

  const totalPages = Math.max(1, Math.ceil((data.items || []).length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return (data.items || []).slice(start, start + pageSize);
  }, [data.items, safeCurrentPage]);

  const branchBreakdown = useMemo(() => {
    const counts = (data.items || []).reduce((acc, item) => {
      const key = item.branchName || "Sin sucursal";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);
  }, [data.items]);

  const shiftBreakdown = useMemo(() => {
    const counts = (data.items || []).reduce((acc, item) => {
      const key = item.turno || "Sin turno";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [data.items]);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formMode === "create") {
        const response = await createInternalUser(payload);
        if (response?.mailStatus === "failed" && response?.tempPassword) {
          window.alert(`Usuario creado, pero el correo no se pudo enviar.\nContraseña temporal: ${response.tempPassword}`);
        }
      } else if (editingUser) {
        await updateInternalUser(editingUser.id, payload);
      }
      setFormOpen(false);
      setEditingUser(null);
      await loadData(filters);
    } catch (saveError) {
      setError(saveError.message || "No se pudo guardar el usuario.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetAccess = async (user) => {
    try {
      const response = await resetInternalUserAccess(user.id);
      if (response.mailStatus === "failed") {
        window.alert(`Acceso restablecido para ${response.nombre}, pero el correo falló.\nContraseña temporal: ${response.tempPassword}`);
      } else {
        window.alert(`Acceso restablecido para ${response.nombre}. Se envió un correo con la nueva contraseña temporal.`);
      }
    } catch (resetError) {
      setError(resetError.message || "No se pudo resetear el acceso.");
    }
  };

  const handleDeleteUser = async (user) => {
    const confirmed = window.confirm(`Se eliminará el usuario ${user.nombre}. Esta acción no se puede deshacer.`);
    if (!confirmed) return;

    try {
      await deleteInternalUser(user.id);
      if (detailUser?.id === user.id) setDetailUser(null);
      if (editingUser?.id === user.id) {
        setEditingUser(null);
        setFormOpen(false);
      }
      await loadData(filters);
    } catch (deleteError) {
      setError(deleteError.message || "No se pudo eliminar el usuario.");
    }
  };

  return (
    <RoleLayout
      requiredRoles={["ADMIN", "DUENO"]}
      title="Usuarios"
      subtitle="Administra usuarios, roles operativos y estado de acceso sin tocar el flujo de autenticación."
      maxWidthClassName="max-w-[1800px]"
    >
      <section className="space-y-5">
        <CommercialHero
          title="Gestión de usuarios del sistema"
          description="Administra clientes, empleados y administradores; reutiliza la seguridad actual y evita cambios manuales en base de datos."
          actions={
            <>
              <SecondaryButton type="button" onClick={() => loadData(filters)}><RefreshCcw size={16} />Actualizar</SecondaryButton>
              <PrimaryButton type="button" onClick={() => { setFormMode("create"); setEditingUser(null); setFormOpen(true); }}>Alta de usuario</PrimaryButton>
            </>
          }
        />

        <CommercialSummaryGrid items={summaryItems} />

        {error ? <div className="rounded-3xl border border-[#FECACA] bg-[#FFF1F2] px-5 py-4 text-sm text-[#BE123C]">{error}</div> : null}

        <CommercialFilterCard
          subtitle="Filtra por nombre o correo, rol, sucursal, turno y estado para revisar cualquier usuario registrado."
          actions={
            <>
              <SecondaryButton type="button" onClick={() => { const next = { query: "", roleKey: "", branchId: "", shift: "", status: "" }; setFilters(next); loadData(next); }}>Limpiar</SecondaryButton>
              <PrimaryButton type="button" onClick={() => loadData(filters)}><Search size={16} />Aplicar filtros</PrimaryButton>
            </>
          }
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <Input label="Búsqueda" value={filters.query} onChange={(e) => setFilters((c) => ({ ...c, query: e.target.value }))} placeholder="Nombre o correo" />
            <label className="flex flex-col gap-2"><span className="text-sm text-[#333]">Rol</span><select value={filters.roleKey} onChange={(e) => setFilters((c) => ({ ...c, roleKey: e.target.value }))} className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3"><option value="">Todos</option>{catalog.roleKeys.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}</select></label>
            <label className="flex flex-col gap-2"><span className="text-sm text-[#333]">Sucursal</span><select value={filters.branchId} onChange={(e) => setFilters((c) => ({ ...c, branchId: e.target.value }))} className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3"><option value="">Todas</option>{branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
            <label className="flex flex-col gap-2"><span className="text-sm text-[#333]">Turno</span><select value={filters.shift} onChange={(e) => setFilters((c) => ({ ...c, shift: e.target.value }))} className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3"><option value="">Todos</option>{catalog.shifts.map((shift) => <option key={shift.value} value={shift.value}>{shift.label}</option>)}</select></label>
            <label className="flex flex-col gap-2"><span className="text-sm text-[#333]">Estado</span><select value={filters.status} onChange={(e) => setFilters((c) => ({ ...c, status: e.target.value }))} className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3"><option value="">Todos</option><option value="active">Activo</option><option value="inactive">Inactivo</option></select></label>
          </div>
        </CommercialFilterCard>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <CommercialPanel title="Usuarios registrados" subtitle="Consulta, crea y administra cuentas de cliente, empleado y administrador desde un solo lugar.">
          {loading ? (
            <div className="space-y-3 px-6 py-6">{Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-20 animate-pulse rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD]" />)}</div>
          ) : !(data.items || []).length ? (
            <CommercialEmptyState icon={Users} title="Sin usuarios registrados" description="Crea un usuario o ajusta los filtros para ver resultados." />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-[1180px] w-full border-collapse">
                  <thead className="bg-[#FFF9E6]">
                    <tr>
                      {["Nombre", "Correo", "Rol", "Sucursal", "Turno", "Salario", "Estado", "Acciones"].map((label) => (
                        <th key={label} className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedItems.map((item) => (
                      <tr key={item.id} className="border-t border-[#F1F5F9]">
                        <td className="px-5 py-4 font-semibold text-[#1F2933]">{item.nombre}</td>
                        <td className="px-5 py-4 text-sm text-[#374151]">{item.email}</td>
                        <td className="px-5 py-4 text-sm text-[#374151]">{item.roleName}</td>
                        <td className="px-5 py-4 text-sm text-[#374151]">{item.branchName}</td>
                        <td className="px-5 py-4 text-sm text-[#374151]">{item.turno || "Sin turno"}</td>
                        <td className="px-5 py-4 text-sm text-[#374151]">{formatCurrency(item.salario)}</td>
                        <td className="px-5 py-4 text-sm font-semibold text-[#1F2933]">{item.isActive ? "Activo" : "Inactivo"}</td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap justify-end gap-2">
                            <SecondaryButton type="button" onClick={() => setDetailUser(item)}><Eye size={15} />Ver</SecondaryButton>
                            <SecondaryButton type="button" disabled={!item.canEdit} onClick={() => { setFormMode("edit"); setEditingUser(item); setFormOpen(true); }}>Editar</SecondaryButton>
                            <SecondaryButton type="button" disabled={!item.canToggleStatus} onClick={() => toggleInternalUserStatus(item.id).then(() => loadData(filters)).catch((err) => setError(err.message || "No se pudo cambiar el estado."))}>
                              {item.isActive ? "Desactivar" : "Activar"}
                            </SecondaryButton>
                            <SecondaryButton type="button" disabled={!item.canResetAccess} onClick={() => handleResetAccess(item)}><KeyRound size={15} />Reset acceso</SecondaryButton>
                            <SecondaryButton type="button" disabled={!item.canDelete} onClick={() => handleDeleteUser(item)}><Trash2 size={15} />Eliminar</SecondaryButton>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col gap-3 border-t border-[#F1F5F9] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#6B7280]">Página <span className="font-semibold text-[#1F2933]">{safeCurrentPage}</span> de <span className="font-semibold text-[#1F2933]">{totalPages}</span></p>
                <div className="flex gap-3">
                  <SecondaryButton type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={safeCurrentPage <= 1}>Anterior</SecondaryButton>
                  <SecondaryButton type="button" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={safeCurrentPage >= totalPages}>Siguiente</SecondaryButton>
                </div>
              </div>
            </>
          )}
        </CommercialPanel>

        <div className="space-y-5">
          <CommercialPanel title="Distribución por sucursal" subtitle="Ayuda a leer mejor la carga operativa actual.">
            <div className="space-y-3 px-5 py-5">
              {branchBreakdown.length ? (
                branchBreakdown.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[#1F2933]">{item.label}</p>
                      <span className="rounded-full bg-[#FFF8DB] px-3 py-1 text-sm font-semibold text-[#8A5C00]">
                        {item.value}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-[#FCFCFD] px-4 py-6 text-sm text-[#6B7280]">
                  Sin distribución disponible todavía.
                </div>
              )}
            </div>
          </CommercialPanel>

          <CommercialPanel title="Turnos internos" subtitle="Resumen rápido para equilibrar cobertura operativa sin abrir la tabla.">
            <div className="space-y-3 px-5 py-5">
              {shiftBreakdown.length ? (
                shiftBreakdown.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[#1F2933]">{item.label}</p>
                      <span className="rounded-full bg-[#EEF5FF] px-3 py-1 text-sm font-semibold text-[#1D6FD1]">
                        {item.value}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-[#FCFCFD] px-4 py-6 text-sm text-[#6B7280]">
                  Aún no hay turnos registrados para mostrar.
                </div>
              )}
            </div>
          </CommercialPanel>
        </div>
        </div>
      </section>

      <UserFormModal key={`${formMode}-${editingUser?.id || "new"}-${formOpen ? "open" : "closed"}`} open={formOpen} mode={formMode} user={editingUser} roles={manageableRoles} branches={branches} shifts={catalog.shifts} onClose={() => setFormOpen(false)} onSubmit={handleSubmit} saving={saving} />
      <UserDetailModal user={detailUser} onClose={() => setDetailUser(null)} />
    </RoleLayout>
  );
}
