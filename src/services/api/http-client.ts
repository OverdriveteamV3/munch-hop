export type ApiError = {
  status: number;
  message: string;
  code?: string;
};

export type RequestConfig = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

const defaultBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

/**
 * Backend-ready fetch wrapper. Demo routes use local services until APIs exist.
 */
export async function apiRequest<T>(
  path: string,
  config: RequestConfig = {},
): Promise<T> {
  const { method = "GET", body, headers = {}, signal } = config;
  const url = path.startsWith("http") ? path : `${defaultBaseUrl}${path}`;

  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
    cache: "no-store",
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const errBody = (await response.json()) as { message?: string };
      if (errBody.message) message = errBody.message;
    } catch {
      /* empty */
    }
    const error: ApiError = { status: response.status, message };
    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}