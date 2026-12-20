import { NavLink, Outlet } from "react-router";
import { enabledModules } from "../modules";

export function AppShell() {
  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand">Community Platform</NavLink>
        <nav>
          <NavLink to="/communities">Communities</NavLink>
          {enabledModules.map((m) => (
            <NavLink key={m.id} to={m.path}>{m.label}</NavLink>
          ))}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
