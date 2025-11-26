const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";

type HttpMethod = "GET" | "POST";

export type ApiError = Error & { status?: number; code?: string };

function buildUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_BASE.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

async function request<T>(path: string, method: HttpMethod, body?: unknown, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(buildUrl(path), {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    const e: ApiError = new Error("Cannot reach server");
    e.code = "NETWORK_ERROR";
    throw e;
  }

  const contentType = res.headers.get("content-type");
  const isJson = contentType?.includes("application/json");
  const data = isJson ? await res.json().catch(() => undefined) : undefined;

  if (!res.ok) {
    const err: ApiError = new Error(data?.message || res.statusText || "Request failed");
    err.status = res.status;
    err.code = data?.code;
    throw err;
  }

  return data as T;
}

export function get<T>(path: string, token?: string) {
  return request<T>(path, "GET", undefined, token);
}

export function post<T>(path: string, body?: unknown, token?: string) {
  return request<T>(path, "POST", body, token);
}

export { API_BASE };
