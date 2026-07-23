"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  Eye,
  FileText,
  ReceiptText,
  RefreshCcw,
  Search,
  TrendingUp,
  Wallet,
} from "lucide-react";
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
import { getSalesReport } from "@/lib/sales-admin.service";

const PAYMENT_METHOD_OPTIONS = [
  { value: "", label: "Todos" },
  { value: "EFECTIVO", label: "Efectivo" },
  { value: "TARJETA", label: "Tarjeta" },
  { value: "TRANSFERENCIA", label: "Transferencia" },
  { value: "MIXTO", label: "Mixto" },
];

const STATUS_OPTIONS = [
  { value: "", label: "Todos" },
  { value: "COMPLETADA", label: "Completada" },
  { value: "CANCELADA", label: "Cancelada" },
  { value: "PARCIALMENTE_DEVUELTA", label: "Parcialmente devuelta" },
  { value: "DEVUELTA", label: "Devuelta" },
];

const PERIOD_OPTIONS = [
  { value: "all", label: "Todos" },
  { value: "day", label: "Día" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mes" },
  { value: "range", label: "Rango de fechas" },
];

function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(Number(value || 0));
}

function formatDateTime(value) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatDateOnly(value) {
  if (!value) return "Sin fecha";
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
  }).format(new Date(`${value}T00:00:00`));
}

function formatStatus(value) {
  const labels = {
    COMPLETADA: "Completada",
    CANCELADA: "Cancelada",
    PARCIALMENTE_DEVUELTA: "Parcialmente devuelta",
    DEVUELTA: "Devuelta",
  };
  return labels[value] || value || "Sin estado";
}

function buildPeriodRange(periodPreset, customDateFrom, customDateTo) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  if (periodPreset === "day") {
    return { dateFrom: today, dateTo: today };
  }

  if (periodPreset === "week") {
    const from = new Date(now);
    from.setDate(now.getDate() - 6);
    return { dateFrom: from.toISOString().slice(0, 10), dateTo: today };
  }

  if (periodPreset === "month") {
    const from = new Date(now);
    from.setDate(now.getDate() - 29);
    return { dateFrom: from.toISOString().slice(0, 10), dateTo: today };
  }

  if (periodPreset === "range") {
    return { dateFrom: customDateFrom || "", dateTo: customDateTo || "" };
  }

  return { dateFrom: "", dateTo: "" };
}

function getStoredUserName() {
  if (typeof window === "undefined") return "";

  try {
    const raw = localStorage.getItem("user") || sessionStorage.getItem("user");
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return [parsed?.nombre, parsed?.apellido].filter(Boolean).join(" ").trim() || parsed?.email || "";
  } catch {
    return "";
  }
}

