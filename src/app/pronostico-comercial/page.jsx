"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Boxes,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock3,
  PackageSearch,
  RefreshCcw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import RoleLayout from "@/components/RoleLayout";
import { PrimaryButton, SecondaryButton } from "@/components/Buttons";
import {
  CommercialEmptyState,
  CommercialFilterCard,
  CommercialHero,
  CommercialPanel,
  CommercialSummaryGrid,
} from "@/components/commercial/CommercialUI";
import { getBranches } from "@/lib/branches.service";
import { getCategories } from "@/lib/categories.service";
import { getCommercialForecast } from "@/lib/forecast.service";
import { getProducts } from "@/lib/products.service";

const DEFAULT_DEMO_CASE = {
  branchName: "Sucursal Centro",
  productSku: "LAP-CUA-001",
  historicalStartDate: "2026-04-15",
  historicalEndDate: "2026-04-16",
  forecastEndDate: "2026-04-17",
};

function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(Number(value || 0));
}

function roundWhole(value) {
  return Math.round(Number(value || 0));
}

function formatExact(value, digits = 1) {
  return new Intl.NumberFormat("es-MX", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number(value || 0));
}

function round(value, digits = 0) {
  const factor = 10 ** digits;
  return Math.round((Number(value || 0) + Number.EPSILON) * factor) / factor;
}

function addDateDays(value, amount) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return "";
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function validateDateFilters(filters) {
  if (!filters.historicalStartDate || !filters.historicalEndDate || !filters.forecastEndDate) {
    return "Selecciona fecha inicio histórico, fecha fin histórico y fecha final de análisis.";
  }

  if (filters.historicalStartDate > filters.historicalEndDate) {
    return "La fecha inicio histórico debe ser menor o igual a la fecha fin histórico.";
  }

  if (filters.forecastEndDate <= filters.historicalEndDate) {
    return "La fecha final de análisis debe ser posterior a la fecha fin histórico.";
  }

  return "";
}

function granularityLabel(granularity) {
  if (granularity === "month") return "mensual";
  if (granularity === "week") return "semanal";
  return "diaria";
}

function xAxisLabel(granularity) {
  if (granularity === "month") return "Meses";
  if (granularity === "week") return "Semanas";
  return "Fechas";
}

