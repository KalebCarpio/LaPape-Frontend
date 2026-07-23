import { api } from "@/lib/api";

function withQuery(path, params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, value);
  });
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

export async function getInternalSecurityCatalog() {
  return api("/admin/security/catalog", { method: "GET" });
}

export async function getInternalUsers(filters = {}) {
  return api(withQuery("/admin/security/internal-users", filters), { method: "GET" });
}

export async function createInternalUser(payload) {
  return api("/admin/security/internal-users", { method: "POST", body: payload });
}

export async function updateInternalUser(userId, payload) {
  return api(`/admin/security/internal-users/${userId}`, { method: "PUT", body: payload });
}

export async function toggleInternalUserStatus(userId) {
  return api(`/admin/security/internal-users/${userId}/toggle-status`, { method: "PATCH" });
}

export async function resetInternalUserAccess(userId) {
  return api(`/admin/security/internal-users/${userId}/reset-access`, { method: "POST", body: {} });
}

export async function deleteInternalUser(userId) {
  return api(`/admin/security/internal-users/${userId}`, { method: "DELETE" });
}

export async function getInternalRoles() {
  return api("/admin/security/internal-roles", { method: "GET" });
}

export async function updateInternalRole(roleId, payload) {
  return api(`/admin/security/internal-roles/${roleId}`, { method: "PUT", body: payload });
}

export async function toggleInternalRoleStatus(roleId) {
  return api(`/admin/security/internal-roles/${roleId}/toggle-status`, { method: "PATCH" });
}
