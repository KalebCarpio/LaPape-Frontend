"use client";

import { memo, useCallback, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Database,
  Download,
  Filter,
  OctagonAlert,
  RefreshCcw,
  ScrollText,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import RoleLayout from "@/components/RoleLayout";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import PortalOverlay from "@/components/PortalOverlay";

const LOG_TYPES = ["Todos", "Sistema", "Base de datos", "Respaldos", "Auditoría"];
const LOG_SEVERITIES = ["Todas", "Informativo", "Advertencia", "Error", "Crítico"];
const LOG_MODULES = ["Todos", "Monitoreo", "Respaldos", "Autenticación", "Usuarios", "Productos"];
const LOG_USERS = ["Todos", "Sistema", "Dueño", "Admin", "Supervisor", "Invitado"];

const MOCK_LOGS = [
  {
    id: "log-001",
    timestamp: "2026-03-26T10:42:10.000Z",
    type: "Base de datos",
    severity: "Advertencia",
    module: "Monitoreo",
    event: "Latencia elevada detectada",
    user: "Sistema",
    status: "Abierto",
    description:
      "El tiempo de respuesta promedio superó el umbral configurado durante dos intervalos consecutivos en PostgreSQL.",
    technicalData:
      "response_time_ms=187; active_connections=8; cache_hit_ratio=94.8%; source=pg_stat_activity",
    result: "Se registró advertencia y se actualizó el panel de monitoreo técnico.",
  },
  {
    id: "log-002",
    timestamp: "2026-03-26T09:15:00.000Z",
    type: "Respaldos",
    severity: "Informativo",
    module: "Respaldos",
    event: "Respaldo automático completado",
    user: "Sistema",
    status: "Cerrado",
    description:
      "La tarea programada generó un respaldo completo y lo dejó disponible para descarga dentro del directorio de respaldos.",
    technicalData:
      "backup_type=COMPLETO; origin=AUTOMATICO; file_size=18432000; retention_slot=11",
    result: "Respaldo verificado y marcado como generado correctamente.",
  },
  {
    id: "log-003",
    timestamp: "2026-03-26T08:28:35.000Z",
    type: "Auditoría",
    severity: "Informativo",
    module: "Usuarios",
    event: "Cambio de rol aplicado",
    user: "Dueño",
    status: "Cerrado",
    description:
      "Se modificó el rol de un usuario operativo desde el panel administrativo.",
    technicalData:
      "actor=dueno@lapape.mx; target_user=supervisor1; previous_role=TRABAJADOR; next_role=ADMIN",
    result: "Cambio persistido y reflejado en la capa de autorización.",
  },
  {
    id: "log-004",
    timestamp: "2026-03-26T07:58:12.000Z",
    type: "Sistema",
    severity: "Error",
    module: "Autenticación",
    event: "Intento de inicio fallido",
    user: "Invitado",
    status: "Atendido",
    description:
      "Se detectó un intento fallido de autenticación por credenciales inválidas.",
    technicalData:
      "ip=192.168.0.45; endpoint=/auth/login; code=401; reason=invalid_credentials",
    result: "Solicitud rechazada y evento almacenado para auditoría.",
  },
  {
    id: "log-005",
    timestamp: "2026-03-26T06:41:50.000Z",
    type: "Base de datos",
    severity: "Crítico",
    module: "Monitoreo",
    event: "Bloqueo prolongado detectado",
    user: "Sistema",
    status: "Abierto",
    description:
      "Dos procesos permanecieron en contención sobre la misma relación por más de 45 segundos.",
    technicalData:
      "blocked_pid=4112; blocking_pid=2857; relation=products.idx_updated_at; duration_ms=45200",
    result: "Se marcó como crítico y quedó visible para diagnóstico inmediato.",
  },
  {
    id: "log-006",
    timestamp: "2026-03-25T23:18:22.000Z",
    type: "Respaldos",
    severity: "Advertencia",
    module: "Respaldos",
    event: "Retención aplicada",
    user: "Sistema",
    status: "Cerrado",
    description:
      "La política de retención eliminó respaldos antiguos para liberar espacio.",
    technicalData:
      "deleted_items=2; retention_policy=15; released_space_mb=218",
    result: "Historial actualizado y almacenamiento normalizado.",
  },
  {
    id: "log-007",
    timestamp: "2026-03-25T20:02:09.000Z",
    type: "Sistema",
    severity: "Informativo",
    module: "Productos",
    event: "Importación validada",
    user: "Admin",
    status: "Cerrado",
    description:
      "El módulo de productos finalizó la validación del archivo de importación sin errores críticos.",
    technicalData:
      "rows=128; warnings=3; source=csv_import; duration_ms=2480",
    result: "Importación lista para persistencia posterior.",
  },
  {
    id: "log-008",
    timestamp: "2026-03-25T18:11:46.000Z",
    type: "Auditoría",
    severity: "Error",
    module: "Usuarios",
    event: "Acceso denegado",
    user: "Supervisor",
    status: "Atendido",
    description:
      "El sistema rechazó el acceso a una sección restringida por falta de permisos de rol.",
    technicalData:
      "required_role=DUENO; current_role=TRABAJADOR; route=/respaldos",
    result: "Usuario redirigido al panel permitido y acción auditada.",
  },
];

function formatDateTime(value) {
  return new Date(value).toLocaleString("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function severityStyles(severity) {
  const styles = {
    Informativo: "bg-[#EEF5FF] text-[#1D4ED8] border-[#D7E7FF]",
    Advertencia: "bg-[#FFF8DB] text-[#B45309] border-[#FDE68A]",
    Error: "bg-[#FFF1F2] text-[#BE123C] border-[#FBCFE8]",
    Crítico: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]",
  };
  return styles[severity] || styles.Informativo;
}

function typeStyles(type) {
  const styles = {
    Sistema: "bg-[#F8FAFC] text-[#334155]",
    "Base de datos": "bg-[#EEF5FF] text-[#1D4ED8]",
    Respaldos: "bg-[#FFF7E6] text-[#C47A00]",
    Auditoría: "bg-[#F5F3FF] text-[#6D28D9]",
  };
  return styles[type] || styles.Sistema;
}

const SummaryCard = memo(function SummaryCard({ icon: Icon, label, value, caption, accent }) {
  return (
    <article className="rounded-3xl border border-white/70 bg-white/95 p-5 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9CA3AF]">{label}</p>
          <p className="mt-3 text-3xl font-extrabold text-[#1F2933]">{value}</p>
        </div>
        <div className={`grid h-12 w-12 place-items-center rounded-2xl ${accent}`}>
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-2 text-sm text-[#4B5563]">{caption}</p>
    </article>
  );
});

const LogDetailModal = memo(function LogDetailModal({ log, onClose }) {
  if (!log) return null;

  return (
    <PortalOverlay>
      <div className="fixed inset-0 z-[95] flex items-center justify-center bg-[#111827]/38 px-4">
        <div className="w-full max-w-3xl rounded-[32px] border border-[#E5E7EB] bg-white shadow-[0_18px_44px_rgba(15,23,42,0.18)]">
          <div className="flex items-start justify-between gap-4 border-b border-[#EEF2F7] px-6 py-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9CA3AF]">Detalle de log</p>
              <h3 className="mt-1 text-2xl font-bold text-[#1F2933]">{log.event}</h3>
              <p className="mt-1 text-sm text-[#6B7280]">Evento técnico y operativo del sistema.</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white text-[#475467]"
              aria-label="Cerrar detalle"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 px-6 py-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#EEF2F7] bg-[#FCFCFD] px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Fecha completa</p>
              <p className="mt-2 text-sm font-semibold text-[#1F2933]">{formatDateTime(log.timestamp)}</p>
            </div>
            <div className="rounded-2xl border border-[#EEF2F7] bg-[#FCFCFD] px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Tipo / Módulo</p>
              <p className="mt-2 text-sm font-semibold text-[#1F2933]">{log.type} · {log.module}</p>
            </div>
            <div className="rounded-2xl border border-[#EEF2F7] bg-[#FCFCFD] px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Usuario</p>
              <p className="mt-2 text-sm font-semibold text-[#1F2933]">{log.user}</p>
            </div>
            <div className="rounded-2xl border border-[#EEF2F7] bg-[#FCFCFD] px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Resultado</p>
              <p className="mt-2 text-sm font-semibold text-[#1F2933]">{log.result}</p>
            </div>
            <div className="rounded-2xl border border-[#EEF2F7] bg-[#FCFCFD] px-4 py-4 md:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Descripción completa</p>
              <p className="mt-2 text-sm leading-6 text-[#4B5563]">{log.description}</p>
            </div>
            <div className="rounded-2xl border border-[#EEF2F7] bg-[#FCFCFD] px-4 py-4 md:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Datos técnicos</p>
              <p className="mt-2 font-mono text-sm leading-6 text-[#1F2933]">{log.technicalData}</p>
            </div>
          </div>
        </div>
      </div>
    </PortalOverlay>
  );
});

export default function LogsPage() {
  const [filters, setFilters] = useState({
    type: "Todos",
    severity: "Todas",
    date: "",
    module: "Todos",
    user: "Todos",
  });
  const [selectedLog, setSelectedLog] = useState(null);

  const closeModal = useCallback(() => setSelectedLog(null), []);
  const clearFilters = useCallback(
    () =>
      setFilters({
        type: "Todos",
        severity: "Todas",
        date: "",
        module: "Todos",
        user: "Todos",
      }),
    []
  );

  const filteredLogs = useMemo(() => {
    return MOCK_LOGS.filter((log) => {
      const sameType = filters.type === "Todos" || log.type === filters.type;
      const sameSeverity = filters.severity === "Todas" || log.severity === filters.severity;
      const sameModule = filters.module === "Todos" || log.module === filters.module;
      const sameUser = filters.user === "Todos" || log.user === filters.user;
      const sameDate = !filters.date || log.timestamp.startsWith(filters.date);
      return sameType && sameSeverity && sameModule && sameUser && sameDate;
    });
  }, [filters]);

  const summary = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todayLogs = MOCK_LOGS.filter((log) => log.timestamp.startsWith(today));
    return {
      today: todayLogs.length,
      warnings: MOCK_LOGS.filter((log) => log.severity === "Advertencia").length,
      errors: MOCK_LOGS.filter((log) => log.severity === "Error").length,
      critical: MOCK_LOGS.filter((log) => log.severity === "Crítico").length,
      latest: MOCK_LOGS[0],
    };
  }, []);

  const exportLogs = useCallback(() => {
    const rows = filteredLogs.map((log) =>
      [
        formatDateTime(log.timestamp),
        log.type,
        log.severity,
        log.module,
        log.event,
        log.user,
        log.status,
      ].join(",")
    );
    const csv = ["fecha_hora,tipo,severidad,modulo,evento,usuario,estado", ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "lapape_logs.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [filteredLogs]);

  return (
    <RoleLayout
      requiredRole="DUENO"
      title="Logs del sistema"
      subtitle="Consulta eventos técnicos, operativos y de auditoría del sistema."
      maxWidthClassName="max-w-[1500px]"
    >
      <section className="space-y-6">
        <section className="rounded-[32px] border border-[#E5E7EB] bg-white/95 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9CA3AF]">Administración del sistema</p>
              <h2 className="mt-2 text-3xl font-extrabold text-[#1F2933]">Centro de logs y auditoría</h2>
              <p className="mt-3 text-sm leading-6 text-[#667085]">
                Visualiza eventos del sistema, actividad técnica, registros de respaldos y trazas de auditoría con una lectura clara y operativa.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <SecondaryButton type="button" onClick={exportLogs}>
                <Download size={16} />
                Exportar logs
              </SecondaryButton>
              <PrimaryButton type="button" onClick={clearFilters}>
                <RefreshCcw size={16} />
                Limpiar filtros
              </PrimaryButton>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <SummaryCard
            icon={ScrollText}
            label="Eventos hoy"
            value={summary.today}
            caption="Registros generados durante la fecha actual."
            accent="bg-[#EEF5FF] text-[#1D4ED8]"
          />
          <SummaryCard
            icon={AlertTriangle}
            label="Advertencias"
            value={summary.warnings}
            caption="Eventos que requieren observación preventiva."
            accent="bg-[#FFF8DB] text-[#B45309]"
          />
          <SummaryCard
            icon={OctagonAlert}
            label="Errores"
            value={summary.errors}
            caption="Eventos con fallo técnico registrado."
            accent="bg-[#FFF1F2] text-[#BE123C]"
          />
          <SummaryCard
            icon={ShieldCheck}
            label="Eventos críticos"
            value={summary.critical}
            caption="Incidentes de mayor severidad operativa."
            accent="bg-[#FEE2E2] text-[#B91C1C]"
          />
          <SummaryCard
            icon={CalendarDays}
            label="Último evento"
            value={summary.latest ? summary.latest.module : "Sin datos"}
            caption={summary.latest ? summary.latest.event : "No hay registros disponibles."}
            accent="bg-[#F5F3FF] text-[#6D28D9]"
          />
        </section>

        <section className="rounded-3xl border border-[#E5E7EB] bg-white/95 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFF7E6] text-[#C47A00]">
              <Filter size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9CA3AF]">Filtros</p>
              <h2 className="mt-1 text-xl font-bold text-[#1F2933]">Exploración de eventos</h2>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Tipo</span>
              <select
                value={filters.type}
                onChange={(event) => setFilters((current) => ({ ...current, type: event.target.value }))}
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 text-sm text-[#1F2933] outline-none"
              >
                {LOG_TYPES.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Severidad</span>
              <select
                value={filters.severity}
                onChange={(event) => setFilters((current) => ({ ...current, severity: event.target.value }))}
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 text-sm text-[#1F2933] outline-none"
              >
                {LOG_SEVERITIES.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Fecha</span>
              <input
                type="date"
                value={filters.date}
                onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))}
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 text-sm text-[#1F2933] outline-none"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Módulo</span>
              <select
                value={filters.module}
                onChange={(event) => setFilters((current) => ({ ...current, module: event.target.value }))}
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 text-sm text-[#1F2933] outline-none"
              >
                {LOG_MODULES.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Usuario</span>
              <select
                value={filters.user}
                onChange={(event) => setFilters((current) => ({ ...current, user: event.target.value }))}
                className="w-full rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 text-sm text-[#1F2933] outline-none"
              >
                {LOG_USERS.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-3xl border border-[#E5E7EB] bg-white/95 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
          <div className="border-b border-[#F1F5F9] px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9CA3AF]">Tabla de logs</p>
            <h2 className="mt-2 text-xl font-bold text-[#1F2933]">Eventos registrados</h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Preparado para integrarse con monitoreo, respaldos y acciones de usuarios.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead className="bg-[#FFF9E6]">
                <tr>
                  {["Fecha / hora", "Tipo", "Severidad", "Módulo", "Evento", "Usuario", "Estado", "Acciones"].map((header) => (
                    <th key={header} className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="border-t border-[#F1F5F9] align-top">
                    <td className="px-5 py-4 text-sm text-[#374151]">{formatDateTime(log.timestamp)}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${typeStyles(log.type)}`}>
                        {log.type}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${severityStyles(log.severity)}`}>
                        {log.severity}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-[#1F2933]">{log.module}</td>
                    <td className="px-5 py-4">
                      <div className="max-w-sm">
                        <p className="font-semibold text-[#1F2933]">{log.event}</p>
                        <p className="mt-1 text-sm text-[#6B7280]">{log.description.slice(0, 90)}...</p>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#374151]">
                      <span className="inline-flex items-center gap-2">
                        <User size={14} className="text-[#98A2B3]" />
                        {log.user}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#374151]">{log.status}</td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(log)}
                        className="inline-flex items-center gap-2 rounded-full border border-[#D1E3FF] bg-[#EEF5FF] px-3 py-2 text-sm font-semibold text-[#1D6FD1] transition hover:bg-[#E0EDFF]"
                      >
                        <ScrollText size={15} />
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>

      <LogDetailModal log={selectedLog} onClose={closeModal} />
    </RoleLayout>
  );
}
