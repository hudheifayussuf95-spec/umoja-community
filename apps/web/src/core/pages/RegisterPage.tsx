import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { useAuth } from "../auth/useAuth";

export function RegisterPage() {
  const { user, register } = useAuth();
  const from: string = useLocation().state?.from ?? "/communities";
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) return <Navigate to={from} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register(displayName.trim(), email, password);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Register</h2>
      <form className="stack" onSubmit={onSubmit}>
        <label>Name
          <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </label>
        <label>Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>Password (at least 8 characters)
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" disabled={busy}>{busy ? "Creating account..." : "Register"}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p>Already registered? <Link to="/login" state={{ from }}>Sign in</Link></p>
    </section>
  );
}
