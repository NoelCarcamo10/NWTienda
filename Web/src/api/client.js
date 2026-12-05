const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const TOKEN_STORAGE_KEY = "tiendaweb_access_token";

export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    auth = false,
  } = options;

  const requestHeaders = {
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...headers,
  };

  if (auth) {
    const token = getStoredToken();
    if (!token) {
      throw new ApiError(
        "Debes iniciar sesión para continuar",
        401,
        "AUTH_TOKEN_REQUIRED"
      );
    }
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(
      "No se pudo conectar con el servidor de la API",
      0,
      "NETWORK_ERROR"
    );
  }

  if (response.status === 204) {
    return null;
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      setStoredToken(null);
    }

    const errorInfo = payload?.error ?? {};
    const detailText = Array.isArray(errorInfo.details)
      ? errorInfo.details
          .map((d) => (d.path ? `${d.path}: ${d.message}` : d.message))
          .join(" | ")
      : "";

    const message = detailText
      ? `${errorInfo.message || "Error de validación"} (${detailText})`
      : errorInfo.message || `Error HTTP ${response.status}`;

    throw new ApiError(
      message,
      response.status,
      errorInfo.code || "API_ERROR",
      errorInfo.details
    );
  }

  return payload?.data ?? payload;
}

export { API_BASE_URL };
