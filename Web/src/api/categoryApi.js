import { apiRequest } from "./client.js";

export function listCategoriesApiRequest(params = {}) {
  const qs = params.includeInactive ? "?includeInactive=true" : "";
  return apiRequest(`/api/categories${qs}`);
}

export function createCategoryRequest(payload) {
  return apiRequest("/api/categories", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export function updateCategoryRequest(id, payload) {
  return apiRequest(`/api/categories/${id}`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });
}

export function deleteCategoryRequest(id) {
  return apiRequest(`/api/categories/${id}`, {
    method: "DELETE",
    auth: true,
  });
}
