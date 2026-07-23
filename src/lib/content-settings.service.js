import { api, apiURL } from "@/lib/api";

export async function getPublicContentSettings() {
  return api("/content-settings/public", { method: "GET" });
}

export async function getAdminContentSettings() {
  return api("/content-settings", { method: "GET" });
}

export async function updateContentSetting(sectionKey, payload) {
  return api(`/content-settings/${sectionKey}`, { method: "PUT", body: payload });
}

export async function updateContentSettings(items) {
  return api("/content-settings", { method: "PUT", body: { items } });
}

function getAuthToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
}

export async function uploadContentSettingBanner(sectionKey, file) {
  const formData = new FormData();
  formData.set("banner", file);

  const token = getAuthToken();
  const response = await fetch(apiURL(`/content-settings/${sectionKey}/banner`), {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || data?.error || "No se pudo subir el banner.");
  }

  return data;
}

export async function deleteContentSettingBanner(sectionKey) {
  return api(`/content-settings/${sectionKey}/banner`, { method: "DELETE" });
}
