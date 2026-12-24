export interface User {
  _id: string;
  email: string;
  displayName: string;
  role: string;
  profile: { bio: string; location: string; skills: string[] };
}

export interface Session {
  user: User;
  accessToken: string;
}

// The access token stays in memory. The refresh token is an httpOnly cookie.
let accessToken: string | null = null;
export function setAccessToken(token: string | null) {
  accessToken = token;
}

export async function errorMessage(res: Response): Promise<string> {
  const body = await res.json().catch(() => null);
  const message = body?.message;
  if (Array.isArray(message)) return message.join(", ");
  return message ?? `Request failed (${res.status})`;
}

export function postJson(url: string, data?: unknown) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
  });
}

// The server replaces the refresh token on every use, so two refreshes at once
// would end the session. Callers share one request.
let pending: Promise<Session | null> | null = null;
export function refreshSession(): Promise<Session | null> {
  pending ??= postJson("/api/auth/refresh")
    .then(async (res) => {
      if (!res.ok) return null;
      const session: Session = await res.json();
      setAccessToken(session.accessToken);
      return session;
    })
    .catch(() => null)
    .finally(() => {
      pending = null;
    });
  return pending;
}

// fetch with the access token; renews it once if it has expired
export async function authFetch(url: string, init: RequestInit = {}) {
  const send = () => {
    const headers = new Headers(init.headers);
    if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
    return fetch(url, { ...init, headers });
  };
  const res = await send();
  if (res.status !== 401) return res;
  return (await refreshSession()) ? send() : res;
}
