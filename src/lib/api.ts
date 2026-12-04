const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setToken(token: string) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

export type Role = "admin" | "doctor" | "front_desk";

export function getRole(): Role | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("role") as Role | null;
}

export function setRole(role: Role) {
  localStorage.setItem("role", role);
}

export function clearRole() {
  localStorage.removeItem("role");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  // Read as text first: some responses (204, or a crashed route) have an
  // empty body, and res.json() throws a raw SyntaxError on those.
  const text = await res.text();
  let data: unknown = undefined;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = undefined;
    }
  }

  if (!res.ok) {
    const message =
      (data && typeof data === "object" && "message" in (data as Record<string, unknown>)
        ? String((data as Record<string, unknown>).message)
        : undefined) ?? res.statusText ?? "Request failed";
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;

  // A 200/201 with no body never happens on a healthy route in this API —
  // it only shows up when the backend restarts mid-request (--watch).
  // Treat it as a failure instead of resolving to `undefined`, which would
  // silently corrupt whatever state the caller is setting.
  if (text === "") {
    throw new Error("El servidor no respondió (probablemente se estaba reiniciando). Intentá de nuevo.");
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: "POST", body: data ? JSON.stringify(data) : undefined }),
  put: <T>(path: string, data?: unknown) =>
    request<T>(path, { method: "PUT", body: data ? JSON.stringify(data) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
};
