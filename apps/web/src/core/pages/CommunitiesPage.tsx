import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { CommunityCard, type Community } from "../components/CommunityCard";
import { useDebounce } from "../hooks/useDebounce";

interface FetchState {
  loadedQuery: string | null;
  communities: Community[];
  error: string | null;
}

export function CommunitiesPage() {
  const [input, setInput] = useState("");
  const query = useDebounce(input.trim(), 300);
  const [state, setState] = useState<FetchState>({
    loadedQuery: null,
    communities: [],
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    const url = query
      ? `/communities?search=${encodeURIComponent(query)}`
      : "/communities";

    apiFetch<Community[]>(url, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({ loadedQuery: query, communities: data, error: null });
      })
      .catch((e: Error) => {
        if (controller.signal.aborted) return;
        setState({ loadedQuery: query, communities: [], error: e.message });
      });

    // A newer search cancels the older request
    return () => controller.abort();
  }, [query]);

  const loading = state.loadedQuery !== query;
  const error = loading ? null : state.error;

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
      {!loading && !error && state.communities.length === 0 && (
        <p>No communities found. Try another search.</p>
      )}

      <div className="grid">
        {state.communities.map((c) => (
          <CommunityCard key={c._id} community={c} />
        ))}
      </div>
    </section>
  );
}
