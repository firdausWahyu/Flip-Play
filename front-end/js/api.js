import { API_URL as BASE_URL } from "./config.js";

// ===== Session (token + data user) =====
const KEY = "flipplay_session";

export const session = {
  get: () => JSON.parse(localStorage.getItem(KEY) ?? "null"),
  set: (data) => localStorage.setItem(KEY, JSON.stringify(data)),
  clear: () => localStorage.removeItem(KEY),
};

export class ApiError extends Error {
  constructor(status, message, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// ===== Wrapper fetch =====
export async function api(path, { method = "GET", body, auth = false } = {}) {
  const headers = { Accept: "application/json" };

  if (auth) {
    const token = session.get()?.token;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  // FormData dikirim apa adanya (browser mengatur Content-Type sendiri)
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(BASE_URL + path, { method, headers, body });
  } catch {
    throw new ApiError(0, "Tidak dapat terhubung ke server. Pastikan backend berjalan.");
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (response.ok) return data;

  // Token kedaluwarsa atau tidak valid: kembali ke login
  if (response.status === 401 && auth) {
    session.clear();
    location.href = "./login.html?reason=expired";
  }

  throw new ApiError(response.status, data?.message ?? "Terjadi kesalahan pada server.", data?.errors);
}
