import { Link } from 'react-router';

// TODO(PLT-03): make this friendlier (illustration, search, popular restaurants).
export default function NotFoundPage() {
  return (
    <main className="container">
      <h1>404: this table isn't set</h1>
      <Link to="/">Back to restaurants</Link>
    </main>
  );
}
