import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import CommunityCard from '../components/CommunityCard';
import type { Community } from '../types';

export default function CommunitiesPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') ?? '';
  const [text, setText] = useState(search);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    const url = search
      ? `/api/communities?search=${encodeURIComponent(search)}`
      : '/api/communities';
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then(setCommunities)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = text.trim();
    setParams(q ? { search: q } : {});
  }

  return (
    <section>
      <h2>Communities</h2>
      <form className="search" onSubmit={onSubmit}>
        <input
          type="search"
          placeholder="Search communities by name"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && communities.length === 0 && <p>No communities found.</p>}

      <div className="grid">
        {communities.map((c) => (
          <CommunityCard key={c._id} community={c} />
        ))}
      </div>
    </section>
  );
}
