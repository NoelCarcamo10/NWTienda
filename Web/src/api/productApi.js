import { apiRequest } from "./client.js";

export function listCategoriesRequest() {
  return apiRequest("/api/products/categories");
}

export function listProductsRequest(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.search?.trim()) searchParams.set("search", params.search.trim());
  if (params.categoryId) searchParams.set("categoryId", String(params.categoryId));
  if (params.includeInactive) searchParams.set("includeInactive", "true");

  const qs = searchParams.toString();
  return apiRequest(`/api/products${qs ? `?${qs}` : ""}`);
}

export function getProductByIdRequest(id) {
  return apiRequest(`/api/products/${id}`);
}

export function createProductRequest(payload) {
  return apiRequest("/api/products", {
    method: "POST",
    body: payload,
    auth: true,
  });
}

export function updateProductRequest(id, payload) {
  return apiRequest(`/api/products/${id}`, {
    method: "PATCH",
    body: payload,
    auth: true,
  });
}

export function deleteProductRequest(id) {
  return apiRequest(`/api/products/${id}`, {
    method: "DELETE",
    auth: true,
  });
}
