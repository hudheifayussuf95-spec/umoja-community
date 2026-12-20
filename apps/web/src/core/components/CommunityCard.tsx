import { Link } from 'react-router-dom';
import type { Community } from '../types';

export default function CommunityCard({ community }: { community: Community }) {
  return (
    <article className="card">
      <span className="badge">{community.type}</span>
      <h3>
        <Link to={`/communities/${community._id}`}>{community.name}</Link>
      </h3>
      <p>{community.description || 'No description yet.'}</p>
    </article>
  );
}
