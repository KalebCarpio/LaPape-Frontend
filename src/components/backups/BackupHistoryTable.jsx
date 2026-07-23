"use client";

import { memo } from "react";
import { Download, RefreshCcw, ScrollText, Trash2, DatabaseZap } from "lucide-react";
import { SecondaryButton } from "@/components/Buttons";

function formatDate(value) {
  if (!value) return "Sin fecha";
  return new Date(value).toLocaleString("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatFileSize(bytes) {
  const value = Number(bytes || 0);
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  return `${(value / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function StatusBadge({ status }) {
  const variants = {
    GENERADO: "border border-emerald-200 bg-emerald-100 text-emerald-700",
    ERROR: "border border-rose-200 bg-rose-100 text-rose-700",
    ELIMINADO: "border border-slate-300 bg-slate-200 text-slate-600",
    EN_PROCESO: "border border-amber-200 bg-amber-100 text-amber-700",
  };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${variants[status] || variants.GENERADO}`}>
      {status}
    </span>
  );
}

function BackupHistoryTable({
  backups,
  loading,
  onReload,
  onDownload,
  onDelete,
  onViewEvent,
}) {
  return (
    <section className="rounded-3xl border border-[#E5E7EB] bg-white/95 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
      <div className="flex flex-col gap-4 border-b border-[#F1F5F9] px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9CA3AF]">
            Historial de respaldos
          </p>
          <h2 className="mt-2 text-xl font-bold text-[#1F2933]">Respaldos generados</h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            Consulta, descarga o elimina respaldos generados desde este panel.
          </p>
        </div>

        <SecondaryButton type="button" onClick={onReload} disabled={loading}>
          <RefreshCcw size={16} />
          Recargar historial
        </SecondaryButton>
      </div>

      {backups.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FFF7E6] text-[#C47A00]">
            <DatabaseZap size={28} />
          </div>
          <h3 className="mt-5 text-xl font-bold text-[#1F2933]">Todavía no hay respaldos</h3>
          <p className="mt-2 text-sm text-[#6B7280]">
            Genera un respaldo completo o por tablas para empezar a construir tu historial.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead className="bg-[#FFF9E6]">
              <tr>
                {["Tipo", "Archivo", "Origen", "Tablas incluidas", "Fecha", "Duración", "Tamaño", "Estado", "Acciones"].map((header) => (
                  <th
                    key={header}
                    className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {backups.map((backup) => (
                <tr key={backup.id} className="border-t border-[#F1F5F9] align-top">
                  <td className="px-5 py-4 text-sm font-semibold text-[#1F2933]">{backup.backupType}</td>
                  <td className="px-5 py-4">
                    <div className="max-w-md">
                      <p className="font-semibold text-[#1F2933]">{backup.fileName}</p>
                      <p className="mt-1 text-xs text-[#6B7280]">{backup.filePath}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#374151]">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        backup.origin === "AUTOMATICO"
                          ? "bg-[#EEF5FF] text-[#1D6FD1]"
                          : "bg-[#FFF7E6] text-[#C47A00]"
                      }`}
                    >
                      {backup.originLabel || backup.origin || "MANUAL"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex max-w-sm flex-wrap gap-2">
                      {(backup.includedTables || []).length > 0 ? (
                        backup.includedTables.map((table) => (
                          <span
                            key={`${backup.id}-${table}`}
                            className="rounded-full bg-[#EEF5FF] px-2.5 py-1 text-xs font-semibold text-[#1D6FD1]"
                          >
                            {table}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-[#6B7280]">Toda la base</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-[#374151]">{formatDate(backup.fecha)}</td>
                  <td className="px-5 py-4 text-sm text-[#374151]">{backup.durationLabel || "No disponible"}</td>
                  <td className="px-5 py-4 text-sm text-[#374151]">{formatFileSize(backup.fileSize)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={backup.displayStatus || backup.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onViewEvent?.(backup)}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-[#475467] transition hover:bg-[#F8FAFC]"
                      >
                        <ScrollText size={15} />
                        Ver evento
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownload(backup)}
                        className="inline-flex items-center gap-2 rounded-full border border-[#D1E3FF] bg-[#EEF5FF] px-3 py-2 text-sm font-semibold text-[#1D6FD1] transition hover:bg-[#E0EDFF]"
                      >
                        <Download size={15} />
                        Descargar
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(backup)}
                        className="inline-flex items-center gap-2 rounded-full border border-[#FECACA] bg-[#FFF1F2] px-3 py-2 text-sm font-semibold text-[#BE123C] transition hover:bg-[#FFE4E6]"
                      >
                        <Trash2 size={15} />
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default memo(BackupHistoryTable);
