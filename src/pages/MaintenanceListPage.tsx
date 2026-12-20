import { ArrowLeft, Gauge, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TechnicalIcon } from '../components/TechnicalIcon';
import { useApp } from '../context/AppContext';
import { LOCATIONS } from '../data/mockData';
import { formatNumber, getStockBadge, isAssetFamily } from '../utils/format';

export function MaintenanceListPage() {
  const { state } = useApp();
  const navigate = useNavigate();
  const [locationFilter, setLocationFilter] = useState('ALL');

  const assets = useMemo(() => {
    return state.inventory.filter((item) => {
      if (!isAssetFamily(item.family)) return false;
      if (locationFilter !== 'ALL' && item.location !== locationFilter) {
        return false;
      }
      return true;
    });
  }, [state.inventory, locationFilter]);

  return (
    <section aria-labelledby="maint-title">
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
          onClick={() =>
            navigate('/inventario/nuevo?familia=VEH&from=mantenimiento')
          }
        >
          + Alta en Inventario
        </button>
      </div>

      <div className="page-header">
        <h1 id="maint-title" className="section-title">
          Mantenimiento
        </h1>
      </div>

      <div className="tile mb-4">
        <div className="field">
          <label htmlFor="maint-filter-location" className="field-label">
            Patio / Bodega
          </label>
          <select
            id="maint-filter-location"
            className="select"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
          >
            <option value="ALL">Todas las ubicaciones</option>
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {assets.length === 0 ? (
        <div className="tile text-center py-9">
          <p className="m-0 text-[var(--on-surface-variant)]">
            No hay vehículos, equipos o herramientas en esta ubicación.
          </p>
        </div>
      ) : (
        <div className="item-list">
          {assets.map((asset) => {
            const badge = getStockBadge(asset);
            const logs = state.maintenanceLogs[asset.code] ?? [];
            return (
              <button
                key={asset.code}
                type="button"
                className="tile tile-interactive item-card"
                onClick={() =>
                  navigate(`/mantenimiento/${encodeURIComponent(asset.code)}`)
                }
              >
                <div className="item-thumb">
                  <TechnicalIcon familyId={asset.family} />
                </div>
                <div className="item-body">
                  <div className="item-top">
                    <span className="chip chip-primary mono-code">
                      {asset.code}
                    </span>
                    <span className={`chip ${badge.cls}`}>{badge.text}</span>
                  </div>
                  <h3 className="item-title">{asset.name}</h3>
                  <div className="item-meta">
                    <span>
                      <MapPin size={14} aria-hidden="true" /> {asset.location} ·{' '}
                      {asset.spot}
                    </span>
                    <span className="tabular">
                      <Gauge size={14} aria-hidden="true" />{' '}
                      {formatNumber(asset.meter)} {asset.meterUnit}
                    </span>
                    <span>
                      {logs.length}{' '}
                      {logs.length === 1 ? 'intervención' : 'intervenciones'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
