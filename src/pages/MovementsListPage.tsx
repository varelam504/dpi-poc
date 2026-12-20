import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { MovementType } from '../types';
import { formatCRC } from '../utils/format';

export function MovementsListPage() {
  const { state } = useApp();
  const navigate = useNavigate();

  const [typeFilter, setTypeFilter] = useState<'ALL' | MovementType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMovements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.movements.filter((mov) => {
      if (typeFilter !== 'ALL' && mov.type !== typeFilter) return false;
      if (q) {
        const linesText = mov.lines
          .map((l) => `${l.code} ${l.itemName}`)
          .join(' ');
        const haystack =
          `${mov.id} ${mov.reference} ${mov.counterparty} ${mov.createdBy} ${linesText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [state.movements, typeFilter, searchQuery]);

  return (
    <section aria-labelledby="mov-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/inventario')}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Inventario
        </button>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/inventario/movimientos/nuevo?tipo=ENTRADA')}
          >
            <Plus size={16} aria-hidden="true" /> Registrar Entrada
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/inventario/movimientos/nuevo?tipo=SALIDA')}
          >
            <ArrowUpRight size={16} aria-hidden="true" /> Registrar Salida
          </button>
        </div>
      </div>

      <div className="page-header">
        <h1 id="mov-title" className="section-title">
          Entradas y Salidas de Inventario
        </h1>
        <p className="lede">
          Registro maestro-detalle de compras que suman al stock y salidas que
          descuentan existencias.
        </p>
      </div>

      <div className="tile mb-4">
        <div className="filters-grid">
          <div className="field">
            <label htmlFor="mov-type-filter" className="field-label">
              Tipo de movimiento
            </label>
            <select
              id="mov-type-filter"
              className="select"
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as 'ALL' | MovementType)
              }
            >
              <option value="ALL">Todos (Entradas y Salidas)</option>
              <option value="ENTRADA">Entradas (+)</option>
              <option value="SALIDA">Salidas (−)</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="mov-search" className="field-label">
              Buscar movimiento
            </label>
            <input
              id="mov-search"
              className="input"
              type="search"
              placeholder="N° movimiento, factura, proveedor, proyecto o Artículo…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="results-bar">
        <span className="tabular">
          Mostrando {filteredMovements.length} de {state.movements.length}{' '}
          movimientos
        </span>
      </div>

      {filteredMovements.length === 0 ? (
        <div className="tile text-center py-9">
          <p className="mb-4 text-[var(--on-surface-variant)]">
            No hay movimientos registrados con los filtros actuales.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/inventario/movimientos/nuevo?tipo=ENTRADA')}
          >
            Registrar primera compra
          </button>
        </div>
      ) : (
        <div className="item-list">
          {filteredMovements.map((mov) => {
            const isEntrada = mov.type === 'ENTRADA';
            const totalUnits = mov.lines.reduce(
              (sum, l) => sum + l.quantity,
              0
            );
            return (
              <button
                key={mov.id}
                type="button"
                className="tile tile-interactive item-card"
                onClick={() =>
                  navigate(`/inventario/movimientos/${encodeURIComponent(mov.id)}`)
                }
              >
                <div className="item-thumb">
                  {isEntrada ? (
                    <ArrowDownLeft
                      size={22}
                      className="text-emerald-700"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowUpRight
                      size={22}
                      className="text-amber-700"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="item-body">
                  <div className="item-top">
                    <span className="chip chip-primary mono-code">{mov.id}</span>
                    <span
                      className={`chip ${isEntrada ? 'chip-positive' : 'chip-warning'}`}
                    >
                      {isEntrada ? 'Entrada · Compra' : 'Salida · Despacho'}
                    </span>
                    <span className="chip chip-neutral tabular">{mov.date}</span>
                  </div>
                  <h3 className="item-title">
                    {mov.reference || 'Sin documento'} — {mov.counterparty}
                  </h3>
                  <div className="item-meta">
                    <span className="tabular">
                      {mov.lines.length}{' '}
                      {mov.lines.length === 1 ? 'Artículo' : 'Artículos'} (
                      {totalUnits} uds)
                    </span>
                    <span>Por: {mov.createdBy}</span>
                    <span className="tabular">{formatCRC(mov.totalAmount)}</span>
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
