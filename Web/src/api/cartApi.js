import { apiRequest } from "./client.js";

export function getCartRequest() {
  return apiRequest("/api/cart", {
    method: "GET",
    auth: true,
  });
}

export function addToCartRequest(productId, quantity = 1) {
  return apiRequest("/api/cart/items", {
    method: "POST",
    body: { productId, quantity },
    auth: true,
  });
}

export function updateCartItemRequest(itemId, quantity) {
  return apiRequest(`/api/cart/items/${itemId}`, {
    method: "PATCH",
    body: { quantity },
    auth: true,
  });
}

export function removeCartItemRequest(itemId) {
  return apiRequest(`/api/cart/items/${itemId}`, {
    method: "DELETE",
    auth: true,
  });
}

export function clearCartRequest() {
  return apiRequest("/api/cart", {
    method: "DELETE",
    auth: true,
  });
}
