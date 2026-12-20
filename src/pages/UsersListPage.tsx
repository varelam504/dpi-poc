import { ArrowLeft, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getInitials } from '../utils/format';

export function UsersListPage() {
  const { state, currentUser, toggleUserActive } = useApp();
  const navigate = useNavigate();
  const [armedUserId, setArmedUserId] = useState<string | null>(null);

  const handleToggle = (userId: string, isActive: boolean) => {
    if (isActive && armedUserId !== userId) {
      setArmedUserId(userId);
      return;
    }
    setArmedUserId(null);
    toggleUserActive(userId);
  };

  return (
    <section aria-labelledby="users-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/')}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Menú
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/usuarios/nuevo')}
        >
          <UserPlus size={16} aria-hidden="true" /> Nuevo usuario
        </button>
      </div>

      <div className="page-header">
        <h1 id="users-title" className="section-title">
          Control de Usuarios
        </h1>
      </div>

      <div className="item-list">
        {state.users.map((u) => {
          const isSelf = u.id === currentUser?.id;
          const isArmed = armedUserId === u.id;
          return (
            <div key={u.id} className="tile user-card">
              <div className="user-card-info">
                <span
                  className="user-avatar"
                  style={{
                    width: 44,
                    height: 44,
                    fontSize: '0.9rem',
                    background: u.active
                      ? 'var(--primary)'
                      : 'var(--on-surface-variant)',
                  }}
                >
                  {getInitials(u.name)}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="item-title">{u.name}</h3>
                    <span
                      className={`chip ${
                        u.active ? 'chip-positive' : 'chip-error'
                      }`}
                    >
                      {u.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                  <div className="item-meta mt-1">
                    <span className="mono-code">Cédula: {u.cedula}</span>
                    <span>Rol: {u.role}</span>
                  </div>
                </div>
              </div>

              <div className="user-card-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/usuarios/${u.id}/editar`)}
                >
                  Editar
                </button>
                {!isSelf && (
                  <button
                    type="button"
                    className={`btn ${
                      u.active ? 'btn-danger-soft' : 'btn-secondary'
                    } btn-sm`}
                    onClick={() => handleToggle(u.id, u.active)}
                  >
                    {u.active
                      ? isArmed
                        ? 'Confirmar baja'
                        : 'Dar de baja'
                      : 'Reactivar'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
