import { ArrowLeft } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { TechnicalIcon } from '../components/TechnicalIcon';
import { useApp } from '../context/AppContext';
import {
  formatCRC,
  formatNumber,
  getStockBadge,
  isAssetFamily,
} from '../utils/format';

export function MaintenanceDetailPage() {
  const { code } = useParams<{ code: string }>();
  const { state } = useApp();
  const navigate = useNavigate();

  const decodedCode = code ? decodeURIComponent(code) : '';
  const asset = state.inventory.find(
    (i) => i.code === decodedCode && isAssetFamily(i.family)
  );

  if (!asset) {
    return <Navigate to="/mantenimiento" replace />;
  }

  const badge = getStockBadge(asset);
  const logs = state.maintenanceLogs[asset.code] ?? [];

  return (
    <section aria-labelledby="maint-detail-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/mantenimiento')}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Mantenimiento
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() =>
            navigate(`/inventario/${encodeURIComponent(asset.code)}`)
          }
        >
          Ficha en Inventario
        </button>
      </div>

      <div className="tile mb-4">
        <div className="ficha-hero">
          <div className="ficha-visual">
            <TechnicalIcon familyId={asset.family} />
          </div>
          <div>
            <div className="flex flex-wrap gap-2 mb-2">
              <span className="chip chip-primary mono-code">{asset.code}</span>
              <span className={`chip ${badge.cls}`}>{badge.text}</span>
            </div>
            <h1 id="maint-detail-title" className="section-title">
              {asset.name}
            </h1>
            <p className="lede mt-1">
              {asset.brand} · {asset.spec}
            </p>
          </div>
        </div>

        <div className="spec-grid">
          <div className="spec-cell">
            <span className="spec-label">
              {asset.meterUnit === 'km'
                ? 'Kilometraje actual'
                : 'Horómetro actual'}
            </span>
            <span className="spec-value tabular">
              {formatNumber(asset.meter)} {asset.meterUnit}
            </span>
          </div>
          <div className="spec-cell">
            <span className="spec-label">Ubicación en patio / bodega</span>
            <span className="spec-value">
              {asset.location} · {asset.spot}
            </span>
          </div>
        </div>

        <div className="mt-6">
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() =>
              navigate(
                `/mantenimiento/${encodeURIComponent(asset.code)}/registrar`
              )
            }
          >
            + Registrar mantenimiento
          </button>
        </div>
      </div>

      <div className="tile">
        <h2 className="section-title text-[var(--subhead-size)]">
          Historial de reparaciones
        </h2>
        <div className="history-list">
          {logs.length === 0 ? (
            <p className="text-[var(--on-surface-variant)] mt-2 mb-0">
              Sin intervenciones registradas aún.
            </p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="history-card">
                <div className="history-top">
                  <span
                    className={`chip ${
                      log.type === 'Correctivo'
                        ? 'chip-warning'
                        : 'chip-primary'
                    }`}
                  >
                    {log.type}
                  </span>
                  <span className="field-hint tabular">
                    {log.date} · {formatNumber(log.meter)} {asset.meterUnit}
                  </span>
                </div>
                <p className="mt-1 mb-0 font-medium">{log.desc}</p>
                <div className="flex flex-wrap justify-between gap-2 text-[0.8125rem] text-[var(--on-surface-variant)] mt-1">
                  <span>Ejecutor: {log.tech}</span>
                  <span className="tabular font-semibold text-[var(--on-surface)]">
                    {formatCRC(log.cost)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