function SaleDetailModal({ sale, onClose }) {
  if (!sale) return null;

  const totalQuantity = sale.saleDetails.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  return (
    <CommercialModalShell
      eyebrow="Reportes de ventas"
      title={`Detalle ${sale.folio}`}
      subtitle="Consulta el desglose completo de la venta filtrada."
      maxWidthClassName="max-w-5xl"
      onClose={onClose}
    >
      <div className="space-y-5 px-6 py-5 sm:px-8">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Fecha</p>
            <p className="mt-2 font-semibold text-[#1F2933]">{formatDateTime(sale.createdAt)}</p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Sucursal</p>
            <p className="mt-2 font-semibold text-[#1F2933]">{sale.branch?.name || "Sin sucursal"}</p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Empleado</p>
            <p className="mt-2 font-semibold text-[#1F2933]">{sale.user?.nombre || "Sin usuario"}</p>
          </div>
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Método / Estado</p>
            <p className="mt-2 font-semibold text-[#1F2933]">{sale.paymentMethod} · {formatStatus(sale.status)}</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
          <table className="min-w-full border-collapse">
            <thead className="bg-[#FFF9E6]">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Producto</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Cantidad</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Precio unitario</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Descuento</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.saleDetails.map((item) => (
                <tr key={item.id} className="border-t border-[#F1F5F9]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1F2933]">{item.productName}</p>
                    <p className="mt-1 text-xs text-[#6B7280]">{item.category || "Sin categoría"}</p>
                    {item.offer ? <p className="mt-1 text-xs font-semibold text-[#8A5C00]">{item.offer.name}</p> : null}
                  </td>
                  <td className="px-4 py-3 text-sm text-[#374151]">{item.quantity}</td>
                  <td className="px-4 py-3 text-sm text-[#374151]">{formatCurrency(item.price)}</td>
                  <td className="px-4 py-3 text-sm text-[#374151]">{formatCurrency(item.lineDiscount)}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-[#1F2933]">{formatCurrency(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl border border-[#FFE9A8] bg-[#FFF8DB] p-4">
          <div className="flex items-center justify-between text-sm text-[#4B5563]">
            <span>Productos / Cantidad</span>
            <span className="font-semibold text-[#1F2933]">{sale.saleDetails.length} / {totalQuantity}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm text-[#4B5563]">
            <span>Subtotal</span>
            <span className="font-semibold text-[#1F2933]">{formatCurrency(sale.subtotal)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm text-[#4B5563]">
            <span>Descuento</span>
            <span className="font-semibold text-[#1F2933]">{formatCurrency(sale.discount)}</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-[#F6E7B8] pt-3">
            <span className="text-sm font-semibold text-[#1F2933]">Total final</span>
            <span className="text-2xl font-extrabold text-[#1F2933]">{formatCurrency(sale.total)}</span>
          </div>
        </div>
      </div>
    </CommercialModalShell>
  );
}

export default function ReportesVentasPage() {
  const pageSize = 10;
  const [branches, setBranches] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailSale, setDetailSale] = useState(null);
  const [showInsights, setShowInsights] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    periodPreset: "all",
    customDateFrom: "",
    customDateTo: "",
    branchId: "",
    userId: "",
    categoryId: "",
    productId: "",
    status: "",
    paymentMethod: "",
  });

  const resolvedDateRange = useMemo(
    () => buildPeriodRange(filters.periodPreset, filters.customDateFrom, filters.customDateTo),
    [filters.customDateFrom, filters.customDateTo, filters.periodPreset]
  );

  const apiFilters = useMemo(
    () => ({
      branchId: filters.branchId,
      userId: filters.userId,
      categoryId: filters.categoryId,
      productId: filters.productId,
      status: filters.status,
      paymentMethod: filters.paymentMethod,
      dateFrom: resolvedDateRange.dateFrom,
      dateTo: resolvedDateRange.dateTo,
    }),
    [filters, resolvedDateRange]
  );

  const loadReport = async (nextFilters = apiFilters) => {
    setLoading(true);
    try {
      const data = await getSalesReport(nextFilters);
      setReport(data);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "No se pudo cargar el reporte de ventas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBranches().then(setBranches).catch(() => setBranches([]));
  }, []);

  useEffect(() => {
    loadReport(apiFilters);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [report, filters]);

  const summaryItems = useMemo(() => {
    const summary = report?.summary || {
      totalSold: 0,
      saleCount: 0,
      averageTicket: 0,
      effectiveSaleCount: 0,
    };

    return [
      {
        key: "sold",
        label: "Ingreso total",
        value: formatCurrency(summary.totalSold),
        description: "Monto acumulado del reporte filtrado",
        icon: Wallet,
        bgClassName: "bg-[#ECFDF5]",
        iconClassName: "text-[#047857]",
      },
      {
        key: "transactions",
        label: "Transacciones",
        value: summary.saleCount,
        description: "Ventas encontradas en el reporte",
        icon: ReceiptText,
        bgClassName: "bg-[#EEF5FF]",
        iconClassName: "text-[#1D6FD1]",
      },
      {
        key: "effective",
        label: "Ventas efectivas",
        value: summary.effectiveSaleCount,
        description: "Excluye tickets cancelados",
        icon: TrendingUp,
        bgClassName: "bg-[#FFF8DB]",
        iconClassName: "text-[#8A5C00]",
      },
      {
        key: "avg",
        label: "Ticket promedio",
        value: formatCurrency(summary.averageTicket),
        description: "Promedio sobre ventas efectivas",
        icon: BarChart3,
        bgClassName: "bg-[#FFF1F2]",
        iconClassName: "text-[#BE123C]",
      },
    ];
  }, [report]);

  const tableRows = useMemo(() => {
    return (report?.sales || []).map((sale) => {
      const totalQuantity = sale.saleDetails.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
      const productSummary = sale.saleDetails
        .slice(0, 2)
        .map((item) => item.productName)
        .join(", ");
      const remaining = Math.max(sale.saleDetails.length - 2, 0);

      return {
        ...sale,
        totalQuantity,
        productSummary: remaining > 0 ? `${productSummary} +${remaining}` : productSummary || "Sin productos",
      };
    });
  }, [report]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(tableRows.length / pageSize)), [tableRows.length]);
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return tableRows.slice(start, start + pageSize);
  }, [safeCurrentPage, tableRows, totalPages]);

  const insightCards = useMemo(() => {
    const insights = report?.insights || {};
    return [
      {
        key: "highest-sale",
        label: "Mayor venta",
        value: insights.highestSale ? formatCurrency(insights.highestSale.total) : "Sin dato",
        description: insights.highestSale
          ? `${insights.highestSale.folio} · ${insights.highestSale.branchName}`
          : "No hay ventas para analizar",
      },
      {
        key: "busiest-day",
        label: "Día con más ventas",
        value: insights.busiestDay ? `${insights.busiestDay.count} tickets` : "Sin dato",
        description: insights.busiestDay ? `${formatDateOnly(insights.busiestDay.date)} · ${formatCurrency(insights.busiestDay.total)}` : "Sin histórico suficiente",
      },
      {
        key: "top-product",
        label: "Producto más vendido",
        value: insights.topProduct?.productName || "Sin dato",
        description: insights.topProduct ? `${insights.topProduct.quantity} unidades` : "Sin ranking disponible",
      },
      {
        key: "top-category",
        label: "Categoría más vendida",
        value: insights.topCategory?.categoryName || "Sin dato",
        description: insights.topCategory ? `${insights.topCategory.quantity} unidades` : "Sin ranking disponible",
      },
      {
        key: "top-employee",
        label: "Empleado con más ventas",
        value: insights.topEmployee?.userName || "Sin dato",
        description: insights.topEmployee ? `${insights.topEmployee.count} tickets · ${formatCurrency(insights.topEmployee.total)}` : "Sin ranking disponible",
      },
      {
        key: "top-branch",
        label: "Sucursal con más ventas",
        value: insights.topBranch?.branchName || "Sin dato",
        description: insights.topBranch ? `${insights.topBranch.count} tickets · ${formatCurrency(insights.topBranch.total)}` : "Sin ranking disponible",
      },
      {
        key: "top-payment",
        label: "Método más usado",
        value: insights.topPaymentMethod?.paymentMethod || "Sin dato",
        description: insights.topPaymentMethod ? `${insights.topPaymentMethod.count} ventas` : "Sin ranking disponible",
      },
    ];
  }, [report]);

  const reportDescription = useMemo(() => {
    const parts = [];
    const periodLabel = PERIOD_OPTIONS.find((item) => item.value === filters.periodPreset)?.label || "Todos";
    parts.push(`Periodo: ${periodLabel}`);
    if (resolvedDateRange.dateFrom || resolvedDateRange.dateTo) {
      parts.push(`Fechas: ${resolvedDateRange.dateFrom || "inicio"} a ${resolvedDateRange.dateTo || "hoy"}`);
    }
    if (branches.find((item) => item.id === filters.branchId)?.name) {
      parts.push(`Sucursal: ${branches.find((item) => item.id === filters.branchId)?.name}`);
    }
    return parts.join(" · ");
  }, [branches, filters.branchId, filters.periodPreset, resolvedDateRange.dateFrom, resolvedDateRange.dateTo]);

  const handleGeneratePdf = () => {
    if (!report) return;

    const generatedAt = new Intl.DateTimeFormat("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());
    const generatedBy = getStoredUserName() || "Administrador";
    const saleRows = tableRows
      .map(
        (sale) => `
          <tr>
            <td>${sale.folio}</td>
            <td>${formatDateTime(sale.createdAt)}</td>
            <td>${sale.branch?.name || "Sin sucursal"}</td>
            <td>${sale.user?.nombre || "Sin usuario"}</td>
            <td>${sale.productSummary}</td>
            <td>${sale.totalQuantity}</td>
            <td>${formatCurrency(sale.subtotal)}</td>
            <td>${formatCurrency(sale.discount)}</td>
            <td>${formatCurrency(sale.total)}</td>
            <td>${sale.paymentMethod}</td>
            <td>${formatStatus(sale.status)}</td>
          </tr>
        `
      )
      .join("");

    const summary = report.summary || {};
    const insightList = insightCards
      .map((item) => `<li><strong>${item.label}:</strong> ${item.value} <span style="color:#6B7280;">${item.description}</span></li>`)
      .join("");

    const html = `
      <html>
        <head>
          <title>Reporte de ventas - La Pape</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 28px; color: #1F2933; }
            h1, h2, h3 { margin: 0; }
            .muted { color: #6B7280; }
            .section { margin-top: 24px; }
            .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
            .card { border: 1px solid #E5E7EB; border-radius: 16px; padding: 14px; background: #FCFCFD; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 12px; }
            th, td { border: 1px solid #E5E7EB; padding: 8px; text-align: left; vertical-align: top; }
            th { background: #FFF9E6; }
            ul { padding-left: 18px; }
          </style>
        </head>
        <body>
          <h1>La Pape</h1>
          <p class="muted">Reporte administrativo de ventas</p>
          <div class="section">
            <p><strong>Fecha de generación:</strong> ${generatedAt}</p>
            <p><strong>Generado por:</strong> ${generatedBy}</p>
            <p><strong>Filtros aplicados:</strong> ${reportDescription}</p>
          </div>
          <div class="section grid">
            <div class="card"><strong>Ingreso total</strong><br/>${formatCurrency(summary.totalSold)}</div>
            <div class="card"><strong>Transacciones</strong><br/>${summary.saleCount || 0}</div>
            <div class="card"><strong>Ventas efectivas</strong><br/>${summary.effectiveSaleCount || 0}</div>
            <div class="card"><strong>Ticket promedio</strong><br/>${formatCurrency(summary.averageTicket)}</div>
          </div>
          <div class="section">
            <h3>Estadísticas destacadas</h3>
            <ul>${insightList}</ul>
          </div>
          <div class="section">
            <h3>Detalle de ventas</h3>
            <table>
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>Fecha</th>
                  <th>Sucursal</th>
                  <th>Empleado</th>
                  <th>Productos</th>
                  <th>Cantidad</th>
                  <th>Subtotal</th>
                  <th>Descuento</th>
                  <th>Total</th>
                  <th>Método</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>${saleRows}</tbody>
            </table>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "noopener,noreferrer,width=1200,height=900");
    if (!printWindow) {
      setError("El navegador bloqueó la ventana del PDF. Permite ventanas emergentes e inténtalo de nuevo.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    window.setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <RoleLayout
      requiredRoles={["DUENO", "ADMIN"]}
      title="Reportes de ventas"
      subtitle="Reporte administrativo completo con filtros combinables, detalle real y salida a PDF."
    >
      <section className="space-y-6">
        <CommercialHero
          title="Reportes de ventas"
          description="Consulta ventas reales por periodo, sucursal, empleado, producto, categoría, método de pago y estado; luego genera un PDF con el mismo reporte filtrado."
          actions={
            <>
              <SecondaryButton type="button" onClick={() => loadReport(apiFilters)} disabled={loading}>
                <RefreshCcw size={16} />
                {loading ? "Actualizando..." : "Actualizar"}
              </SecondaryButton>
              <PrimaryButton type="button" onClick={handleGeneratePdf} disabled={loading || !report}>
                <FileText size={16} />
                Generar PDF
              </PrimaryButton>
            </>
          }
        />

        {error ? (
          <div className="rounded-3xl border border-[#FECACA] bg-[#FFF1F2] px-5 py-4 text-sm text-[#BE123C]">
            {error}
          </div>
        ) : null}

        <CommercialFilterCard
          subtitle="Combina filtros temporales y comerciales para generar un reporte detallado y consistente con el resumen analítico."
          actions={
            <>
              <SecondaryButton
                type="button"
                onClick={() => {
                  const next = {
                    periodPreset: "all",
                    customDateFrom: "",
                    customDateTo: "",
                    branchId: "",
                    userId: "",
                    categoryId: "",
                    productId: "",
                    status: "",
                    paymentMethod: "",
                  };
                  setFilters(next);
                  loadReport({
                    branchId: "",
                    userId: "",
                    categoryId: "",
                    productId: "",
                    status: "",
                    paymentMethod: "",
                    dateFrom: "",
                    dateTo: "",
                  });
                }}
              >
                <RefreshCcw size={16} />
                Limpiar
              </SecondaryButton>
              <PrimaryButton type="button" onClick={() => loadReport(apiFilters)} disabled={loading}>
                <Search size={16} />
                Generar reporte
              </PrimaryButton>
            </>
          }
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Periodo</span>
              <select
                value={filters.periodPreset}
                onChange={(event) => setFilters((current) => ({ ...current, periodPreset: event.target.value }))}
                className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
              >
                {PERIOD_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Sucursal</span>
              <select
                value={filters.branchId}
                onChange={(event) => setFilters((current) => ({ ...current, branchId: event.target.value }))}
                className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
              >
                <option value="">Todas</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>{branch.name}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Empleado</span>
              <select
                value={filters.userId}
                onChange={(event) => setFilters((current) => ({ ...current, userId: event.target.value }))}
                className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
              >
                <option value="">Todos</option>
                {(report?.options?.employees || []).map((employee) => (
                  <option key={employee.id} value={employee.id}>{employee.name}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Categoría</span>
              <select
                value={filters.categoryId}
                onChange={(event) => setFilters((current) => ({ ...current, categoryId: event.target.value }))}
                className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
              >
                <option value="">Todas</option>
                {(report?.options?.categories || []).map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Producto</span>
              <select
                value={filters.productId}
                onChange={(event) => setFilters((current) => ({ ...current, productId: event.target.value }))}
                className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
              >
                <option value="">Todos</option>
                {(report?.options?.products || []).map((product) => (
                  <option key={product.id} value={product.id}>{product.name}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Método de pago</span>
              <select
                value={filters.paymentMethod}
                onChange={(event) => setFilters((current) => ({ ...current, paymentMethod: event.target.value }))}
                className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
              >
                {PAYMENT_METHOD_OPTIONS.map((option) => (
                  <option key={option.value || "all"} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm text-[#333]">Estado</span>
              <select
                value={filters.status}
                onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
                className="h-12 rounded-xl border-2 border-[#E0E0E0] bg-white px-3 text-[#1C1C1C] outline-none transition focus:border-[#4A90E2]"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value || "all"} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>

            {filters.periodPreset === "range" ? (
              <>
                <Input
                  label="Desde"
                  type="date"
                  value={filters.customDateFrom}
                  onChange={(event) => setFilters((current) => ({ ...current, customDateFrom: event.target.value }))}
                />
                <Input
                  label="Hasta"
                  type="date"
                  value={filters.customDateTo}
                  onChange={(event) => setFilters((current) => ({ ...current, customDateTo: event.target.value }))}
                />
              </>
            ) : (
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 md:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">Rango activo</p>
                <p className="mt-2 text-sm font-semibold text-[#1F2933]">
                  {resolvedDateRange.dateFrom || resolvedDateRange.dateTo
                    ? `${resolvedDateRange.dateFrom || "inicio"} a ${resolvedDateRange.dateTo || "hoy"}`
                    : "Todo el histórico"}
                </p>
              </div>
            )}
          </div>
        </CommercialFilterCard>

        <CommercialPanel
          title="Detalle de ventas"
          subtitle="Tabla principal del reporte administrativo actual, completamente afectada por los filtros seleccionados."
          actions={
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] px-4 py-3 text-sm text-[#4B5563]">
              {reportDescription}
            </div>
          }
        >
          {loading ? (
            <div className="space-y-3 px-6 py-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-20 animate-pulse rounded-3xl border border-[#E5E7EB] bg-[#FCFCFD]" />
              ))}
            </div>
          ) : !tableRows.length ? (
            <CommercialEmptyState
              icon={ReceiptText}
              title="No hay ventas para este reporte"
              description="Prueba otro rango de fechas o ajusta los filtros combinables."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-[1450px] border-collapse">
                <thead className="bg-[#FFF9E6]">
                  <tr>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Folio</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Fecha</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Sucursal</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Empleado</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Productos</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Cantidad</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Subtotal</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Descuento</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Total</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Método</th>
                    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Estado</th>
                    <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.16em] text-[#9CA3AF]">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.map((sale) => (
                    <tr key={sale.id} className="border-t border-[#F1F5F9] align-top">
                      <td className="px-5 py-4 font-semibold text-[#1F2933]">{sale.folio}</td>
                      <td className="px-5 py-4 text-sm text-[#374151]">{formatDateTime(sale.createdAt)}</td>
                      <td className="px-5 py-4 text-sm text-[#374151]">{sale.branch?.name || "Sin sucursal"}</td>
                      <td className="px-5 py-4 text-sm text-[#374151]">{sale.user?.nombre || "Sin usuario"}</td>
                      <td className="px-5 py-4 text-sm text-[#374151] max-w-[260px]">
                        <p className="line-clamp-2">{sale.productSummary}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-[#374151]">{sale.totalQuantity}</td>
                      <td className="px-5 py-4 text-sm text-[#374151]">{formatCurrency(sale.subtotal)}</td>
                      <td className="px-5 py-4 text-sm text-[#374151]">{formatCurrency(sale.discount)}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-[#1F2933]">{formatCurrency(sale.total)}</td>
                      <td className="px-5 py-4 text-sm text-[#374151]">{sale.paymentMethod}</td>
                      <td className="px-5 py-4 text-sm text-[#374151]">{formatStatus(sale.status)}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <SecondaryButton type="button" onClick={() => setDetailSale(sale)}>
                            <Eye size={16} />
                            Ver detalle
                          </SecondaryButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && tableRows.length > 0 ? (
            <div className="flex flex-col gap-3 border-t border-[#F1F5F9] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#6B7280]">
                Página <span className="font-semibold text-[#1F2933]">{safeCurrentPage}</span> de{" "}
                <span className="font-semibold text-[#1F2933]">{totalPages}</span>
              </p>
              <div className="flex items-center gap-3">
                <SecondaryButton
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={safeCurrentPage <= 1}
                >
                  Anterior
                </SecondaryButton>
                <SecondaryButton
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  disabled={safeCurrentPage >= totalPages}
                >
                  Siguiente
                </SecondaryButton>
              </div>
            </div>
          ) : null}
        </CommercialPanel>

        <CommercialPanel
          title="Resumen analítico"
          subtitle="Indicadores y hallazgos del mismo reporte actual. Se mantiene secundario para no quitar foco al detalle."
          actions={
            <SecondaryButton type="button" onClick={() => setShowInsights((current) => !current)}>
              {showInsights ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              {showInsights ? "Ocultar resumen" : "Mostrar resumen"}
            </SecondaryButton>
          }
        >
          <div className="px-6 py-5">
            <CommercialSummaryGrid items={summaryItems} />
          </div>

          {showInsights ? (
            <div className="border-t border-[#F1F5F9] px-6 py-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {insightCards.map((item) => (
                  <article
                    key={item.key}
                    className="rounded-2xl border border-[#E5E7EB] bg-[#FCFCFD] p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">{item.label}</p>
                    <p className="mt-2 text-lg font-bold text-[#1F2933]">{item.value}</p>
                    <p className="mt-2 text-sm text-[#6B7280]">{item.description}</p>
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </CommercialPanel>
      </section>

      <SaleDetailModal sale={detailSale} onClose={() => setDetailSale(null)} />
    </RoleLayout>
  );
}
