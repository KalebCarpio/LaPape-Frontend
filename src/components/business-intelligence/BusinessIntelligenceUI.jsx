"use client";

import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CircleDashed,
  Clock3,
  PackageCheck,
} from "lucide-react";
import { CommercialModalShell } from "@/components/commercial/CommercialUI";
import { SecondaryButton } from "@/components/Buttons";

export function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
  }).format(Number(value || 0));
}

export function DemandLevelBadge({ level }) {
  const config =
    level === "Muy alta"
      ? { label: "Muy alta", className: "border-[#FECACA] bg-[#FFF1F2] text-[#BE123C]", icon: AlertTriangle }
      : level === "Alta"
        ? { label: "Alta", className: "border-[#FED7AA] bg-[#FFF7ED] text-[#C2410C]", icon: AlertTriangle }
        : level === "Media"
          ? { label: "Media", className: "border-[#DBEAFE] bg-[#EFF6FF] text-[#1D4ED8]", icon: CircleDashed }
          : { label: "Baja", className: "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]", icon: CheckCircle2 };
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${config.className}`}>
      <Icon size={14} />
      {config.label}
    </span>
  );
}

export function TrendBadge({ trend }) {
  const config =
    trend === "En aumento"
      ? { className: "border-[#FDE68A] bg-[#FFF8DB] text-[#8A5C00]", icon: ArrowUp }
      : trend === "En descenso"
        ? { className: "border-[#FECACA] bg-[#FFF1F2] text-[#BE123C]", icon: ArrowDown }
        : { className: "border-[#DBEAFE] bg-[#EFF6FF] text-[#1D4ED8]", icon: CircleDashed };
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${config.className}`}>
      <Icon size={14} />
      {trend}
    </span>
  );
}

export function RiskLevelBadge({ level, label }) {
  const config =
    level === "Alto"
      ? { className: "border-[#FECACA] bg-[#FFF1F2] text-[#BE123C]", icon: AlertTriangle }
      : level === "Medio"
        ? { className: "border-[#FED7AA] bg-[#FFF7ED] text-[#C2410C]", icon: Clock3 }
        : { className: "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]", icon: PackageCheck };
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${config.className}`}>
      <Icon size={14} />
      {level}: {label}
    </span>
  );
}

export function AlertStatusBadge({ status }) {
  const toneMap = {
    Pendiente: "border-[#FDE68A] bg-[#FFF8DB] text-[#8A5C00]",
    Revisada: "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]",
    "En seguimiento": "border-[#DBEAFE] bg-[#EFF6FF] text-[#1D4ED8]",
    "Solicitud creada": "border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]",
    Pospuesta: "border-[#E5E7EB] bg-[#F8FAFC] text-[#475467]",
  };

  return <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${toneMap[status] || toneMap.Pendiente}`}>{status}</span>;
}

export function FiltersToolbar({ children, actions }) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{children}</div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-medium text-[#333]">{label}</span>
      {children}
    </label>
  );
}

export function SharedInput(props) {
  return (
    <input
      {...props}
      className={`h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-sm text-[#1C1C1C] outline-none transition focus:border-[#4A90E2] ${props.className || ""}`}
    />
  );
}

export function SharedSelect({ className = "", ...props }) {
  return (
    <select
      {...props}
      className={`h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-sm text-[#1C1C1C] outline-none transition focus:border-[#4A90E2] ${className}`}
    />
  );
}

