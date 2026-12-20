import { ArrowLeft, Pencil, ShieldCheck } from 'lucide-react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { TechnicalIcon } from '../components/TechnicalIcon';
import { useApp } from '../context/AppContext';
import {
  formatCRC,
  formatNumber,
  getFamilyObj,
  getStockBadge,
  isAssetFamily,
} from '../utils/format';

export function InventoryDetailPage() {
  const { code } = useParams<{ code: string }>();
  const { state } = useApp();
  const navigate = useNavigate();

  const decodedCode = code ? decodeURIComponent(code) : '';
  const item = state.inventory.find((i) => i.code === decodedCode);

  if (!item) {
    return <Navigate to="/inventario" replace />;
  }

  const fam = getFamilyObj(item.family);
  const badge = getStockBadge(item);
  const isAsset = isAssetFamily(item.family);

  return (
    <section aria-labelledby="detail-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/inventario')}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Inventario
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            navigate(`/inventario/${encodeURIComponent(item.code)}/editar`)
          }
        >
          <Pencil size={16} aria-hidden="true" /> Editar ficha
        </button>
      </div>

      <div className="tile">
        <div className="ficha-hero">
          <div className="ficha-visual">
            <TechnicalIcon familyId={item.family} />
          </div>
          <div>
            <div className="flex flex-wrap gap-2 mb-2">
              <span className="chip chip-primary mono-code">{item.code}</span>
              <span className={`chip ${badge.cls}`}>{badge.text}</span>
              <span className="chip chip-positive">
                <ShieldCheck size={14} aria-hidden="true" /> Código único
              </span>
            </div>
            <h1 id="detail-title" className="section-title">
              {item.name}
            </h1>
            <p className="lede mt-1">{fam.name}</p>
          </div>
        </div>

        <div className="spec-grid">
          <div className="spec-cell">
            <span className="spec-label">Marca</span>
            <span className="spec-value">{item.brand}</span>
          </div>
          <div className="spec-cell">
            <span className="spec-label">Especificación / Serie / Placa</span>
            <span className="spec-value">{item.spec}</span>
          </div>
          <div className="spec-cell">
            <span className="spec-label">Ubicación física exacta</span>
            <span className="spec-value">
              {item.location} · {item.spot}
            </span>
          </div>
          <div className="spec-cell">
            <span className="spec-label">Precio estimado última factura</span>
            <span className="spec-value tabular">
              {formatCRC(item.price)}{' '}
              <span className="text-[0.8125rem] font-medium text-[var(--on-surface-variant)]">
                / {item.unit}
              </span>
            </span>
            <span className="field-hint">
              {item.invoice || 'Sin referencia registrada'}
            </span>
          </div>
        </div>

        <div className="stock-adjuster">
          <div>
            <span className="spec-label block">Cantidad actual en stock</span>
            <strong className="tabular text-2xl font-bold block mt-0.5">
              {formatNumber(item.stock)} {item.unit}
            </strong>
          </div>
          <div className="text-right">
            <span className="spec-label block">Mínimo de alerta</span>
            <span className="tabular text-sm font-semibold text-[var(--on-surface-variant)]">
              {formatNumber(item.minStock)} {item.unit}
            </span>
          </div>
        </div>

        {isAsset && (
          <div className="mt-4 pt-4 border-t border-[var(--outline-variant)] flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="spec-label block">
                Activo vinculado en Mantenimiento
              </span>
              <strong className="tabular">
                {formatNumber(item.meter)} {item.meterUnit}
              </strong>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                navigate(`/mantenimiento/${encodeURIComponent(item.code)}`)
              }
            >
              Ver en Mantenimiento
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
