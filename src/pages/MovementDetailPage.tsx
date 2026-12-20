import { ArrowDownLeft, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { formatCRC, formatNumber } from '../utils/format';

export function MovementDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { state } = useApp();
  const navigate = useNavigate();

  const decodedId = id ? decodeURIComponent(id) : '';
  const movement = state.movements.find((m) => m.id === decodedId);

  if (!movement) {
    return <Navigate to="/inventario/movimientos" replace />;
  }

  const isEntrada = movement.type === 'ENTRADA';
  const totalUnits = movement.lines.reduce((sum, l) => sum + l.quantity, 0);

  return (
    <section aria-labelledby="mov-detail-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/inventario/movimientos')}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Movimientos
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            navigate(`/inventario/movimientos/nuevo?tipo=${movement.type}`)
          }
        >
          + Nuevo movimiento similar
        </button>
      </div>

      {/* Maestro */}
      <div className="tile mb-4">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="chip chip-primary mono-code">{movement.id}</span>
          <span
            className={`chip ${isEntrada ? 'chip-positive' : 'chip-warning'}`}
          >
            {isEntrada ? (
              <>
                <ArrowDownLeft size={14} aria-hidden="true" /> Entrada · Compra
              </>
            ) : (
              <>
                <ArrowUpRight size={14} aria-hidden="true" /> Salida · Despacho
              </>
            )}
          </span>
          <span className="chip chip-neutral tabular">{movement.date}</span>
        </div>

        <h1 id="mov-detail-title" className="section-title">
          {movement.reference || 'Movimiento sin documento'}
        </h1>
        <p className="lede mt-1">{movement.counterparty}</p>

        <div className="spec-grid mt-4">
          <div className="spec-cell">
            <span className="spec-label">
              {isEntrada ? 'Proveedor' : 'Destino / Responsable'}
            </span>
            <span className="spec-value">{movement.counterparty}</span>
          </div>
          <div className="spec-cell">
            <span className="spec-label">Registrado por</span>
            <span className="spec-value">{movement.createdBy}</span>
          </div>
          <div className="spec-cell">
            <span className="spec-label">Unidades totales</span>
            <span className="spec-value tabular">
              {isEntrada ? '+' : '−'}
              {formatNumber(totalUnits)} ({movement.lines.length}{' '}
              {movement.lines.length === 1 ? 'línea' : 'líneas'})
            </span>
          </div>
          <div className="spec-cell">
            <span className="spec-label">Monto total</span>
            <span className="spec-value tabular">
              {formatCRC(movement.totalAmount)}
            </span>
          </div>
        </div>

        {movement.notes && (
          <div className="mt-4 pt-3 border-t border-[var(--outline-variant)]">
            <span className="spec-label block mb-1">Observaciones</span>
            <p className="text-sm text-[var(--on-surface-variant)]">
              {movement.notes}
            </p>
          </div>
        )}
      </div>

      {/* Detalle */}
      <div className="tile">
        <h2 className="text-base font-bold mb-3">
          Detalle de Artículos ({movement.lines.length})
        </h2>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="mov-lines-caption"
          className="overflow-x-auto"
        >
          <table className="w-full border-collapse text-left text-sm">
            <caption id="mov-lines-caption" className="sr-only">
              Detalle de líneas del movimiento {movement.id}
            </caption>
            <thead>
              <tr className="border-b border-[var(--outline-variant)] text-[var(--on-surface-variant)]">
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Código
                </th>
                <th scope="col" className="py-2 px-3 font-semibold">
                  Artículo
                </th>
                <th scope="col" className="py-2 px-3 font-semibold text-right">
                  Cantidad
                </th>
                <th scope="col" className="py-2 px-3 font-semibold text-right">
                  Costo unit.
                </th>
                <th scope="col" className="py-2 pl-3 font-semibold text-right">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {movement.lines.map((line, i) => (
                <tr
                  key={`${line.code}-${i}`}
                  className="border-b border-[var(--outline-variant)] last:border-b-0"
                >
                  <th scope="row" className="py-2.5 pr-3 font-medium">
                    <Link
                      to={`/inventario/${encodeURIComponent(line.code)}`}
                      className="chip chip-primary mono-code no-underline"
                    >
                      {line.code}
                    </Link>
                  </th>
                  <td className="py-2.5 px-3">{line.itemName}</td>
                  <td className="py-2.5 px-3 text-right tabular font-semibold">
                    {isEntrada ? '+' : '−'}
                    {formatNumber(line.quantity)} {line.unit}
                  </td>
                  <td className="py-2.5 px-3 text-right tabular">
                    {formatCRC(line.unitCost)}
                  </td>
                  <td className="py-2.5 pl-3 text-right tabular font-semibold">
                    {formatCRC(line.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
