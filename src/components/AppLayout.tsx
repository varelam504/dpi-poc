import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/format';

export function AppLayout() {
  const { currentUser, logout, resetDemoData } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setConfirmReset(false);
  }, [location.pathname]);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    resetDemoData();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="flex flex-col gap-0.5 no-underline">
          <span className="brand-eyebrow">
            Desarrollo de Proyectos Industriales S.A.
          </span>
          <span className="brand-name">DPI · Inventario y Activos</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <div className="user-pill">
            <span className="user-avatar">{getInitials(currentUser.name)}</span>
            <span>
              {currentUser.name} · {currentUser.role}
            </span>
          </div>
          <button type="button" className="link-more" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="view-enter" key={location.pathname}>
        <Outlet />
      </main>

      <footer className="app-footer">
        <span>DPI S.A. · PoC de Inventario y Mantenimiento</span>
        <button type="button" className="link-more" onClick={handleReset}>
          {confirmReset
            ? 'Confirmar restablecimiento'
            : 'Restablecer datos iniciales'}
        </button>
      </footer>
    </div>
  );
}
