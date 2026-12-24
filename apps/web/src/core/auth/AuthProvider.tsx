import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { apiFetch, ApiError } from "../api";
import { refreshSession, setAccessToken, type Session, type User } from "./api";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore the session when the app starts or the page is reloaded
  useEffect(() => {
    void refreshSession().then((session) => {
      if (session) setUser(session.user);
      setLoading(false);
    });
  }, []);

  const startSession = useCallback(async (url: string, data: unknown) => {
    const session = await apiFetch<Session>(url, { method: "POST", body: data });
    setAccessToken(session.accessToken);
    setUser(session.user);
  }, []);

  const login = useCallback(
    (email: string, password: string) => startSession("/auth/login", { email, password }),
    [startSession],
  );

  const register = useCallback(
    (displayName: string, email: string, password: string) =>
      startSession("/auth/register", { displayName, email, password }),
    [startSession],
  );

  const logout = useCallback(async () => {
    await apiFetch("/auth/logout", { method: "POST" });
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      setUser(await apiFetch<User>("/users/me"));
    } catch (err) {
      if (!(err instanceof ApiError) || err.status !== 401) throw err;
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
}
