import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { apiFetch } from "../../core/api";
import { useAuth } from "../../core/auth/useAuth";
import type { Community } from "../../core/components/CommunityCard";
import type { CommunityEvent } from "./types";

export function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [communityId, setCommunityId] = useState("");
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([apiFetch<CommunityEvent[]>("/events"), apiFetch<Community[]>("/communities")])
      .then(([eventList, communityList]) => {
        setEvents(eventList);
        setCommunities(communityList);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const created = await apiFetch<CommunityEvent>("/events", {
        method: "POST",
        body: { communityId, title: title.trim(), location, startsAt: new Date(startsAt).toISOString() },
      });
      setEvents((all) => [...all, created].sort((a, b) => a.startsAt.localeCompare(b.startsAt)));
      setTitle("");
      setStartsAt("");
      setLocation("");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <section>
      <h2>Events</h2>
      {loading && <p>Loading events...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && events.length === 0 && <p>No events yet.</p>}
      <div className="grid">
        {events.map((event) => (
          <article className="card" key={event._id}>
            <h3><Link to={`/events/${event._id}`}>{event.title}</Link></h3>
            <p>{new Date(event.startsAt).toLocaleString()}</p>
            <p>{event.location}</p>
          </article>
        ))}
      </div>

      {user ? (
        <>
          <h3>Add an event</h3>
          <form className="stack" onSubmit={onSubmit}>
            <label>Community
              <select required value={communityId} onChange={(e) => setCommunityId(e.target.value)}>
                <option value="">Choose one you belong to</option>
                {communities.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </label>
            <label>Title
              <input required value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label>Date and time
              <input type="datetime-local" required value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
            </label>
            <label>Location
              <input value={location} onChange={(e) => setLocation(e.target.value)} />
            </label>
            <button type="submit">Add event</button>
          </form>
        </>
      ) : (
        <p><Link to="/login" state={{ from: "/events" }}>Sign in to add an event</Link></p>
      )}
    </section>
  );
}
