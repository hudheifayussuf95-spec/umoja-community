import { authFetch, errorMessage } from "./auth/api";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface Options {
  method?: string;
  body?: unknown;
  signal?: AbortSignal;
}

// One place for every API call: adds /api, sends JSON and the access token,
// and turns failed responses into ApiError.
export async function apiFetch<T>(path: string, { method, body, signal }: Options = {}): Promise<T> {
  const init: RequestInit = { method, signal };
  if (body !== undefined) {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(body);
  }

  // Sign-in routes must not try to refresh the session when they fail
  const send = path.startsWith("/auth/") ? fetch : authFetch;
  const res = await send(`/api${path}`, init);
  if (!res.ok) throw new ApiError(res.status, await errorMessage(res));
  return res.json();
}
