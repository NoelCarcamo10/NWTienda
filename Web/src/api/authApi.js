import { apiRequest } from "./client.js";

export function loginRequest(credentials) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: credentials,
  });
}

export function registerRequest(payload) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: payload,
  });
}

export function getProfileRequest() {
  return apiRequest("/api/users/me", {
    method: "GET",
    auth: true,
  });
}
