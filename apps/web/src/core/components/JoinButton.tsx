import { useState } from "react";
import { Link, useLocation } from "react-router";
import { authFetch, errorMessage } from "../auth/api";
import { useAuth } from "../auth/useAuth";

export function JoinButton({ communityId }: { communityId: string }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const [joined, setJoined] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) return null;
  if (!user) return <p><Link to="/login" state={{ from: pathname }}>Sign in to join</Link></p>;

  async function join() {
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch(`/api/communities/${communityId}/members`, { method: "POST" });
      // 409 means you are already a member
      if (!res.ok && res.status !== 409) throw new Error(await errorMessage(res));
      setJoined(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={() => void join()} disabled={busy || joined}>
        {joined ? "Joined" : busy ? "Joining..." : "Join community"}
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
