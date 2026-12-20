import { Link } from "react-router";

export interface Community {
  _id: string;
  name: string;
  type: string;
  description: string;
}

export function CommunityCard({ community }: { community: Community }) {
  return (
    <article className="card">
      <h3><Link to={`/communities/${community._id}`}>{community.name}</Link></h3>
      <span className="tag">{community.type}</span>
      <p>{community.description || "No description yet."}</p>
    </article>
  );
}
