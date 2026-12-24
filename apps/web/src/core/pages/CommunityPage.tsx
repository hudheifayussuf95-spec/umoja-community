import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Community } from "../components/CommunityCard";
import { apiFetch, ApiError } from "../api";
import { NotFoundPage } from "./NotFoundPage";
import { JoinButton } from "../components/JoinButton";

export function CommunityPage() {
  const { id } = useParams();
  const [community, setCommunity] = useState<Community | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setError(null);

    apiFetch<Community>(`/communities/${id}`)
      .then((data) => {
        if (!cancelled) setCommunity(data);
      })
      .catch((e: Error) => {
        if (cancelled) return;
        if (e instanceof ApiError && (e.status === 404 || e.status === 400)) setNotFound(true);
        else setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p>Loading community...</p>;
  if (notFound) return <NotFoundPage />;
  if (error) return <p className="error">{error}</p>;
  if (!community) return null;

  return (
    <section>
      <Link to="/communities">&larr; All communities</Link>
      <h2>{community.name}</h2>
      <span className="tag">{community.type}</span>
      <p>{community.description || "No description yet."}</p>
      <JoinButton key={community._id} communityId={community._id} />
    </section>
  );
}
