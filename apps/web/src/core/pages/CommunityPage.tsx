import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Community } from '../types';
import NotFoundPage from './NotFoundPage';

export default function CommunityPage() {
  const { id } = useParams<{ id: string }>();
  const [community, setCommunity] = useState<Community | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setError('');
    fetch(`/api/communities/${id}`)
      .then((res) => {
        if (res.status === 404 || res.status === 400) {
          setNotFound(true);
          return null;
        }
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then((data) => data && setCommunity(data))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (notFound) return <NotFoundPage />;
  if (error) return <p className="error">{error}</p>;
  if (!community) return null;

  return (
    <section>
      <Link to="/communities">&larr; All communities</Link>
      <h2>{community.name}</h2>
      <span className="badge">{community.type}</span>
      <p>{community.description || 'No description yet.'}</p>
      <small>Created {new Date(community.createdAt).toLocaleDateString()}</small>
    </section>
  );
}
