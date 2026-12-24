import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiFetch } from "../../core/api";
import { useAuth } from "../../core/auth/useAuth";
import type { CommunityEvent } from "./types";

export function EventPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState<CommunityEvent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<CommunityEvent>(`/events/${id}`)
      .then(setEvent)
      .catch((e: Error) => setError(e.message));
  }, [id]);

  function attend() {
    apiFetch<CommunityEvent>(`/events/${id}/attendees`, { method: "POST" })
      .then(setEvent)
      .catch((e: Error) => setError(e.message));
  }

  if (error) return <p className="error">{error}</p>;
  if (!event) return <p>Loading event...</p>;
  const going = user ? event.attendees.includes(user._id) : false;

  return (
    <section>
      <Link to="/events">&larr; All events</Link>
      <h2>{event.title}</h2>
      <p>{new Date(event.startsAt).toLocaleString()}</p>
      <p>{event.location}</p>
      <p>{event.attendees.length} attending</p>
      {user ? (
        <button type="button" onClick={attend} disabled={going}>{going ? "You're going" : "Attend"}</button>
      ) : (
        <Link to="/login" state={{ from: `/events/${id}` }}>Sign in to attend</Link>
      )}
    </section>
  );
}