function parseUtcDateLabel(input, source = "unknown") {
  if (!input || typeof input !== "string") {
    console.warn("[pronostico-comercial] fecha vacia o invalida", {
      source,
      value: input,
    });
    return null;
  }

  const normalized = input.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    console.warn("[pronostico-comercial] fecha con formato no compatible", {
      source,
      value: input,
    });
    return null;
  }

  const date = new Date(`${normalized}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    console.warn("[pronostico-comercial] fecha no parseable", {
      source,
      value: input,
    });
    return null;
  }

  return date;
}

function formatShortDayMonth(input, withLeadingZero = true) {
  const date = parseUtcDateLabel(input, "formatShortDayMonth");
  if (!date) return "Sin fecha";

  const day = new Intl.DateTimeFormat("es-MX", {
    day: withLeadingZero ? "2-digit" : "numeric",
    timeZone: "UTC",
  }).format(date);
  const month = new Intl.DateTimeFormat("es-MX", {
    month: "short",
    timeZone: "UTC",
  })
    .format(date)
    .replace(".", "")
    .toLowerCase();

  return `${day} ${month}`;
}

function formatDayRange(startLabel, endLabel) {
  console.info("[pronostico-comercial] formatDayRange", { startLabel, endLabel });
  const start = parseUtcDateLabel(startLabel, "formatDayRange:start");
  const end = parseUtcDateLabel(endLabel, "formatDayRange:end");
  if (!start || !end) {
    console.warn("[pronostico-comercial] rango historico invalido", {
      startLabel,
      endLabel,
    });
    return "Sin rango disponible";
  }

  const sameMonth =
    start.getUTCFullYear() === end.getUTCFullYear() &&
    start.getUTCMonth() === end.getUTCMonth();

  const startDay = new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    timeZone: "UTC",
  }).format(start);

  const endDay = new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    timeZone: "UTC",
  }).format(end);

  const startMonth = new Intl.DateTimeFormat("es-MX", {
    month: "short",
    timeZone: "UTC",
  })
    .format(start)
    .replace(".", "")
    .toLowerCase();

  const endMonth = new Intl.DateTimeFormat("es-MX", {
    month: "short",
    timeZone: "UTC",
  })
    .format(end)
    .replace(".", "")
    .toLowerCase();

  if (startLabel === endLabel) {
    return `${startDay} ${startMonth}`;
  }

  if (sameMonth) {
    return `${startDay}–${endDay} ${endMonth}`;
  }

  return `${startDay} ${startMonth}–${endDay} ${endMonth}`;
}

function formatPeriodLabel(label, granularity) {
  if (!label) return "";

  if (granularity === "day") {
    const parsedDate = parseUtcDateLabel(label, "formatPeriodLabel:day");
    if (!parsedDate) return label;
    return formatShortDayMonth(label, true);
  }

  if (granularity === "month") {
    const [year, month] = label.split("-");
    const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
    return new Intl.DateTimeFormat("es-MX", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    }).format(date);
  }

  return label.replace("-W", " sem ");
}

function renderUnitMetric(value, suffix = "pzs") {
  return (
    <div>
      <div className="text-3xl font-extrabold text-[#1F2933]">{roundWhole(value)} {suffix}</div>
      <div className="mt-1 text-xs font-medium text-[#6B7280]">{formatExact(value)} exactas</div>
    </div>
  );
}

function renderDaysMetric(value) {
  if (value === null || value === undefined) {
    return (
      <div>
        <div className="text-3xl font-extrabold text-[#1F2933]">Sin dato</div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-3xl font-extrabold text-[#1F2933]">{roundWhole(value)} días</div>
      <div className="mt-1 text-xs font-medium text-[#6B7280]">{formatExact(value)} exactos</div>
    </div>
  );
}

function renderTableUnit(value) {
  if (Number(value || 0) <= 0) {
    return (
      <div>
        <div className="font-semibold text-[#B91C1C]">SIN STOCK</div>
        <div className="mt-1 text-xs text-[#6B7280]">0 piezas disponibles</div>
      </div>
    );
  }

  return (
    <div>
      <div className="font-semibold text-[#1F2933]">{roundWhole(value)} pzs</div>
      <div className="mt-1 text-xs text-[#6B7280]">{formatExact(value)} exactas</div>
    </div>
  );
}

function renderTableDays(value) {
  if (value === null || value === undefined) {
    return <span className="text-sm text-[#6B7280]">Sin dato</span>;
  }

  return (
    <div>
      <div className="font-semibold text-[#1F2933]">{roundWhole(value)} días</div>
      <div className="mt-1 text-xs text-[#6B7280]">{formatExact(value)} exactos</div>
    </div>
  );
}

function DateField({ label, value, onChange, helperText, readOnly = false }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm text-[#333]">{label}</span>
      <span className="relative">
        <CalendarDays size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A6B00]" />
        <input
          type="date"
          value={value}
          readOnly={readOnly}
          onChange={(event) => onChange?.(event.target.value)}
          className={[
            "h-12 w-full rounded-xl border-2 border-[#E0E0E0] bg-white px-3 pl-10 text-sm font-semibold text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]",
            readOnly ? "bg-[#FFF8DB] text-[#6B4E00]" : "",
          ].join(" ")}
        />
      </span>
      {helperText ? <span className="text-xs text-[#6B7280]">{helperText}</span> : null}
    </label>
  );
}

function rangeLabel(series, granularity) {
  if (!series?.length) return "Sin datos";
  const first = series[0]?.periodLabel || "";
  const last = series[series.length - 1]?.periodLabel || "";

  if (granularity === "day") {
    return formatDayRange(first, last);
  }

  return first === last ? first : `${first} a ${last}`;
}

function trendLabel(firstValue, lastValue) {
  const first = Number(firstValue || 0);
  const last = Number(lastValue || 0);

  if (first <= 0 && last <= 0) return "estable";
  if (first <= 0 && last > 0) return "al alza";

  const variation = ((last - first) / Math.max(first, 1)) * 100;
  if (variation >= 8) return "al alza";
  if (variation <= -8) return "a la baja";
  return "estable";
}

function scenarioBusinessLabel(key, fallback) {
  if (key === "normal") return "Si todo sigue igual";
  if (key === "increase_10") return "Si vendes más de lo normal";
  if (key === "low_stock") return "Si tienes poco inventario";
  return fallback || "Escenario";
}

function riskTone(riskLevel) {
  if (riskLevel === "ALTO") {
    return "bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]";
  }

  if (riskLevel === "MEDIO") {
    return "bg-[#FFF7ED] text-[#B45309] border border-[#FED7AA]";
  }

  return "bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]";
}

function CompactLineChart({ historical, projected, chartGranularity }) {
  const points = [
    ...historical.map((item) => ({ x: item.periodLabel, y: item.units, type: "historical" })),
    ...projected.map((item) => ({ x: item.periodLabel, y: item.projectedUnits, type: "projected" })),
  ];
  const maxValue = Math.max(...points.map((item) => Number(item.y || 0)), 1);
  const tickValues = Array.from({ length: 5 }, (_, index) => round(maxValue - ((maxValue * index) / 4), 0));
  const width = 920;
  const height = 260;
  const padding = 36;
  const historicalLength = historical.length || 1;
  const totalLength = points.length || 1;
  const splitX = padding + ((width - padding * 2) * Math.max(historicalLength - 1, 0)) / Math.max(totalLength - 1, 1);

  const buildPoint = (value, index) => {
    const x = padding + ((width - padding * 2) * index) / Math.max(totalLength - 1, 1);
    const y = height - padding - ((height - padding * 2) * Number(value || 0)) / maxValue;
    return `${x},${y}`;
  };

  const historicalPolyline = historical.map((item, index) => buildPoint(item.units, index)).join(" ");
  const projectedPolyline = projected
    .map((item, index) => buildPoint(item.projectedUnits, historicalLength - 1 + index))
    .join(" ");
  const historicalRange = rangeLabel(historical, chartGranularity);
  const projectedRange = rangeLabel(projected, chartGranularity);
  const xTicks = [];
  const allSeries = [...historical, ...projected];
  const candidateIndexes = Array.from(new Set([
    0,
    Math.max(historicalLength - 1, 0),
    Math.max(Math.floor((historicalLength - 1) / 2), 0),
    Math.max(totalLength - 1, 0),
    Math.max(historicalLength + Math.floor((projected.length - 1) / 2), historicalLength - 1),
  ]))
    .filter((index) => index >= 0 && index < allSeries.length)
    .sort((a, b) => a - b);

  for (const index of candidateIndexes) {
    const item = allSeries[index];
    if (!item) continue;
    xTicks.push({
      index,
      label: formatPeriodLabel(item.periodLabel, chartGranularity),
    });
  }

  return (
    <div className="overflow-x-auto px-6 py-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 text-sm">
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Eje X</p>
          <p className="mt-1 font-semibold text-[#1F2933]">{xAxisLabel(chartGranularity)}</p>
          <p className="mt-1 text-[#6B7280]">{historicalRange} (histórico)</p>
          <p className="mt-1 text-[#6B7280]">{projectedRange} (proyección)</p>
        </div>
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Eje Y</p>
          <p className="mt-1 font-semibold text-[#1F2933]">Piezas vendidas</p>
          <p className="mt-1 text-[#6B7280]">Volumen en {granularityLabel(chartGranularity)}</p>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[720px]">
        <defs>
          <linearGradient id="historicalFill" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#1D6FD1" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#1D6FD1" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="forecastFill" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {Array.from({ length: 5 }).map((_, index) => {
          const y = padding + ((height - padding * 2) * index) / 4;
          return (
            <g key={index}>
              <line
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="#E5E7EB"
                strokeDasharray="4 6"
              />
              <text x={8} y={y + 4} fill="#94A3B8" fontSize="11">{tickValues[index]} pzs</text>
            </g>
          );
        })}

        {historical.length > 1 ? (
          <polygon
            fill="url(#historicalFill)"
            points={[
              historical.map((item, index) => buildPoint(item.units, index)).join(" "),
              `${splitX},${height - padding}`,
              `${padding},${height - padding}`,
            ].join(" ")}
          />
        ) : null}

        {projected.length > 0 ? (
          <line
            x1={splitX}
            y1={padding}
            x2={splitX}
            y2={height - padding}
            stroke="#CBD5E1"
            strokeDasharray="6 6"
          />
        ) : null}

        {historicalPolyline ? (
          <polyline
            fill="none"
            stroke="#1D6FD1"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={historicalPolyline}
          />
        ) : null}

        {projectedPolyline ? (
          <polyline
            fill="none"
            stroke="#F59E0B"
            strokeWidth="3"
            strokeDasharray="8 6"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={projectedPolyline}
          />
        ) : null}

        {projected.length > 0 ? (
          <polygon
            fill="url(#forecastFill)"
            points={[
              buildPoint(projected[0].projectedUnits, historicalLength - 1),
              projected.map((item, index) => buildPoint(item.projectedUnits, historicalLength - 1 + index)).join(" "),
              `${width - padding},${height - padding}`,
              `${padding + ((width - padding * 2) * (historicalLength - 1)) / Math.max(totalLength - 1, 1)},${height - padding}`,
            ].join(" ")}
          />
        ) : null}

        {historical.length > 0 ? (
          <circle
            cx={splitX}
            cy={height - padding - ((height - padding * 2) * Number(historical[historical.length - 1].units || 0)) / maxValue}
            r="4.5"
            fill="#1D6FD1"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        ) : null}

        {projected.length > 0 ? (
          <circle
            cx={splitX}
            cy={height - padding - ((height - padding * 2) * Number(projected[0].projectedUnits || 0)) / maxValue}
            r="4.5"
            fill="#F59E0B"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        ) : null}

        {projected.length > 0 ? (
          <text x={splitX + 8} y={padding + 12} fill="#64748B" fontSize="11">Inicio de proyección</text>
        ) : null}

        {xTicks.map((tick) => {
          const x = padding + ((width - padding * 2) * tick.index) / Math.max(totalLength - 1, 1);
          return (
            <g key={`${tick.index}-${tick.label}`}>
              <line
                x1={x}
                y1={height - padding}
                x2={x}
                y2={height - padding + 5}
                stroke="#CBD5E1"
              />
              <text x={x} y={height - padding + 18} fill="#94A3B8" fontSize="10" textAnchor="middle">
                {tick.label}
              </text>
            </g>
          );
        })}

        <text x={width / 2 - 22} y={height - 2} fill="#94A3B8" fontSize="11">{xAxisLabel(chartGranularity)}</text>
        <text x={10} y={16} fill="#94A3B8" fontSize="11">Piezas</text>
      </svg>

      <div className="mt-4 flex flex-wrap gap-4 text-sm">
        <div className="inline-flex items-center gap-2 text-[#1D6FD1]">
          <span className="h-3 w-3 rounded-full bg-[#1D6FD1]" />
          <span>Historico real {granularityLabel(chartGranularity)}</span>
        </div>
        <div className="inline-flex items-center gap-2 text-[#F59E0B]">
          <span className="h-3 w-3 rounded-full bg-[#F59E0B]" />
          <span>Proyección estimada {granularityLabel(chartGranularity)}</span>
        </div>
        <div className="inline-flex items-center gap-2 text-[#64748B]">
          <span className="h-3 w-3 rounded-full border-2 border-dashed border-[#CBD5E1]" />
          <span>A partir de aquí son periodos futuros</span>
        </div>
      </div>
    </div>
  );
}

function InventoryProjectionChart({ points, formula, depletionDay = null }) {
  const safePoints = points?.length ? points : [{ day: 0, inventory: 0 }];
  const maxInventory = Math.max(...safePoints.map((item) => Number(item.inventory || 0)), 1);
  const width = 920;
  const height = 320;
  const padding = 42;
  const depletionPoint = safePoints.find((point) => Number(point.inventory || 0) < 1) || null;

  const buildPoint = (point, index) => {
    const x = padding + ((width - padding * 2) * index) / Math.max(safePoints.length - 1, 1);
    const y = height - padding - ((height - padding * 2) * Number(point.inventory || 0)) / maxInventory;
    return `${x},${y}`;
  };

  const polyline = safePoints.map((point, index) => buildPoint(point, index)).join(" ");

  return (
    <div className="overflow-x-auto px-6 py-5">
      <svg viewBox={`0 0 ${width} ${height}`} className="min-w-[720px]">
        {Array.from({ length: 5 }).map((_, index) => {
          const y = padding + ((height - padding * 2) * index) / 4;
          const tickValue = round(maxInventory - ((maxInventory * index) / 4), 0);
          return (
            <g key={index}>
              <line
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="#E5E7EB"
                strokeDasharray="4 6"
              />
              <text x={8} y={y + 4} fill="#94A3B8" fontSize="11">{tickValue} pzs</text>
            </g>
          );
        })}

        <polyline
          fill="none"
          stroke="#DC2626"
          strokeWidth="4"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polyline}
        />

        {safePoints.map((point, index) => {
          const x = padding + ((width - padding * 2) * index) / Math.max(safePoints.length - 1, 1);
          const y = height - padding - ((height - padding * 2) * Number(point.inventory || 0)) / maxInventory;
          const isDepletionPoint = depletionPoint && point.day === depletionPoint.day && Number(point.inventory || 0) < 1;
          return (
            <g key={`${point.day}-${point.inventory}`}>
              <circle cx={x} cy={y} r={isDepletionPoint ? "6.5" : "5"} fill="#DC2626" stroke="#FFFFFF" strokeWidth="2" />
              <text x={x} y={y - 12} fill="#1F2933" fontSize="11" textAnchor="middle">
                {Number(point.inventory || 0) < 1 ? "< 1" : roundWhole(point.inventory)}
              </text>
              <line x1={x} y1={height - padding} x2={x} y2={height - padding + 5} stroke="#CBD5E1" />
              <text x={x} y={height - padding + 18} fill="#94A3B8" fontSize="10" textAnchor="middle">
                {`t=${point.t ?? point.day}`}
              </text>
              {isDepletionPoint ? (
                <text x={x + 12} y={y + 6} fill="#B91C1C" fontSize="11">
                  Aquí baja de 1 unidad
                </text>
              ) : null}
            </g>
          );
        })}

        <text x={width / 2 - 18} y={height - 2} fill="#94A3B8" fontSize="11">Días</text>
        <text x={10} y={16} fill="#94A3B8" fontSize="11">Inventario</text>
      </svg>

      <div className="mt-5 flex flex-wrap gap-4 text-sm">
        <div className="inline-flex items-center gap-2 text-[#DC2626]">
          <span className="h-3 w-3 rounded-full bg-[#DC2626]" />
          <span>Comportamiento del inventario</span>
        </div>
        {depletionDay !== null && depletionDay !== undefined ? (
          <div className="inline-flex items-center gap-2 text-[#B91C1C]">
            <span className="h-3 w-3 rounded-full border-2 border-[#B91C1C]" />
            <span>Agotamiento práctico cerca de t={formatExact(depletionDay, 2)}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function PronosticoComercialPage() {
  const [branches, setBranches] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [historicalExpanded, setHistoricalExpanded] = useState(false);
  const [historicalPage, setHistoricalPage] = useState(1);
  const [filters, setFilters] = useState({
    branchId: "",
    targetType: "product",
    productId: "",
    categoryId: "",
    historicalStartDate: DEFAULT_DEMO_CASE.historicalStartDate,
    historicalEndDate: DEFAULT_DEMO_CASE.historicalEndDate,
    forecastEndDate: DEFAULT_DEMO_CASE.forecastEndDate,
  });
  const forecastStartDate = addDateDays(filters.historicalEndDate, 1);
  const dateValidationError = validateDateFilters(filters);

  const executeAnalysis = async (nextFilters) => {
    const validationError = validateDateFilters(nextFilters);
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      branchId: nextFilters.branchId,
      historicalStartDate: nextFilters.historicalStartDate,
      historicalEndDate: nextFilters.historicalEndDate,
      forecastEndDate: nextFilters.forecastEndDate,
      ...(nextFilters.targetType === "product"
        ? { productId: nextFilters.productId }
        : { categoryId: nextFilters.categoryId }),
    };

    setLoading(true);
    try {
      console.info("[pronostico-comercial] ejecutando analisis", payload);
      const data = await getCommercialForecast(payload);
      console.info("[pronostico-comercial] analisis recibido", {
        mode: data?.mode || null,
        branch: data?.branch?.name || null,
        target: data?.target?.name || null,
        metrics: data?.metrics || null,
      });
      setResult(data);
      setError("");
    } catch (loadError) {
      const detailedMessage = [
        loadError?.message || "No se pudo ejecutar el análisis de inventario.",
        loadError?.status ? `(HTTP ${loadError.status})` : "",
      ]
        .filter(Boolean)
        .join(" ");

      console.error("[pronostico-comercial] fallo al ejecutar analisis", {
        message: loadError?.message,
        status: loadError?.status,
        url: loadError?.url,
        data: loadError?.data,
        payload,
      });

      setError(detailedMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.info("[pronostico-comercial] montando ruta");

    const loadOptions = async () => {
      try {
        console.info("[pronostico-comercial] solicitando filtros iniciales");
        const [branchItems, productItems, categoryItems] = await Promise.all([
          getBranches(),
          getProducts(),
          getCategories(),
        ]);

        const safeBranches = Array.isArray(branchItems) ? branchItems : [];
        const safeProducts = Array.isArray(productItems) ? productItems : [];
        const safeCategories = Array.isArray(categoryItems) ? categoryItems : [];

        console.info("[pronostico-comercial] filtros recibidos", {
          branches: safeBranches.length,
          products: safeProducts.length,
          categories: safeCategories.length,
        });

        setBranches(safeBranches);
        setProducts(safeProducts);
        setCategories(safeCategories);

        const defaultBranch =
          safeBranches.find((branch) => branch.name === DEFAULT_DEMO_CASE.branchName) || safeBranches[0];
        const defaultProduct =
          safeProducts.find((product) => product.sku === DEFAULT_DEMO_CASE.productSku) || safeProducts[0];
        const nextFilters = {
          branchId: defaultBranch?.id || "",
          targetType: "product",
          productId: defaultProduct?.id || "",
          categoryId: safeCategories[0]?.id || "",
          historicalStartDate: DEFAULT_DEMO_CASE.historicalStartDate,
          historicalEndDate: DEFAULT_DEMO_CASE.historicalEndDate,
          forecastEndDate: DEFAULT_DEMO_CASE.forecastEndDate,
        };

        console.info("[pronostico-comercial] filtros iniciales resueltos", nextFilters);
        setFilters(nextFilters);
        setBootstrapped(true);
      } catch (loadError) {
        console.error("[pronostico-comercial] fallo al cargar filtros", {
          message: loadError?.message,
          status: loadError?.status,
          url: loadError?.url,
          data: loadError?.data,
        });
        setError(loadError.message || "No se pudieron cargar los filtros del análisis.");
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    if (!bootstrapped) return;
    if (!filters.branchId) return;
    if (filters.targetType === "product" && !filters.productId) return;
    if (filters.targetType === "category" && !filters.categoryId) return;
    if (dateValidationError) {
      setError(dateValidationError);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      console.info("[pronostico-comercial] disparando analisis automatico", filters);
      executeAnalysis(filters);
    }, 220);

    return () => window.clearTimeout(timeoutId);
  }, [bootstrapped, dateValidationError, filters]);

  useEffect(() => {
    setHistoricalPage(1);
  }, [result]);

  const summaryItems = useMemo(() => {
    const metrics = result?.metrics || {
      averageDailyDemand: 0,
      stockCurrent: 0,
      coverageDays: null,
    };

    return [
      {
        key: "avg",
        label: "Cuánto se vende por día",
        value: renderUnitMetric(metrics.averageDailyDemand, "pzs/día"),
        description: "Promedio real del periodo",
        icon: TrendingUp,
        bgClassName: "bg-[#EEF5FF]",
        iconClassName: "text-[#1D6FD1]",
      },
      {
        key: "stock",
        label: "Lo que tienes ahorita",
        value: renderUnitMetric(metrics.stockCurrent),
        description: "Stock actual en la sucursal",
        icon: Boxes,
        bgClassName: "bg-[#ECFDF5]",
        iconClassName: "text-[#047857]",
      },
      {
        key: "coverage",
        label: "Días de inventario restantes",
        value: renderDaysMetric(metrics.coverageDays),
        description:
          Number(metrics.coverageDays || 0) > 0
            ? "Tiempo estimado al ritmo actual"
            : "Sin información suficiente",
        icon: Clock3,
        bgClassName: "bg-[#FFF8DB]",
        iconClassName: "text-[#8A5C00]",
      },
    ];
  }, [result]);

  const historicalSection = useMemo(() => {
    const rows = result?.historicalData || [];
    const historicalSummary = result?.summary?.historical || {};
    const totalRecords = rows.length;
    const pageSize = 10;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
    const safePage = Math.min(historicalPage, totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const visibleRows = rows.slice(startIndex, startIndex + pageSize);
    const totalUnits = Number(historicalSummary.unitsSold ?? rows.reduce((sum, item) => sum + Number(item.unitsSold || 0), 0));
    const totalTransactions = Number(historicalSummary.transactions ?? rows.reduce((sum, item) => sum + Number(item.transactions || 0), 0));
    const averageUnits = totalRecords > 0 ? totalUnits / totalRecords : 0;
    const bestPeriod = rows.reduce((best, item) => {
      if (!best) return item;
      return Number(item.unitsSold || 0) > Number(best.unitsSold || 0) ? item : best;
    }, null);
    const trend = trendLabel(rows[0]?.unitsSold, rows[rows.length - 1]?.unitsSold);
    const recentWindow = rows.slice(-Math.min(5, rows.length));
    const recentAverage =
      recentWindow.length > 0
        ? recentWindow.reduce((sum, item) => sum + Number(item.unitsSold || 0), 0) / recentWindow.length
        : 0;
    const averageDailyDemand = Number(result?.metrics?.averageDailyDemand || 0);
    const stockCurrent = Number(result?.metrics?.stockCurrent || 0);
    const coverageDays = Number(result?.metrics?.coverageDays || 0);

    let analyticalNote = "Sin suficientes datos para lectura histórica.";
    if (rows.length > 0) {
      const bestPeriodLabel = bestPeriod?.periodLabel || "sin dato";
      analyticalNote = `Se vendieron ${roundWhole(totalUnits)} piezas entre el ${historicalSummary.startDate} y el ${historicalSummary.endDate}. La serie histórica muestra una tendencia ${trend}. El mejor periodo fue ${bestPeriodLabel} con ${roundWhole(
        bestPeriod?.unitsSold
      )} pzs, y el promedio reciente ronda ${roundWhole(recentAverage)} pzs por ${granularityLabel(
        result?.display?.historyGranularity || "day"
      )}.`;
    }

    return {
      rows,
      visibleRows,
      totalRecords,
      totalPages,
      safePage,
      durationNote:
        averageDailyDemand > 0 && stockCurrent > 0 && coverageDays > 0
          ? `Con un promedio de ${formatExact(averageDailyDemand)} piezas vendidas por día y un inventario actual de ${roundWhole(stockCurrent)} piezas, el producto alcanzaría aproximadamente para ${roundWhole(coverageDays)} días.`
          : "Con la información actual todavía no se puede expresar con claridad cuántos días durará el inventario.",
      summaryCards: [
        { key: "units", label: "Unidades vendidas", value: renderUnitMetric(totalUnits), description: "Acumulado del histórico visible" },
        {
          key: "avg",
          label: "Promedio por día",
          value: renderUnitMetric(result?.metrics?.averageDailyDemand || averageUnits, "pzs/día"),
          description: "Salida diaria promedio del producto",
        },
        {
          key: "range",
          label: "Rango histórico",
          value: <div className="text-2xl font-extrabold text-[#1F2933]">{result?.filters?.historicalRangeLabel || "Sin dato"}</div>,
          description: "Periodo real usado para el análisis",
        },
        { key: "best", label: "Mejor periodo", value: renderUnitMetric(bestPeriod?.unitsSold || 0), description: bestPeriod?.periodLabel || "Sin dato" },
        { key: "transactions", label: "Transacciones", value: <div className="text-3xl font-extrabold text-[#1F2933]">{roundWhole(totalTransactions)}</div>, description: "Movimientos registrados" },
      ],
      analyticalNote,
    };
  }, [historicalPage, result]);

  const inventoryProjection = result?.inventoryPrediction || null;
  const mathModel = result?.mathModel || null;
  const executiveSummary = useMemo(() => {
    if (!result) return "";
    const initial = roundWhole(mathModel?.stockInicial ?? inventoryProjection?.stockInitial ?? result.metrics.stockCurrent);
    const final = roundWhole(mathModel?.stockObservado ?? result.metrics.stockCurrent);
    const elapsed = roundWhole(mathModel?.diasTranscurridos ?? 0);
    const days = roundWhole(mathModel?.tiempoAgotamiento ?? result.metrics.coverageDays);
    return `Con base en el periodo seleccionado, el producto pasó de ${initial} a ${final} piezas en ${elapsed} días y podría agotarse en aproximadamente ${days} días si mantiene el mismo ritmo de venta.`;
  }, [result]);

  return (
    <RoleLayout
      requiredRoles={["DUENO", "ADMIN"]}
      title="Duración de inventario"
      subtitle="Una vista simple para entender cuántos días de inventario te quedan al ritmo actual"
    >
      <section className="space-y-6">
        <CommercialHero
          title="Duración de inventario"
          description="Analiza las ventas recientes y visualiza de forma simple cuántos días podría durar el inventario disponible."
          actions={
            <SecondaryButton type="button" onClick={() => executeAnalysis(filters)} disabled={loading}>
              <RefreshCcw size={16} />
              {loading ? "Actualizando..." : "Actualizar"}
            </SecondaryButton>
          }
        />

        <CommercialFilterCard
          subtitle="Configura la sucursal, el objetivo de análisis y las fechas reales para revisar cuánto podría durar el inventario."
          actions={
            <PrimaryButton type="button" onClick={() => executeAnalysis(filters)} disabled={loading || Boolean(dateValidationError)}>
              <Sparkles size={16} />
              {loading ? "Actualizando..." : "Actualizar análisis"}
            </PrimaryButton>
          }
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-7">
            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Sucursal</span>
              <select
                value={filters.branchId}
                onChange={(event) => setFilters((current) => ({ ...current, branchId: event.target.value }))}
                className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none focus:border-[#4A90E2]"
              >
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>{branch.name}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Analizar por</span>
              <select
                value={filters.targetType}
                onChange={(event) => setFilters((current) => ({ ...current, targetType: event.target.value }))}
                className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none focus:border-[#4A90E2]"
              >
                <option value="product">Producto</option>
                <option value="category">Categoría</option>
              </select>
            </label>

            {filters.targetType === "product" ? (
              <label className="flex flex-col gap-2 xl:col-span-2">
                <span className="text-sm text-[#333]">Producto</span>
                <select
                  value={filters.productId}
                  onChange={(event) => setFilters((current) => ({ ...current, productId: event.target.value }))}
                  className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none focus:border-[#4A90E2]"
                >
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <label className="flex flex-col gap-2 xl:col-span-2">
                <span className="text-sm text-[#333]">Categoría</span>
                <select
                  value={filters.categoryId}
                  onChange={(event) => setFilters((current) => ({ ...current, categoryId: event.target.value }))}
                  className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none focus:border-[#4A90E2]"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <DateField
              label="Fecha inicio histórico"
              value={filters.historicalStartDate}
              onChange={(value) => setFilters((current) => ({ ...current, historicalStartDate: value }))}
              helperText="Primer día de ventas a analizar"
            />

            <DateField
              label="Fecha fin histórico"
              value={filters.historicalEndDate}
              onChange={(value) => setFilters((current) => ({ ...current, historicalEndDate: value }))}
              helperText="Último día real del histórico"
            />

            <DateField
              label="Fecha final de análisis"
              value={filters.forecastEndDate}
              onChange={(value) => setFilters((current) => ({ ...current, forecastEndDate: value }))}
              helperText="Hasta qué día quieres revisar la duración del inventario"
            />
          </div>

          <div className="mt-4 rounded-2xl border border-[#FFE9A8] bg-[#FFF8DB] px-4 py-3 text-sm text-[#6B4E00]">
            <p className="font-semibold text-[#1F2933]">
              Ventana de revisión: {forecastStartDate || "fecha pendiente"} al {filters.forecastEndDate || "fecha pendiente"}
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              El cálculo parte del día siguiente al cierre del histórico.
            </p>
          </div>
        </CommercialFilterCard>

        {dateValidationError ? (
          <div className="rounded-3xl border border-[#FFE9A8] bg-[#FFF8DB] px-5 py-4 text-sm text-[#8A5C00]">
            {dateValidationError}
          </div>
        ) : null}

        {error ? (
          <div className="rounded-3xl border border-[#FECACA] bg-[#FFF1F2] px-5 py-4 text-sm text-[#BE123C]">
            {error}
          </div>
        ) : null}

        {result?.notices?.length ? (
          <div className="grid gap-3">
            {result.notices.map((notice) => (
              <div key={`${notice.kind}-${notice.title}`} className="rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD] px-5 py-4">
                <p className="text-sm font-semibold text-[#1F2933]">{notice.title}</p>
                <p className="mt-1 text-sm text-[#4B5563]">{notice.message}</p>
              </div>
            ))}
          </div>
        ) : null}

        {!result ? (
          <CommercialPanel title="Todavía no hay un análisis" subtitle="Selecciona producto, sucursal y fechas para revisar cuánto podría durar tu inventario.">
            <CommercialEmptyState
              icon={PackageSearch}
              title="Sin análisis todavía"
              description="Cuando ejecutes el análisis, aquí verás cuánto se vende por día, cuánto inventario tienes y cuántos días podría alcanzarte."
            />
          </CommercialPanel>
        ) : (
          <>
            <CommercialPanel
              title="Resumen del análisis"
              subtitle="Lectura ejecutiva del histórico, estado actual y proyección."
            >
              <div className="px-6 py-6">
                <div className="rounded-[28px] border border-[#FFE29A] bg-[linear-gradient(135deg,#FFF8DB_0%,#FFFDF5_52%,#FFFFFF_100%)] px-6 py-6 shadow-[0_18px_44px_rgba(245,158,11,0.12)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A5C00]">Resultado principal</p>
                  <p className="mt-3 max-w-4xl text-xl font-bold leading-8 text-[#1F2933]">
                    {executiveSummary}
                  </p>
                </div>
              </div>
            </CommercialPanel>

            <CommercialSummaryGrid items={summaryItems} />

            <CommercialPanel
              title="Comportamiento del inventario"
              subtitle="Histórico observado, proyección y punto estimado de agotamiento en una sola vista."
            >
              <div className="grid gap-6 border-b border-[#F1F5F9] px-6 py-5 xl:grid-cols-[0.9fr,1.1fr]">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-2">
                  <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">¿Cuándo podría acabarse?</p>
                    <p className="mt-2 text-3xl font-extrabold text-[#1F2933]">{roundWhole(mathModel?.tiempoAgotamiento ?? result.metrics.coverageDays)} días</p>
                    <p className="mt-2 text-xs text-[#6B7280]">Tiempo estimado al ritmo actual</p>
                  </div>
                  <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Inventario actual</p>
                    <p className="mt-2 text-3xl font-extrabold text-[#1F2933]">{roundWhole(mathModel?.stockObservado ?? result.metrics.stockCurrent)} pzs</p>
                    <p className="mt-2 text-xs text-[#6B7280]">Piezas al cierre del periodo</p>
                  </div>
                  <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Histórico</p>
                    <p className="mt-2 text-lg font-bold text-[#1F2933]">{result.filters.historicalRangeLabel}</p>
                    <p className="mt-2 text-xs text-[#6B7280]">Esto es lo que pasó en los días seleccionados</p>
                  </div>
                  <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Predicción</p>
                    <p className="mt-2 text-lg font-bold text-[#1F2933]">{result.filters.forecastRangeLabel}</p>
                    <p className="mt-2 text-xs text-[#6B7280]">Esto podría pasar si se sigue vendiendo igual</p>
                  </div>
                </div>

                <div className="rounded-[28px] border border-[#E5E7EB] bg-white shadow-[0_18px_42px_rgba(15,23,42,0.05)]">
                  <InventoryProjectionChart
                    points={inventoryProjection?.points || mathModel?.predicciones || []}
                    depletionDay={mathModel?.tiempoAgotamiento}
                  />
                </div>
              </div>
            </CommercialPanel>

            <CommercialPanel
              title="¿Cómo se ha vendido este producto?"
              subtitle={`Resumen de ventas reales de ${result.target.name} en ${result.branch.name} durante ${result.filters.historicalRangeLabel}.`}
            >
                <div className="space-y-4 px-6 py-5">
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Registros</p>
                      <p className="mt-1 text-lg font-bold text-[#1F2933]">{historicalSection.totalRecords}</p>
                    </div>
                    <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 md:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Rango disponible</p>
                      <p className="mt-1 text-sm font-semibold text-[#1F2933]">{result.filters.historicalRangeLabel}</p>
                      <p className="mt-1 text-xs text-[#6B7280]">Rango consultado con ventas reales hasta el último movimiento disponible</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHistoricalExpanded((current) => !current)}
                      className="inline-flex items-center justify-between gap-3 rounded-2xl border border-[#FFE9A8] bg-[#FFF8DB] px-4 py-3 text-left text-sm font-semibold text-[#1F2933]"
                    >
                      <div>
                        <p>{historicalExpanded ? "Ocultar detalle histórico" : "Ver detalle histórico"}</p>
                        <p className="mt-1 text-xs font-medium text-[#6B7280]">Tabla paginada de 10 registros</p>
                      </div>
                      {historicalExpanded ? <ChevronUp size={18} className="text-[#8A5C00]" /> : <ChevronDown size={18} className="text-[#8A5C00]" />}
                    </button>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                    {historicalSection.summaryCards.map((item) => (
                      <div key={item.key} className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">{item.label}</p>
                        <div className="mt-2">{item.value}</div>
                        <p className="mt-2 text-xs text-[#6B7280]">{item.description}</p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Resumen del comportamiento</p>
                    <p className="mt-2 text-sm text-[#4B5563]">{historicalSection.analyticalNote}</p>
                  </div>

                  {historicalSection.durationNote ? (
                    <div className="rounded-2xl border border-[#FFE9A8] bg-[#FFF8DB] px-4 py-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8A5C00]">⏳ Duración estimada del inventario</p>
                      <p className="mt-2 text-sm font-semibold text-[#1F2933]">{historicalSection.durationNote}</p>
                    </div>
                  ) : null}

                  {historicalExpanded ? (
                    <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
                      <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse">
                          <thead className="bg-[#FFF9E6]">
                            <tr>
                              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Periodo</th>
                              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Unidades</th>
                              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Total vendido</th>
                              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Transacciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {historicalSection.visibleRows.map((item) => (
                              <tr key={item.periodLabel} className="border-t border-[#F1F5F9]">
                                <td className="px-5 py-4 text-sm text-[#374151]">{item.periodLabel}</td>
                                <td className="px-5 py-4 text-sm font-semibold text-[#1F2933]">{renderTableUnit(item.unitsSold)}</td>
                                <td className="px-5 py-4 text-sm text-[#374151]">{formatCurrency(item.totalSold)}</td>
                                <td className="px-5 py-4 text-sm text-[#374151]">{item.transactions}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="flex flex-col gap-3 border-t border-[#F1F5F9] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-[#6B7280]">
                          Página <span className="font-semibold text-[#1F2933]">{historicalSection.safePage}</span> de{" "}
                          <span className="font-semibold text-[#1F2933]">{historicalSection.totalPages}</span>
                        </p>
                        <div className="flex items-center gap-3">
                          <SecondaryButton
                            type="button"
                            onClick={() => setHistoricalPage((current) => Math.max(1, current - 1))}
                            disabled={historicalSection.safePage <= 1}
                          >
                            Anterior
                          </SecondaryButton>
                          <SecondaryButton
                            type="button"
                            onClick={() =>
                              setHistoricalPage((current) => Math.min(historicalSection.totalPages, current + 1))
                            }
                            disabled={historicalSection.safePage >= historicalSection.totalPages}
                          >
                            Siguiente
                          </SecondaryButton>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </CommercialPanel>

            <CommercialPanel title="Simulación de escenarios" subtitle="Comparativo simple de duración del inventario en distintos contextos.">
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse">
                  <thead className="bg-[#FFF9E6]">
                    <tr>
                      <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Escenario</th>
                      <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Ritmo diario usado</th>
                      <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Inventario considerado</th>
                      <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Días estimados</th>
                      <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Nivel de riesgo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.simulations.map((scenario) => (
                      <tr key={scenario.key} className="border-t border-[#F1F5F9]">
                        <td className="px-5 py-4 font-semibold text-[#1F2933]">{scenarioBusinessLabel(scenario.key, scenario.label)}</td>
                        <td className="px-5 py-4 text-sm text-[#374151]">
                          <span className="font-semibold text-[#1F2933]">{roundWhole(scenario.averageDailyDemand || scenario.projectedDemand)} pzs/día</span>
                        </td>
                        <td className="px-5 py-4 text-sm text-[#374151]">{renderTableUnit(scenario.stockConsidered)}</td>
                        <td className="px-5 py-4 text-sm text-[#374151]">{renderTableDays(scenario.coverageDays)}</td>
                        <td className="px-5 py-4 text-sm text-[#374151]">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${riskTone(scenario.riskLevel)}`}>
                            {scenario.riskLevel === "ALTO" ? "⚠️ Riesgo alto" : scenario.riskLevel === "MEDIO" ? "🟡 Atención" : "🟢 Bien"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CommercialPanel>

            <CommercialPanel title="Ver cálculo matemático detallado" subtitle="Disponible solo si quieres revisar la parte académica del análisis.">
              <div className="px-6 py-5">
                <details className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-4">
                  <summary className="cursor-pointer text-sm font-semibold text-[#1F2933]">
                    Abrir detalle del cálculo
                  </summary>
                  {mathModel?.insufficientData ? (
                    <p className="mt-3 text-sm text-[#6B4E00]">
                      {mathModel.message || "No hay datos suficientes para calcular el modelo matemático de este producto."}
                    </p>
                  ) : (
                    <div className="mt-4 grid gap-4 xl:grid-cols-[0.9fr,1.1fr]">
                      <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">¿Cómo se calculó?</p>
                        <p className="mt-2 text-sm leading-6 text-[#4B5563]">
                          Primero se revisó cuántas piezas había al iniciar el periodo. Después se restaron las ventas registradas durante los días seleccionados. Con eso se obtuvo el promedio de salida diaria y se calculó cuánto tiempo podrían durar las piezas restantes.
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[#E5E7EB] bg-white px-4 py-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Detalle</p>
                        <p className="mt-2 text-sm text-[#4B5563]">Inventario inicial: <span className="font-semibold text-[#1F2933]">{roundWhole(mathModel?.stockInicial)} pzs</span></p>
                        <p className="mt-2 text-sm text-[#4B5563]">Inventario final observado: <span className="font-semibold text-[#1F2933]">{roundWhole(mathModel?.stockObservado)} pzs</span></p>
                        <p className="mt-2 text-sm text-[#4B5563]">Días transcurridos: <span className="font-semibold text-[#1F2933]">{roundWhole(mathModel?.diasTranscurridos)}</span></p>
                        <p className="mt-2 text-sm text-[#4B5563]">Tiempo estimado de agotamiento: <span className="font-semibold text-[#1F2933]">{formatExact(mathModel?.tiempoAgotamiento, 2)} días</span></p>
                      </div>
                    </div>
                  )}
                </details>
              </div>
            </CommercialPanel>
          </>
        )}
      </section>
    </RoleLayout>
  );
}
