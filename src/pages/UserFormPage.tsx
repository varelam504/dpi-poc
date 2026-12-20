import { ArrowLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { USER_ROLES } from '../data/mockData';
import type { UserRole } from '../types';

export function UserFormPage() {
  const { id } = useParams<{ id: string }>();
  const { state, upsertUser } = useApp();
  const navigate = useNavigate();

  const existingUser = id ? state.users.find((u) => u.id === id) : null;

  if (id && !existingUser) {
    return <Navigate to="/usuarios" replace />;
  }

  const [name, setName] = useState(existingUser?.name ?? '');
  const [cedula, setCedula] = useState(existingUser?.cedula ?? '');
  const [role, setRole] = useState<UserRole>(
    existingUser?.role ?? 'Operativo de Bodega'
  );
  const [pass, setPass] = useState(existingUser?.pass ?? '');
  const [active, setActive] = useState<boolean>(existingUser?.active ?? true);

  const cleanCedula = cedula.trim();
  const duplicateUser = state.users.find(
    (u) => u.cedula === cleanCedula && u.id !== id
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (duplicateUser || !cleanCedula) return;

    upsertUser({
      id: existingUser?.id ?? null,
      name: name.trim(),
      cedula: cleanCedula,
      role,
      pass,
      active,
    });

    navigate('/usuarios');
  };

  return (
    <section aria-labelledby="user-form-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/usuarios')}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Cancelar
        </button>
      </div>

      <div className="page-header">
        <h1 id="user-form-title" className="section-title">
          {existingUser ? 'Editar usuario' : 'Nuevo usuario'}
        </h1>
      </div>

      <form className="tile form-grid" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="f-user-name" className="field-label">
            Nombre completo
          </label>
          <input
            id="f-user-name"
            className="input"
            type="text"
            placeholder="Ej. Keylin Matarrita"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="f-user-cedula" className="field-label">
              Número de cédula
            </label>
            <input
              id="f-user-cedula"
              className={`input mono-code ${duplicateUser ? 'is-error' : ''}`}
              type="text"
              placeholder="Ej. 1-1142-0589"
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="f-user-role" className="field-label">
              Rol
            </label>
            <select
              id="f-user-role"
              className="select"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              required
            >
              {USER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {duplicateUser && (
          <div className="alert alert-error" role="alert">
            Ya existe un usuario registrado con la cédula {cleanCedula} (
            {duplicateUser.name}).
          </div>
        )}

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="f-user-pass" className="field-label">
              Contraseña de acceso
            </label>
            <input
              id="f-user-pass"
              className="input"
              type="text"
              placeholder="Contraseña inicial"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="f-user-active" className="field-label">
              Estado
            </label>
            <select
              id="f-user-active"
              className="select"
              value={String(active)}
              onChange={(e) => setActive(e.target.value === 'true')}
              required
            >
              <option value="true">Activo</option>
              <option value="false">Inactivo (Baja)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-2">
          <button
            type="submit"
            className="btn btn-primary flex-1"
            disabled={Boolean(duplicateUser)}
          >
            Guardar usuario
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/usuarios')}
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}