export function ConfirmActionModal({ open, title, subtitle, confirmLabel = "Confirmar", onClose, onConfirm }) {
  if (!open) return null;

  return (
    <CommercialModalShell title={title} subtitle={subtitle} maxWidthClassName="max-w-xl" onClose={onClose}>
      <div className="space-y-5 px-6 py-6 sm:px-8">
        <div className="rounded-3xl border border-[#FFE9A8] bg-[#FFFDF4] px-5 py-4 text-sm leading-6 text-[#4B5563]">
          Esta accion solo modifica el estado local del frontend y deja el flujo listo para conectarlo despues a una API real.
        </div>
        <div className="flex flex-wrap justify-end gap-3">
          <SecondaryButton type="button" onClick={onClose}>
            Cancelar
          </SecondaryButton>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-12 items-center justify-center rounded-[30px] bg-[#1F2933] px-6 text-sm font-bold text-white transition hover:bg-[#111827]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </CommercialModalShell>
  );
}

export function MultiSeriesDemandChart({ data, periodLabel }) {
  const points = data?.length ? data : [];
  const width = 920;
  const height = 280;
  const padding = 38;
  const maxValue = Math.max(...points.flatMap((item) => [Number(item.historical || 0), Number(item.estimated || 0)]), 1);

  const buildPoint = (value, index) => {
    const x = padding + ((width - padding * 2) * index) / Math.max(points.length - 1, 1);
    const y = height - padding - ((height - padding * 2) * Number(value || 0)) / maxValue;
    return `${x},${y}`;
  };

  const historical = points.map((item, index) => buildPoint(item.historical, index)).join(" ");
  const estimated = points.map((item, index) => buildPoint(item.estimated, index)).join(" ");

  return (
    <div className="overflow-x-auto px-6 py-5">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[720px]">
        {Array.from({ length: 5 }).map((_, index) => {
          const y = padding + ((height - padding * 2) * index) / 4;
          const tick = Math.round(maxValue - (maxValue * index) / 4);
          return (
            <g key={index}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#E5E7EB" strokeDasharray="4 6" />
              <text x={6} y={y + 4} fill="#94A3B8" fontSize="11">{tick}</text>
            </g>
          );
        })}

        <polyline fill="none" stroke="#1D6FD1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={historical} />
        <polyline fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="8 6" points={estimated} />

        {points.map((item, index) => {
          const x = padding + ((width - padding * 2) * index) / Math.max(points.length - 1, 1);
          return (
            <g key={item.label}>
              <line x1={x} y1={height - padding} x2={x} y2={height - padding + 5} stroke="#CBD5E1" />
              <text x={x} y={height - padding + 18} fill="#94A3B8" fontSize="10" textAnchor="middle">
                {item.label}
              </text>
            </g>
          );
        })}
        <text x={10} y={16} fill="#94A3B8" fontSize="11">Piezas</text>
        <text x={width / 2 - 36} y={height - 4} fill="#94A3B8" fontSize="11">{periodLabel}</text>
      </svg>
      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <div className="inline-flex items-center gap-2 text-[#1D4ED8]">
          <span className="h-3 w-3 rounded-full bg-[#1D4ED8]" />
          Historico
        </div>
        <div className="inline-flex items-center gap-2 text-[#C47A00]">
          <span className="h-3 w-3 rounded-full bg-[#F59E0B]" />
          Estimado
        </div>
      </div>
    </div>
  );
}

export function InventoryAlertChart({ history }) {
  const points = history?.length ? history : [];
  const width = 720;
  const height = 250;
  const padding = 38;
  const maxValue = Math.max(...points.map((item) => Number(item.incidents || 0)), 1);
  const polyline = points
    .map((item, index) => {
      const x = padding + ((width - padding * 2) * index) / Math.max(points.length - 1, 1);
      const y = height - padding - ((height - padding * 2) * Number(item.incidents || 0)) / maxValue;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[620px]">
        {Array.from({ length: 4 }).map((_, index) => {
          const y = padding + ((height - padding * 2) * index) / 3;
          const tick = Math.round(maxValue - (maxValue * index) / 3);
          return (
            <g key={index}>
              <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#E5E7EB" strokeDasharray="4 6" />
              <text x={8} y={y + 4} fill="#94A3B8" fontSize="11">{tick}</text>
            </g>
          );
        })}
        <polyline fill="none" stroke="#BE123C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={polyline} />
        {points.map((item, index) => {
          const x = padding + ((width - padding * 2) * index) / Math.max(points.length - 1, 1);
          const y = height - padding - ((height - padding * 2) * Number(item.incidents || 0)) / maxValue;
          return (
            <g key={item.month}>
              <circle cx={x} cy={y} r="5" fill="#BE123C" stroke="#FFFFFF" strokeWidth="2" />
              <line x1={x} y1={height - padding} x2={x} y2={height - padding + 5} stroke="#CBD5E1" />
              <text x={x} y={height - padding + 18} fill="#94A3B8" fontSize="10" textAnchor="middle">{item.month}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
