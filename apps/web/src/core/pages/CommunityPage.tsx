import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiFetch, ApiError } from "../api";
import type { Community } from "../components/CommunityCard";
import { JoinButton } from "../components/JoinButton";
import { NotFoundPage } from "./NotFoundPage";

interface FetchState {
  loadedId: string | undefined;
  community: Community | null;
  notFound: boolean;
  error: string | null;
}

export function CommunityPage() {
  const { id } = useParams();
  const [state, setState] = useState<FetchState>({
    loadedId: undefined,
    community: null,
    notFound: false,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    apiFetch<Community>(`/communities/${id}`)
      .then((data) => {
        if (!cancelled) {
          setState({ loadedId: id, community: data, notFound: false, error: null });
        }
      })
      .catch((e: Error) => {
        if (cancelled) return;
        const isNotFound = e instanceof ApiError && (e.status === 404 || e.status === 400);
        setState({
          loadedId: id,
          community: null,
          notFound: isNotFound,
          error: isNotFound ? null : e.message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state.loadedId !== id) return <p>Loading community...</p>;
  if (state.notFound) return <NotFoundPage />;
  if (state.error) return <p className="error">{state.error}</p>;
  if (!state.community) return null;

  return (
    <section>
      <Link to="/communities">&larr; All communities</Link>
      <h2>{state.community.name}</h2>
      <span className="tag">{state.community.type}</span>
      <p>{state.community.description || "No description yet."}</p>
      <JoinButton key={state.community._id} communityId={state.community._id} />
    </section>
  );
}
