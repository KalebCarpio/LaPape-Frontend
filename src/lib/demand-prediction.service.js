import { mockBrands, mockCategories } from "@/lib/business-intelligence/mockCatalog";
import { mockDemandPredictions } from "@/lib/business-intelligence/mockDemandPredictions";
import { mockSalesHistory } from "@/lib/business-intelligence/mockSalesHistory";

const MOCK_DELAY_MS = 420;

let demandState = mockDemandPredictions.map((item) => ({ ...item }));

function wait(ms = MOCK_DELAY_MS) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function applyDemandFilters(items, filters = {}) {
  return items.filter((item) => {
    const search = normalizeText(filters.search);
    const productName = normalizeText(item.product?.name);
    const productCode = normalizeText(item.product?.code);

    if (search && !productName.includes(search) && !productCode.includes(search)) return false;
    if (filters.category && item.product?.category !== filters.category) return false;
    if (filters.brand && item.product?.brand !== filters.brand) return false;
    if (filters.demandLevel && item.demandLevel !== filters.demandLevel) return false;
    if (filters.season && item.season !== filters.season) return false;
    if (filters.discountFilter === "Con descuento" && !item.discountActive) return false;
    if (filters.discountFilter === "Sin descuento" && item.discountActive) return false;
    return true;
  });
}

function estimateRemaining(item, period = "week") {
  const estimatedSales = period === "month" ? item.estimatedNextMonthSales : item.estimatedNextWeekSales;
  return item.currentStock - estimatedSales;
}

function randomizeValue(base, variance) {
  const delta = Math.round((Math.random() - 0.35) * variance);
  return Math.max(0, base + delta);
}

function downloadCsv(rows, fileName) {
  const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll("\"", "\"\"")}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function getDemandPredictions(filters = {}) {
  await wait();
  const items = applyDemandFilters(demandState, filters).map((item) => ({
    ...item,
    inventoryRemainingEstimate: estimateRemaining(item, filters.period),
  }));
  return {
    items,
    meta: {
      categories: mockCategories,
      brands: mockBrands,
      seasons: Array.from(new Set(demandState.map((item) => item.season))),
      total: demandState.length,
    },
  };
}

export async function getDemandPredictionByProduct(id) {
  await wait();
  const item = demandState.find((entry) => entry.productId === id);
  if (!item) throw new Error("No se encontro el producto en las predicciones simuladas.");
  return {
    ...item,
    history: mockSalesHistory[id] || { weekly: [], monthly: [] },
  };
}

export async function refreshDemandPredictions() {
  await wait(520);
  demandState = demandState.map((item) => {
    const weekly = randomizeValue(item.estimatedNextWeekSales, 6);
    const monthly = randomizeValue(item.estimatedNextMonthSales, 18);
    const restock = Math.max(0, weekly + Math.round(monthly / 10) - item.currentStock);
    return {
      ...item,
      estimatedNextWeekSales: weekly,
      estimatedNextMonthSales: monthly,
      recommendedRestock: restock,
      lastUpdatedLabel: new Intl.DateTimeFormat("es-MX", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date()),
    };
  });
  return demandState;
}

export async function getProductSalesHistory(id) {
  await wait();
  return mockSalesHistory[id] || { weekly: [], monthly: [] };
}

export async function markProductForRestock(id) {
  await wait();
  demandState = demandState.map((item) =>
    item.productId === id
      ? {
          ...item,
          recommendedRestock: Math.max(item.recommendedRestock, item.estimatedNextWeekSales),
        }
      : item,
  );
  return demandState.find((item) => item.productId === id) || null;
}

export async function exportDemandReport(filters = {}) {
  await wait(260);
  const items = applyDemandFilters(demandState, filters);
  if (typeof window !== "undefined") {
    downloadCsv(
      [
        ["Producto", "Codigo", "Categoria", "Marca", "Existencia actual", "Venta estimada", "Reabastecimiento recomendado", "Nivel", "Tendencia"],
        ...items.map((item) => [
          item.product?.name,
          item.product?.code,
          item.product?.category,
          item.product?.brand,
          item.currentStock,
          filters.period === "month" ? item.estimatedNextMonthSales : item.estimatedNextWeekSales,
          item.recommendedRestock,
          item.demandLevel,
          item.trend,
        ]),
      ],
      `lapape_prediccion_demanda_${Date.now()}.csv`,
    );
  }
  return { ok: true, rows: items.length };
}
