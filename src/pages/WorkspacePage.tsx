import { BarChart3, ChevronRight, PackageSearch, Users, Wrench } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { isAssetFamily } from '../utils/format';

export function WorkspacePage() {
  const { state } = useApp();
  const navigate = useNavigate();

  const inventoryCount = state.inventory.length;
  const assetsCount = state.inventory.filter((i) => isAssetFamily(i.family)).length;
  const activeUsersCount = state.users.filter((u) => u.active).length;

  return (
    <section aria-labelledby="workspace-title">
      <div className="page-header centered">
        <h1 id="workspace-title" className="page-title">
          Menú principal
        </h1>
      </div>

      <div className="workspace-grid">
        <button
          type="button"
          className="tile tile-interactive menu-tile"
          onClick={() => navigate('/inventario')}
        >
          <div>
            <div className="menu-tile-icon" aria-hidden="true">
              <PackageSearch size={24} />
            </div>
            <h2 className="menu-tile-title">Inventario</h2>
            <p className="menu-tile-sub">Materiales, equipos y activos</p>
          </div>
          <div className="menu-tile-footer">
            <span className="chip chip-primary tabular">
              {inventoryCount} registros
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </div>
        </button>

        <button
          type="button"
          className="tile tile-interactive menu-tile"
          onClick={() => navigate('/mantenimiento')}
        >
          <div>
            <div className="menu-tile-icon" aria-hidden="true">
              <Wrench size={24} />
            </div>
            <h2 className="menu-tile-title">Mantenimiento</h2>
            <p className="menu-tile-sub">Vehículos, equipo y herramienta</p>
          </div>
          <div className="menu-tile-footer">
            <span className="chip chip-primary tabular">
              {assetsCount} activos
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </div>
        </button>

        <button
          type="button"
          className="tile tile-interactive menu-tile"
          onClick={() => navigate('/usuarios')}
        >
          <div>
            <div className="menu-tile-icon" aria-hidden="true">
              <Users size={24} />
            </div>
            <h2 className="menu-tile-title">Control de Usuarios</h2>
            <p className="menu-tile-sub">Altas, edición y bajas</p>
          </div>
          <div className="menu-tile-footer">
            <span className="chip chip-primary tabular">
              {activeUsersCount} activos
            </span>
            <ChevronRight size={20} aria-hidden="true" />
          </div>
        </button>

        <div className="tile menu-tile muted" aria-disabled="true">
          <div>
            <div className="menu-tile-icon" aria-hidden="true">
              <BarChart3 size={24} />
            </div>
            <h2 className="menu-tile-title">Reportes</h2>
          </div>
          <div className="menu-tile-footer">
            <span className="chip chip-neutral">Próximamente</span>
          </div>
        </div>
      </div>
    </section>
  );
}
