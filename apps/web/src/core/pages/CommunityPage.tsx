import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Community } from "../components/CommunityCard";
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

    fetch(`/api/communities/${id}`)
      .then((res) => {
        if (res.status === 404 || res.status === 400) {
          if (!cancelled) setNotFound(true);
          return null;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data) setCommunity(data);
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
