import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStatus } from './api/hooks';
import { Dashboard } from './components/Dashboard';
import { LoginPage } from './pages/LoginPage';

function AuthGate() {
  const { data, isPending } = useAuthStatus();

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-zinc-400">
        Loading...
      </div>
    );
  }

  return data?.authenticated ? <Dashboard /> : <Navigate to="/login" replace />;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthGate />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
}
