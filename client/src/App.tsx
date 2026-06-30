import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './lib/auth.tsx';
import NavBar from './components/NavBar.tsx';
import Login from './pages/Login.tsx';
import Register from './pages/Register.tsx';
import Discover from './pages/Discover.tsx';
import Matches from './pages/Matches.tsx';
import Chat from './pages/Chat.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import type { ReactNode } from 'react';

function Protected({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) return <div className="center muted">در حال بارگذاری…</div>;
  if (!profile) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  const { profile } = useAuth();
  const location = useLocation();
  const hideNavPrefixes = ['/login', '/register', '/chat'];
  const showNav =
    profile && !hideNavPrefixes.some((p) => location.pathname.startsWith(p));

  return (
    <div className="app">
      <Routes>
        <Route path="/login" element={profile ? <Navigate to="/" replace /> : <Login />} />
        <Route
          path="/register"
          element={profile ? <Navigate to="/" replace /> : <Register />}
        />
        <Route
          path="/"
          element={
            <Protected>
              <Discover />
            </Protected>
          }
        />
        <Route
          path="/matches"
          element={
            <Protected>
              <Matches />
            </Protected>
          }
        />
        <Route
          path="/chat/:matchId"
          element={
            <Protected>
              <Chat />
            </Protected>
          }
        />
        <Route
          path="/profile"
          element={
            <Protected>
              <ProfilePage />
            </Protected>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showNav && <NavBar />}
    </div>
  );
}
