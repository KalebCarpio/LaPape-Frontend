"use client";

import RoleLayout from "@/components/RoleLayout";
import StatCard from "@/components/StatCard";
import { QuickAction } from "@/components/QuickAction";
import { Box, ClipboardList, PackageSearch, ShieldCheck, Tag, TicketPercent, Users, Wallet } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { getQuickActionsForUser } from "@/lib/access-control";

const ICON_BY_PATH = {
  "/ventas": <Wallet size={16} />,
  "/inventario": <PackageSearch size={16} />,
  "/categorias": <Tag size={16} />,
  "/ofertas": <TicketPercent size={16} />,
  "/bitacora-comercial": <ClipboardList size={16} />,
  "/clientes": <Users size={16} />,
  "/perfil": <ShieldCheck size={16} />,
};

export default function TrabajadorPage() {
  const { user } = useAuth();
  const quickActions = getQuickActionsForUser(user);

  return (
    <RoleLayout
      requiredRole="TRABAJADOR"
      title="Panel de Empleado"
      subtitle="Resumen de acceso para los módulos permitidos por tu rol."
    >
      <section className="mb-6 text-center">
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#F59E0B]">
          Centro de operaciones · La Pape
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1F2933]">
          Panel de <span className="text-[#1D6FD1]">módulos activos</span>
        </h2>
        <p className="mt-2 text-sm text-[#4B5563] max-w-2xl mx-auto">
          Este dashboard usa el mismo shell del sistema y solo enlaza a rutas reales habilitadas por tu matriz de permisos.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="rounded-3xl bg-white/95 border border-[#FFE9A8] shadow-[0_18px_40px_rgba(245,158,11,0.25)] px-5 sm:px-8 py-6">
          <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-[0.18em] mb-3">
            Acciones rápidas
          </p>

          <div className="flex flex-wrap gap-3 mb-5">
            {quickActions.length ? quickActions.map((action) => (
              <QuickAction
                key={action.href}
                label={action.label}
                icon={ICON_BY_PATH[action.href] || <Box size={16} />}
                onClick={() => (location.href = action.href)}
              />
            )) : (
              <p className="text-sm text-[#4B5563]">No tienes módulos asignados todavía. Solicita permisos a un administrador.</p>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {quickActions.slice(0, 3).map((action) => (
              <div key={action.href} className="rounded-2xl bg-[#FFF7E6] px-4 py-3">
                <p className="text-[11px] font-semibold text-[#C05621] uppercase tracking-[0.16em]">
                  {action.label}
                </p>
                <p className="mt-1 text-sm text-[#1F2933]">
                  Ruta real enlazada: <span className="font-semibold">{action.href}</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-white/95 border border-[#E5E7EB] shadow-[0_18px_40px_rgba(15,23,42,0.12)] px-5 py-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#9CA3AF] uppercase tracking-[0.18em]">
              Estado del acceso
            </p>
            <p className="mt-4 text-sm text-[#374151]">
              {quickActions.length
                ? `Tienes ${quickActions.length} módulo(s) operativos disponible(s) desde el menú lateral y este panel.`
                : "Todavía no tienes módulos operativos asignados en la matriz de permisos."}
            </p>
            <p className="mt-3 text-sm text-[#4B5563]">
              Cuando cambien tus permisos y refresques sesión, el menú y este dashboard se actualizarán automáticamente.
            </p>
          </div>

          {quickActions[0] ? (
            <button
              type="button"
              onClick={() => (location.href = quickActions[0].href)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFD54F] hover:bg-[#FFC107] text-[#111827] text-sm font-semibold px-4 py-2.5 shadow-[0_10px_25px_rgba(245,158,11,0.45)] transition"
            >
              Abrir {quickActions[0].label}
            </button>
          ) : null}
        </div>
      </section>

      <section className="mt-8 grid md:grid-cols-3 gap-4">
        {quickActions.map((action) => (
          <StatCard
            key={action.href}
            title={action.label}
            desc="Visible según tu matriz de permisos"
            href={action.href}
            icon={ICON_BY_PATH[action.href] || <Box size={18} />}
          />
        ))}
      </section>
    </RoleLayout>
  );
}

