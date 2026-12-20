import { ArrowLeft, ArrowLeftRight, MapPin, ScanBarcode } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TechnicalIcon } from '../components/TechnicalIcon';
import { useApp } from '../context/AppContext';
import { FAMILIES, LOCATIONS } from '../data/mockData';
import { formatCRC, getFamilyObj, getStockBadge } from '../utils/format';

export function InventoryListPage() {
  const { state } = useApp();
  const navigate = useNavigate();

  const [locationFilter, setLocationFilter] = useState('ALL');
  const [familyFilter, setFamilyFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.inventory.filter((item) => {
      if (locationFilter !== 'ALL' && item.location !== locationFilter) {
        return false;
      }
      if (familyFilter !== 'ALL' && item.family !== familyFilter) {
        return false;
      }
      if (q) {
        const haystack = `${item.code} ${item.name} ${item.brand} ${item.spec} ${item.spot}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [state.inventory, locationFilter, familyFilter, searchQuery]);

  const hasFilters =
    locationFilter !== 'ALL' ||
    familyFilter !== 'ALL' ||
    searchQuery.trim().length > 0;

  const clearFilters = () => {
    setLocationFilter('ALL');
    setFamilyFilter('ALL');
    setSearchQuery('');
  };

  return (
    <section aria-labelledby="inv-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/')}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Menú
        </button>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/inventario/movimientos')}
          >
            <ArrowLeftRight size={16} aria-hidden="true" /> Entradas y Salidas (
            {state.movements.length})
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              const params = new URLSearchParams();
              if (familyFilter !== 'ALL') params.set('familia', familyFilter);
              if (locationFilter !== 'ALL') params.set('bodega', locationFilter);
              const qs = params.toString();
              navigate(qs ? `/inventario/nuevo?${qs}` : '/inventario/nuevo');
            }}
          >
            + Nuevo Artículo
          </button>
        </div>
      </div>

      <div className="page-header">
        <h1 id="inv-title" className="section-title">
          Inventario
        </h1>
      </div>

      <div className="tile scanner-cta-tile">
        <button
          type="button"
          className="btn btn-primary btn-scanner"
          onClick={() => navigate('/inventario/escaner')}
        >
          <ScanBarcode size={22} aria-hidden="true" /> Escanear código con cámara
        </button>

        <div className="filters-grid">
          <div className="field">
            <label htmlFor="filter-location" className="field-label">
              Bodega
            </label>
            <select
              id="filter-location"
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

          <div className="field">
            <label htmlFor="filter-family" className="field-label">
              Familia
            </label>
            <select
              id="filter-family"
              className="select"
              value={familyFilter}
              onChange={(e) => setFamilyFilter(e.target.value)}
            >
              <option value="ALL">Todas las familias</option>
              {FAMILIES.map((fam) => (
                <option key={fam.id} value={fam.id}>
                  {fam.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field field-full">
            <label htmlFor="filter-search" className="field-label">
              Buscar en la selección
            </label>
            <input
              id="filter-search"
              className="input"
              type="search"
              placeholder="Código DPI, nombre, marca, placa o serie…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="results-bar">
        <span className="tabular">
          Mostrando {filteredItems.length} de {state.inventory.length} registros
        </span>
        {hasFilters && (
          <button type="button" className="link-more" onClick={clearFilters}>
            Limpiar filtros
          </button>
        )}
      </div>

      {filteredItems.length === 0 ? (
        <div className="tile text-center py-9">
          <p className="mb-4 text-[var(--on-surface-variant)]">
            No se encontraron materiales o activos con los filtros actuales.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={clearFilters}
          >
            Mostrar todo el inventario
          </button>
        </div>
      ) : (
        <div className="item-list">
          {filteredItems.map((item) => {
            const badge = getStockBadge(item);
            const fam = getFamilyObj(item.family);
            return (
              <button
                key={item.code}
                type="button"
                className="tile tile-interactive item-card"
                onClick={() => navigate(`/inventario/${encodeURIComponent(item.code)}`)}
              >
                <div className="item-thumb">
                  <TechnicalIcon familyId={item.family} />
                </div>
                <div className="item-body">
                  <div className="item-top">
                    <span className="chip chip-primary mono-code">
                      {item.code}
                    </span>
                    <span className={`chip ${badge.cls}`}>{badge.text}</span>
                  </div>
                  <h3 className="item-title">{item.name}</h3>
                  <div className="item-meta">
                    <span>
                      <MapPin size={14} aria-hidden="true" /> {item.location} ·{' '}
                      {item.spot}
                    </span>
                    <span>{fam.name}</span>
                    <span className="tabular">{formatCRC(item.price)}</span>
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
