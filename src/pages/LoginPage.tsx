import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const { currentUser, login } = useApp();
  const navigate = useNavigate();

  // Prellenado por defecto con el usuario Administrador (Manuel Quesada)
  const [cedula, setCedula] = useState('1-0984-0412');
  const [password, setPassword] = useState('dpi2026admin');
  const [error, setError] = useState<string | null>(null);

  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = login(cedula, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError(null);
    navigate('/', { replace: true });
  };

  return (
    <div className="app-shell login-mode view-enter">
      <section aria-labelledby="login-title">
        <div className="page-header centered">
          <div className="login-mark" aria-hidden="true">
            DPI
          </div>
          <h1 id="login-title" className="page-title">
            Control de Inventario
          </h1>
          <p className="lede">
            Desarrollo de Proyectos Industriales S.A. · Costa Rica
          </p>
        </div>

        <form className="tile login-card form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login-cedula" className="field-label">
              Número de cédula
            </label>
            <input
              id="login-cedula"
              className="input mono-code"
              type="text"
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="login-password" className="field-label">
              Contraseña
            </label>
            <input
              id="login-password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block">
            Ingresar
          </button>
        </form>
      </section>
    </div>
  );
}
