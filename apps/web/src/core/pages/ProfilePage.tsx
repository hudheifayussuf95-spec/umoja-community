import { useState } from "react";
import type { FormEvent } from "react";
import { authFetch, errorMessage } from "../auth/api";
import { useAuth } from "../auth/useAuth";

export function ProfilePage() {
  const { user, refreshMe } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [bio, setBio] = useState(user?.profile.bio ?? "");
  const [location, setLocation] = useState(user?.profile.location ?? "");
  const [skills, setSkills] = useState(user?.profile.skills.join(", ") ?? "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    setError(null);
    try {
      const res = await authFetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim(),
          bio,
          location,
          skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      if (!res.ok) throw new Error(await errorMessage(res));
      await refreshMe();
      setMessage("Profile saved.");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Your profile</h2>
      <p>{user?.email}</p>
      <form className="stack" onSubmit={onSubmit}>
        <label>Name
          <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </label>
        <label>Bio
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>
        <label>Location
          <input value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <label>Skills (separate with commas)
          <input value={skills} onChange={(e) => setSkills(e.target.value)} />
        </label>
        <button type="submit" disabled={busy}>{busy ? "Saving..." : "Save profile"}</button>
      </form>
      {message && <p>{message}</p>}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
