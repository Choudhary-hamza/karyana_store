const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export class ApiError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
  }
}

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, { credentials: "include", ...init });

  if (res.status === 204) return null as T;

  const text = await res.text();
  if (!text) return null as T;

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    if (!res.ok) throw new ApiError(res.status, res.statusText || "Request failed");
    return null as T;
  }

  if (!res.ok) {
    const err = body as { statusCode?: number; message?: string };
    throw new ApiError(err.statusCode ?? res.status, err.message ?? "Request failed");
  }

  return body as T;
}

function jsonInit(method: string, body?: unknown, init: RequestInit = {}): RequestInit {
  const baseHeaders: Record<string, string> = body !== undefined
    ? { "Content-Type": "application/json" }
    : {};
  return {
    ...init,
    method,
    headers: { ...baseHeaders, ...(init.headers as Record<string, string>) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };
}

export const api = {
  get:   <T>(path: string, init?: RequestInit) =>
    request<T>(`${BASE_URL}${path}`, jsonInit("GET", undefined, init)),
  post:  <T>(path: string, body?: unknown, init?: RequestInit) =>
    request<T>(`${BASE_URL}${path}`, jsonInit("POST", body, init)),
  put:   <T>(path: string, body?: unknown, init?: RequestInit) =>
    request<T>(`${BASE_URL}${path}`, jsonInit("PUT", body, init)),
  patch: <T>(path: string, body?: unknown, init?: RequestInit) =>
    request<T>(`${BASE_URL}${path}`, jsonInit("PATCH", body, init)),
  del:   <T>(path: string, init?: RequestInit) =>
    request<T>(`${BASE_URL}${path}`, jsonInit("DELETE", undefined, init)),
};

export function serverApi(cookieHeader: string | null) {
  const cookieHeaders: Record<string, string> = cookieHeader ? { cookie: cookieHeader } : {};

  function mergeInit(method: string, body?: unknown, init?: RequestInit): RequestInit {
    return jsonInit(method, body, {
      ...init,
      headers: { ...cookieHeaders, ...(init?.headers as Record<string, string>) },
    });
  }

  return {
    get:   <T>(path: string, init?: RequestInit) =>
      request<T>(`${BASE_URL}${path}`, mergeInit("GET", undefined, init)),
    post:  <T>(path: string, body?: unknown, init?: RequestInit) =>
      request<T>(`${BASE_URL}${path}`, mergeInit("POST", body, init)),
    put:   <T>(path: string, body?: unknown, init?: RequestInit) =>
      request<T>(`${BASE_URL}${path}`, mergeInit("PUT", body, init)),
    patch: <T>(path: string, body?: unknown, init?: RequestInit) =>
      request<T>(`${BASE_URL}${path}`, mergeInit("PATCH", body, init)),
    del:   <T>(path: string, init?: RequestInit) =>
      request<T>(`${BASE_URL}${path}`, mergeInit("DELETE", undefined, init)),
  };
}
