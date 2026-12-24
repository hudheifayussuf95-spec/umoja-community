import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { authFetch, errorMessage, postJson, refreshSession, setAccessToken, type Session, type User } from "./api";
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
    const res = await postJson(url, data);
    if (!res.ok) throw new Error(await errorMessage(res));
    const session: Session = await res.json();
    setAccessToken(session.accessToken);
    setUser(session.user);
  }, []);

  const login = useCallback(
    (email: string, password: string) => startSession("/api/auth/login", { email, password }),
    [startSession],
  );

  const register = useCallback(
    (displayName: string, email: string, password: string) =>
      startSession("/api/auth/register", { displayName, email, password }),
    [startSession],
  );

  const logout = useCallback(async () => {
    const res = await postJson("/api/auth/logout");
    if (!res.ok) return;
    setAccessToken(null);
    setUser(null);
  }, []);

  const refreshMe = useCallback(async () => {
    const res = await authFetch("/api/users/me");
    if (res.status === 401) {
      setAccessToken(null);
      setUser(null);
      return;
    }
    if (!res.ok) throw new Error(await errorMessage(res));
    setUser(await res.json());
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
}
