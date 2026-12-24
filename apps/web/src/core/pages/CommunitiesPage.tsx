import { useEffect, useState } from "react";
import { useDebounce } from "../hooks/useDebounce";
import { CommunityCard, type Community } from "../components/CommunityCard";

export function CommunitiesPage() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [input, setInput] = useState("");
  const query = useDebounce(input.trim(), 300);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const url = query
      ? `/api/communities?search=${encodeURIComponent(query)}`
      : "/api/communities";

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json();
      })
      .then((data: Community[]) => {
        if (controller.signal.aborted) return;
        setCommunities(data);
        setLoading(false);
      })
      .catch((e: Error) => {
        if (controller.signal.aborted) return;
        setError(e.message);
        setLoading(false);
      });

    // A newer search cancels the older request
    return () => controller.abort();
  }, [query]);

  return (
    <section>
      <h2>Communities</h2>
      <form onSubmit={(e) => e.preventDefault()}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search by name"
          aria-label="Search communities"
        />
      </form>

      {loading && <p>Loading communities...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && communities.length === 0 && (
        <p>No communities found. Try another search.</p>
      )}

      <div className="grid">
        {communities.map((c) => (
          <CommunityCard key={c._id} community={c} />
        ))}
      </div>
    </section>
  );
}
