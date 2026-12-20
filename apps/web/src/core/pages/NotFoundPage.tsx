import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <section>
      <h2>Page not found</h2>
      <p>We could not find what you were looking for.</p>
      <Link to="/communities">Back to communities</Link>
    </section>
  );
}
