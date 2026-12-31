import { Outlet, Link, useLocation } from 'react-router';
import { usingMocks } from '../../api/client.js';

// TODO(PLT-03): turn this into the real Navbar from the mock-ups (logo, section switcher,
//   cart count slot, active link with NavLink, responsive to 375px). It's bare on purpose.
export default function Layout() {
  const { pathname } = useLocation();
  const theme = pathname.startsWith('/kitchen') ? 'kitchen' : 'default';
  return (
    <div data-theme={theme} style={{ minHeight: '100vh', background: 'var(--color-bg)', color: 'var(--color-ink)' }}>
      <header style={{ display: 'flex', gap: 16, padding: '12px 16px', borderBottom: '1px solid var(--color-line)' }}>
        <strong>🍽️ CodeSquad Restaurant</strong>
        <Link to="/">Diner</Link>
        <Link to="/kitchen">Kitchen</Link>
        <Link to="/rewards">Rewards</Link>
        {usingMocks && <small style={{ marginLeft: 'auto', color: 'var(--color-ink-faint)' }}>mock data</small>}
      </header>
      <Outlet />
    </div>
  );
}
