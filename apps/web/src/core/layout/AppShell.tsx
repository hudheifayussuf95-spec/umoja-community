import { NavLink, Outlet } from "react-router";
import { useAuth } from "../auth/useAuth";
import { NotificationBell } from "../components/NotificationBell";
import { enabledModules } from "../modules";

export function AppShell() {
  const { user, loading, logout } = useAuth();

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink to="/" className="brand">Umoja Community</NavLink>
        <nav aria-label="Main navigation">
          <NavLink to="/communities">Communities</NavLink>
          {enabledModules.map((m) => (
            <NavLink key={m.id} to={m.path}>{m.label}</NavLink>
          ))}
        </nav>
        <div className="account">
          {!loading && user && (
            <>
              <NotificationBell key={user._id} />
              <NavLink to="/profile">{user.displayName}</NavLink>
              <button type="button" onClick={() => void logout()}>Sign out</button>
            </>
          )}
          {!loading && !user && (
            <>
              <NavLink to="/login">Sign in</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
