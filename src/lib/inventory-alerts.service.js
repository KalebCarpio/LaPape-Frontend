import { mockBrands, mockCategories } from "@/lib/business-intelligence/mockCatalog";
import { mockInventoryAlerts } from "@/lib/business-intelligence/mockInventoryAlerts";

const MOCK_DELAY_MS = 360;

let alertState = mockInventoryAlerts.map((item) => ({ ...item }));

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

function applyAlertFilters(items, filters = {}) {
  return items.filter((item) => {
    const search = normalizeText(filters.search);
    const productName = normalizeText(item.product?.name);
    const productCode = normalizeText(item.product?.code);

    if (search && !productName.includes(search) && !productCode.includes(search)) return false;
    if (filters.category && item.product?.category !== filters.category) return false;
    if (filters.riskLevel && item.riskLevel !== filters.riskLevel) return false;
    if (filters.alertStatus && item.alertStatus !== filters.alertStatus) return false;
    if (filters.season && item.season !== filters.season) return false;
    if (filters.promotionFilter === "En promocion" && !item.discountActive) return false;
    if (filters.promotionFilter === "Sin promocion" && item.discountActive) return false;
    if (filters.maxDays && Number(item.daysUntilDepletion) > Number(filters.maxDays)) return false;
    return true;
  });
}

export async function getInventoryAlerts(filters = {}) {
  await wait();
  const items = applyAlertFilters(alertState, filters);
  return {
    items,
    meta: {
      categories: mockCategories,
      brands: mockBrands,
      seasons: Array.from(new Set(alertState.map((item) => item.season))),
      total: alertState.length,
    },
  };
}

export async function getInventoryAlertById(id) {
  await wait();
  const alert = alertState.find((item) => item.id === id);
  if (!alert) throw new Error("No se encontro la alerta simulada.");
  return alert;
}

export async function updateAlertStatus(id, status) {
  await wait();
  alertState = alertState.map((item) => (item.id === id ? { ...item, alertStatus: status } : item));
  return alertState.find((item) => item.id === id) || null;
}

export async function updateAlertPriority(id, priority) {
  await wait();
  alertState = alertState.map((item) => (item.id === id ? { ...item, priority } : item));
  return alertState.find((item) => item.id === id) || null;
}

export async function postponeInventoryAlert(id) {
  await wait();
  alertState = alertState.map((item) =>
    item.id === id
      ? {
          ...item,
          alertStatus: "Pospuesta",
          daysUntilDepletion: Number(item.daysUntilDepletion) + 2,
        }
      : item,
  );
  return alertState.find((item) => item.id === id) || null;
}

export async function createMockRestockRequest(id) {
  await wait(480);
  alertState = alertState.map((item) =>
    item.id === id
      ? {
          ...item,
          alertStatus: "Solicitud creada",
        }
      : item,
  );
  return alertState.find((item) => item.id === id) || null;
}

export async function markAllAlertsAsReviewed() {
  await wait(520);
  alertState = alertState.map((item) => ({
    ...item,
    alertStatus: item.alertStatus === "Solicitud creada" ? item.alertStatus : "Revisada",
  }));
  return alertState;
}
