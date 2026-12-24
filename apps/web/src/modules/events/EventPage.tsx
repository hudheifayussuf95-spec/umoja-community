import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { apiFetch, ApiError } from "../../core/api";
import { useAuth } from "../../core/auth/useAuth";
import { NotFoundPage } from "../../core/pages/NotFoundPage";
import type { CommunityEvent } from "./types";

interface FetchState {
  loadedId: string | undefined;
  event: CommunityEvent | null;
  notFound: boolean;
  error: string | null;
}

export function EventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [state, setState] = useState<FetchState>({
    loadedId: undefined,
    event: null,
    notFound: false,
    error: null,
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    apiFetch<CommunityEvent>(`/events/${id}`)
      .then((data) => {
        if (!cancelled) {
          setState({ loadedId: id, event: data, notFound: false, error: null });
        }
      })
      .catch((e: Error) => {
        if (cancelled) return;
        const isNotFound = e instanceof ApiError && (e.status === 404 || e.status === 400);
        setState({
          loadedId: id,
          event: null,
          notFound: isNotFound,
          error: isNotFound ? null : e.message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function attend() {
    setBusy(true);
    try {
      const updated = await apiFetch<CommunityEvent>(`/events/${id}/attendees`, { method: "POST" });
      setState({ loadedId: id, event: updated, notFound: false, error: null });
    } catch (e) {
      setState((prev) => ({ ...prev, error: (e as Error).message }));
    } finally {
      setBusy(false);
    }
  }

  async function cancelAttendance() {
    setBusy(true);
    try {
      const updated = await apiFetch<CommunityEvent>(`/events/${id}/attendees`, { method: "DELETE" });
      setState({ loadedId: id, event: updated, notFound: false, error: null });
    } catch (e) {
      setState((prev) => ({ ...prev, error: (e as Error).message }));
    } finally {
      setBusy(false);
    }
  }

  async function deleteEvent() {
    setBusy(true);
    try {
      await apiFetch(`/events/${id}`, { method: "DELETE" });
      void navigate("/events");
    } catch (e) {
      setState((prev) => ({ ...prev, error: (e as Error).message }));
      setBusy(false);
    }
  }

  if (state.loadedId !== id) return <p>Loading event...</p>;
  if (state.notFound) return <NotFoundPage />;
  if (!state.event) return state.error ? <p className="error">{state.error}</p> : null;

  const going = user ? state.event.attendees.includes(user._id) : false;
  const isCreator = user ? state.event.createdBy === user._id : false;
  const isFull =
    state.event.maxAttendees != null &&
    state.event.attendees.length >= state.event.maxAttendees;

  return (
    <section>
      <Link to="/events">&larr; All events</Link>
      <h2>{state.event.title}</h2>
      <p>{new Date(state.event.startsAt).toLocaleString()}</p>
      {state.event.location && <p>{state.event.location}</p>}
      {state.event.description && <p>{state.event.description}</p>}
      <p>
        {state.event.maxAttendees != null
          ? `${state.event.attendees.length} / ${state.event.maxAttendees} attending`
          : `${state.event.attendees.length} attending`}
      </p>
      {state.error && <p className="error">{state.error}</p>}
      <div className="actions">
        {user ? (
          going ? (
            <button type="button" onClick={() => void cancelAttendance()} disabled={busy}>
              {busy ? "Updating..." : "Cancel RSVP"}
            </button>
          ) : (
            <button type="button" onClick={() => void attend()} disabled={busy || isFull}>
              {isFull ? "Event full" : busy ? "Saving..." : "Attend"}
            </button>
          )
        ) : (
          <Link to="/login" state={{ from: `/events/${id}` }}>Sign in to attend</Link>
        )}
        {isCreator && (
          <button type="button" className="danger" onClick={() => void deleteEvent()} disabled={busy}>
            Delete event
          </button>
        )}
      </div>
    </section>
  );
}
