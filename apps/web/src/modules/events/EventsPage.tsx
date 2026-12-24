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
  const [filterCommunityId, setFilterCommunityId] = useState("");
  const [communityId, setCommunityId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [location, setLocation] = useState("");
  const [maxAttendees, setMaxAttendees] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([apiFetch<CommunityEvent[]>("/events"), apiFetch<Community[]>("/communities")])
      .then(([eventList, communityList]) => {
        if (cancelled) return;
        setEvents(eventList);
        setCommunities(communityList);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const parsedMax = maxAttendees.trim() ? Number(maxAttendees) : undefined;
      const created = await apiFetch<CommunityEvent>("/events", {
        method: "POST",
        body: {
          communityId,
          title: title.trim(),
          description: description.trim(),
          location: location.trim(),
          startsAt: new Date(startsAt).toISOString(),
          ...(parsedMax !== undefined ? { maxAttendees: parsedMax } : {}),
        },
      });
      setEvents((all) => [...all, created].sort((a, b) => a.startsAt.localeCompare(b.startsAt)));
      setTitle("");
      setDescription("");
      setStartsAt("");
      setLocation("");
      setMaxAttendees("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const visibleEvents = filterCommunityId
    ? events.filter((e) => e.community === filterCommunityId)
    : events;

  return (
    <section>
      <h2>Events</h2>
      {communities.length > 0 && (
        <form onSubmit={(e) => e.preventDefault()}>
          <select
            aria-label="Filter events by community"
            value={filterCommunityId}
            onChange={(e) => setFilterCommunityId(e.target.value)}
          >
            <option value="">All communities</option>
            {communities.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </form>
      )}

      {loading && <p>Loading events...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && visibleEvents.length === 0 && <p>No events yet.</p>}
      <div className="grid">
        {visibleEvents.map((event) => (
          <article className="card" key={event._id}>
            <h3><Link to={`/events/${event._id}`}>{event.title}</Link></h3>
            <p>{new Date(event.startsAt).toLocaleString()}</p>
            {event.location && <p>{event.location}</p>}
            <span className="tag">
              {event.maxAttendees != null
                ? `${event.attendees.length} / ${event.maxAttendees} attending`
                : `${event.attendees.length} attending`}
            </span>
          </article>
        ))}
      </div>

      {user ? (
        <>
          <h3>Add an event</h3>
          <form className="stack" onSubmit={(e) => void onSubmit(e)}>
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
            <label>Description
              <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <label>Date and time
              <input type="datetime-local" required value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
            </label>
            <label>Location
              <input value={location} onChange={(e) => setLocation(e.target.value)} />
            </label>
            <label>Max attendees (optional)
              <input
                type="number"
                min={1}
                placeholder="Unlimited"
                value={maxAttendees}
                onChange={(e) => setMaxAttendees(e.target.value)}
              />
            </label>
            <button type="submit" disabled={busy}>{busy ? "Adding..." : "Add event"}</button>
          </form>
        </>
      ) : (
        <p><Link to="/login" state={{ from: "/events" }}>Sign in to add an event</Link></p>
      )}
    </section>
  );
}
