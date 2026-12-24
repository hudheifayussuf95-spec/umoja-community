import { Navigate, Route, Routes } from "react-router";
import { AppShell } from "./core/layout/AppShell";
import { CommunitiesPage } from "./core/pages/CommunitiesPage";
import { CommunityPage } from "./core/pages/CommunityPage";
import { NotFoundPage } from "./core/pages/NotFoundPage";
import { LoginPage } from "./core/pages/LoginPage";
import { RegisterPage } from "./core/pages/RegisterPage";
import { ProfilePage } from "./core/pages/ProfilePage";
import { RequireAuth } from "./core/auth/RequireAuth";
import { enabledModules } from "./core/modules";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/communities" replace />} />
        <Route path="communities" element={<CommunitiesPage />} />
        <Route path="communities/:id" element={<CommunityPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<RequireAuth />}>
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        {enabledModules.map((m) => (
          <Route key={m.id} path={`${m.path.replace(/^\//, "")}/*`} element={m.element} />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
