import { api, apiURL } from "@/lib/api";
import { isUuid } from "@/lib/uuid";

const CSV_HEADERS = [
  "nombre",
  "palabras_clave",
  "descripcion",
  "categoria",
  "marca",
  "sucursal",
  "precio",
  "precio_mayoreo",
  "cantidad_minima_mayoreo",
  "stock",
  "imagen_url",
];

const EXPORT_FIELDS = [
  { key: "nombre", label: "Nombre" },
  { key: "palabras_clave", label: "Palabras de búsqueda" },
  { key: "descripcion", label: "Descripción" },
  { key: "categoria", label: "Categoría" },
  { key: "marca", label: "Marca" },
  { key: "sucursal", label: "Sucursal" },
  { key: "precio", label: "Precio" },
  { key: "precio_mayoreo", label: "Precio mayoreo" },
  { key: "cantidad_minima_mayoreo", label: "Cantidad mínima mayoreo" },
  { key: "stock", label: "Stock" },
  { key: "imagen_url", label: "Imagen URL" },
];

function withQuery(path, params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, value);
  });
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

function getAuthToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
}

function downloadBlob(blob, fileName) {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function getProducts(params = {}) {
  return api(withQuery("/products", params), { method: "GET" });
}

export async function getProduct(productId) {
  if (!isUuid(productId)) {
    const error = new Error("Producto no encontrado.");
    error.status = 404;
    throw error;
  }
  return api(`/products/${productId}`, { method: "GET" });
}

function appendIfPresent(formData, key, value) {
  if (value === undefined || value === null) return;
  if (typeof value === "string" && value.trim() === "") return;
  formData.append(key, String(value));
}

function appendNullableField(formData, key, value) {
  if (value === undefined) return;
  if (value === null) {
    formData.append(key, "");
    return;
  }
  formData.append(key, String(value));
}

function buildProductFormData(payload) {
  const formData = new FormData();

  appendIfPresent(formData, "name", payload.name);
  appendIfPresent(formData, "sku", payload.sku);
  appendIfPresent(formData, "searchTerms", payload.searchTerms);
  appendIfPresent(formData, "description", payload.description);
  appendIfPresent(formData, "category", payload.category);
  appendIfPresent(formData, "brand", payload.brand);
  appendIfPresent(formData, "branchId", payload.branchId);
  appendIfPresent(formData, "price", payload.price);
  appendNullableField(formData, "wholesalePrice", payload.wholesalePrice);
  appendNullableField(formData, "wholesaleMinQuantity", payload.wholesaleMinQuantity);
  appendIfPresent(formData, "stock", payload.stock);
  appendIfPresent(formData, "isActive", payload.isActive ? "true" : "false");
  appendIfPresent(formData, "removeImage", payload.removeImage ? "true" : "false");

  if (payload.imageFile instanceof File) {
    formData.append("imagen", payload.imageFile);
  }

  return formData;
}

export async function createProduct(payload) {
  return api("/products", { method: "POST", body: buildProductFormData(payload) });
}

export async function updateProduct(productId, payload) {
  return api(`/products/${productId}`, { method: "PUT", body: buildProductFormData(payload) });
}

export async function deleteProduct(productId) {
  return api(`/products/${productId}`, { method: "DELETE" });
}

export async function toggleProductStatus(productId) {
  return api(`/products/${productId}/toggle-status`, { method: "PATCH" });
}

export function getProductFilterOptions(products) {
  const categories = Array.from(new Set(products.map((product) => product.category).filter(Boolean))).sort();
  const brands = Array.from(new Set(products.map((product) => product.brand).filter(Boolean))).sort();

  return { categories, brands };
}

export function getOfficialProductsCsvHeaders() {
  return [...CSV_HEADERS];
}

export function getExportableProductFields() {
  return [...EXPORT_FIELDS];
}

export async function downloadOfficialProductsCsvTemplate() {
  const token = getAuthToken();
  const response = await fetch(apiURL("/products/template"), {
    method: "GET",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    throw new Error("No se pudo descargar la plantilla oficial.");
  }

  const blob = await response.blob();
  downloadBlob(blob, "lapape_plantilla_productos.csv");
}

export async function importProductsFromCsvFile(file) {
  const content = await file.text();
  const res = await api("/products/import", {
    method: "POST",
    body: { content },
  });
  return res.summary;
}

export async function exportProductsToCsv(_products, selectedFieldKeys, branchId = "") {
  const token = getAuthToken();
  const columns = selectedFieldKeys.join(",");
  const response = await fetch(apiURL(withQuery("/products/export", { columns, branchId })), {
    method: "GET",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    let message = "No se pudo exportar el CSV.";
    try {
      const data = await response.json();
      message = data?.message || data?.error || message;
    } catch {}
    throw new Error(message);
  }

  const blob = await response.blob();
  downloadBlob(blob, "lapape_productos_exportados.csv");
}
