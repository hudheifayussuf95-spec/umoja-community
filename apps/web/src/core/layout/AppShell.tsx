import { NavLink, Outlet } from 'react-router-dom';
import { enabledModules } from '../modules';

export default function AppShell() {
  return (
    <div className="shell">
      <header className="header">
        <h1 className="brand">Umoja Community</h1>
        <nav className="nav">
          <NavLink to="/communities">Communities</NavLink>
          {enabledModules.map((m) => (
            <NavLink key={m.id} to={m.path}>
              {m.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
