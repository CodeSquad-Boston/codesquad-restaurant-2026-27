import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../../api/client.js';

// ===================================================================
// THE WALKING SKELETON. It proves data flows end to end (mock or API -> React)
// and nothing more. It's ugly on purpose: your stories make it match mock-up D1.
//   FOH-01 RestaurantCard · FOH-02 grid + hero · FOH-05 search/filter
//   FOH-11 map view · FOH-12 distance sort · PLT-04 swap this useEffect for useApi()
// ===================================================================
export default function HomePage() {
  const [restaurants, setRestaurants] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/api/restaurants').then(setRestaurants).catch(setError);
  }, []);

  if (error) return <main className="container">Couldn't load restaurants: {error.message}</main>;

  return (
    <main className="container">
      <h1>Restaurants near you</h1>
      <ul>
        {restaurants.map((r) => (
          <li key={r.slug}>
            <Link to={`/restaurants/${r.slug}`}>{r.name}</Link> · {r.cuisine} · {r.neighborhood}
          </li>
        ))}
      </ul>
    </main>
  );
}
