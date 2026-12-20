import { ArrowLeft, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FAMILIES, LOCATIONS } from '../data/mockData';
import type {
  AssetStatus,
  FamilyId,
  InventoryItem,
  InventoryUnit,
  MeterUnit,
} from '../types';
import { generateNextCode, isAssetFamily } from '../utils/format';

export function InventoryFormPage() {
  const { code: editCodeParam } = useParams<{ code: string }>();
  const [searchParams] = useSearchParams();
  const { state, upsertInventoryItem } = useApp();
  const navigate = useNavigate();

  const editingCode = editCodeParam ? decodeURIComponent(editCodeParam) : null;
  const existingItem = editingCode
    ? state.inventory.find((i) => i.code === editingCode)
    : null;

  if (editingCode && !existingItem) {
    return <Navigate to="/inventario" replace />;
  }

  const initialFamilyParam = searchParams.get('familia') as FamilyId | null;
  const validInitialFamily: FamilyId =
    initialFamilyParam && FAMILIES.some((f) => f.id === initialFamilyParam)
      ? initialFamilyParam
      : 'CBT';

  const initialLocationParam = searchParams.get('bodega');
  const validInitialLocation =
    initialLocationParam && LOCATIONS.includes(initialLocationParam)
      ? initialLocationParam
      : LOCATIONS[0];

  const initialFamily: FamilyId = existingItem?.family ?? validInitialFamily;

  const [family, setFamily] = useState<FamilyId>(initialFamily);
  const [code, setCode] = useState<string>(
    existingItem?.code ?? generateNextCode(state.inventory, initialFamily)
  );
  const [name, setName] = useState<string>(existingItem?.name ?? '');
  const [brand, setBrand] = useState<string>(existingItem?.brand ?? '');
  const [spec, setSpec] = useState<string>(existingItem?.spec ?? '');
  const [location, setLocation] = useState<string>(
    existingItem?.location ?? validInitialLocation
  );
  const [spot, setSpot] = useState<string>(existingItem?.spot ?? '');
  const [stock, setStock] = useState<number>(existingItem?.stock ?? 1);
  const [unit, setUnit] = useState<InventoryUnit>(existingItem?.unit ?? 'und');
  const [minStock, setMinStock] = useState<number>(existingItem?.minStock ?? 1);
  const [price, setPrice] = useState<string>(
    existingItem ? String(existingItem.price) : ''
  );
  const [invoice, setInvoice] = useState<string>(existingItem?.invoice ?? '');
  const [meter, setMeter] = useState<number>(existingItem?.meter ?? 0);
  const [meterUnit, setMeterUnit] = useState<MeterUnit>(
    existingItem?.meterUnit ?? (initialFamily === 'VEH' ? 'km' : 'hrs')
  );
  const [status, setStatus] = useState<AssetStatus>(
    existingItem?.status ?? 'Disponible'
  );
  const [showOptionalDetails, setShowOptionalDetails] = useState<boolean>(
    Boolean(existingItem?.invoice)
  );

  const normalizedCode = code.trim().toUpperCase();
  const duplicateConflict = state.inventory.find(
    (i) => i.code.toUpperCase() === normalizedCode && i.code !== editingCode
  );
  const isCodeEmpty = normalizedCode.length === 0;
  const isCodeValid = !isCodeEmpty && !duplicateConflict;

  const handleFamilyChange = (nextFamily: FamilyId) => {
    setFamily(nextFamily);
    if (!editingCode) {
      setCode(generateNextCode(state.inventory, nextFamily));
      setMeterUnit(nextFamily === 'VEH' ? 'km' : 'hrs');
    }
  };

  const handleCancel = () => {
    const from = searchParams.get('from');
    if (editingCode) {
      navigate(`/inventario/${encodeURIComponent(editingCode)}`);
    } else if (from === 'mantenimiento') {
      navigate('/mantenimiento');
    } else {
      navigate('/inventario');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isCodeValid) return;

    const record: InventoryItem = {
      code: normalizedCode,
      family,
      name: name.trim(),
      brand: brand.trim(),
      spec: spec.trim(),
      location,
      spot: spot.trim(),
      stock: Number(stock) || 0,
      unit,
      minStock: Number(minStock) || 0,
      price: Number(price) || 0,
      invoice: invoice.trim(),
      meter: Number(meter) || 0,
      meterUnit,
      status,
    };

    upsertInventoryItem(record, editingCode);
    navigate(`/inventario/${encodeURIComponent(record.code)}`);
  };

  const showAssetFields = isAssetFamily(family);

  return (
    <section aria-labelledby="inv-form-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleCancel}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Cancelar
        </button>
      </div>

      <div className="page-header">
        <h1 id="inv-form-title" className="section-title">
          {existingItem ? `Editar ${existingItem.code}` : 'Nuevo Artículo'}
        </h1>
      </div>

      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="tile form-grid">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            1. Identificación
          </h2>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="f-inv-family" className="field-label">
                Familia
              </label>
              <select
                id="f-inv-family"
                className="select"
                value={family}
                onChange={(e) => handleFamilyChange(e.target.value as FamilyId)}
                required
              >
                {FAMILIES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="f-inv-code" className="field-label">
                Código único (DPI-[FAM]-[NNN])
              </label>
              <input
                id="f-inv-code"
                className={`input mono-code ${!isCodeValid ? 'is-error' : ''}`}
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>
          </div>

          {isCodeEmpty && (
            <div className="alert alert-error" role="alert">
              Ingrese un código único siguiendo el formato DPI-[FAMILIA]-[NNN].
            </div>
          )}

          {duplicateConflict && (
            <div className="alert alert-error" role="alert">
              Código duplicado: "{duplicateConflict.code}" ya está asignado a "
              {duplicateConflict.name}".
            </div>
          )}

          {isCodeValid && (
            <div className="alert alert-positive">
              <ShieldCheck size={18} aria-hidden="true" className="shrink-0 mt-0.5" />
              <span>Código único disponible.</span>
            </div>
          )}

          <div className="field">
            <label htmlFor="f-inv-name" className="field-label">
              Nombre del material o activo
            </label>
            <input
              id="f-inv-name"
              className="input"
              type="text"
              placeholder="Ej. Cable THHN #10 AWG o Toyota Hilux 4x4"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="f-inv-brand" className="field-label">
                Marca
              </label>
              <input
                id="f-inv-brand"
                className="input"
                type="text"
                placeholder="Ej. Phelps Dodge, Toyota, Megger"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="f-inv-spec" className="field-label">
                Modelo / Serie / Placa
              </label>
              <input
                id="f-inv-spec"
                className="input"
                type="text"
                placeholder="Ej. Placa CL-482910 o Modelo MIT1525"
                value={spec}
                onChange={(e) => setSpec(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="tile form-grid">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            2. Ubicación y Stock
          </h2>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="f-inv-location" className="field-label">
                Bodega
              </label>
              <select
                id="f-inv-location"
                className="select"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="f-inv-spot" className="field-label">
                Ubicación exacta (anaquel, gaveta o bahía)
              </label>
              <input
                id="f-inv-spot"
                className="input"
                type="text"
                placeholder="Ej. Anaquel A-04 o Bahía 02"
                value={spot}
                onChange={(e) => setSpot(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="f-inv-stock" className="field-label">
                Cantidad en stock
              </label>
              <input
                id="f-inv-stock"
                className="input tabular"
                type="number"
                min={0}
                step={1}
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="f-inv-unit" className="field-label">
                Unidad
              </label>
              <select
                id="f-inv-unit"
                className="select"
                value={unit}
                onChange={(e) => setUnit(e.target.value as InventoryUnit)}
                required
              >
                <option value="und">Unidad (und)</option>
                <option value="m">Metros (m)</option>
                <option value="rollo">Rollo</option>
                <option value="kit">Kit</option>
                <option value="caja">Caja</option>
              </select>
            </div>
          </div>
        </div>

        {showAssetFields && (
          <div className="tile form-grid">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Control de Activo
            </h2>

            <div className="form-row-2">
              <div className="field">
                <label htmlFor="f-inv-meter" className="field-label">
                  Lectura actual (km o horas)
                </label>
                <input
                  id="f-inv-meter"
                  className="input tabular"
                  type="number"
                  min={0}
                  step={1}
                  value={meter}
                  onChange={(e) => setMeter(Number(e.target.value))}
                />
              </div>

              <div className="field">
                <label htmlFor="f-inv-meter-unit" className="field-label">
                  Medidor
                </label>
                <select
                  id="f-inv-meter-unit"
                  className="select"
                  value={meterUnit}
                  onChange={(e) => setMeterUnit(e.target.value as MeterUnit)}
                >
                  <option value="km">Kilometraje (km)</option>
                  <option value="hrs">Horómetro (hrs)</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="f-inv-status" className="field-label">
                Estado operativo
              </label>
              <select
                id="f-inv-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as AssetStatus)}
              >
                <option value="Disponible">Disponible</option>
                <option value="En taller">En taller</option>
                <option value="Fuera de servicio">Fuera de servicio</option>
              </select>
            </div>
          </div>
        )}

        <div className="tile form-grid">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            3. Costo y Detalles
          </h2>

          <div className="field">
            <label htmlFor="f-inv-price" className="field-label">
              Precio estimado última factura (₡)
            </label>
            <input
              id="f-inv-price"
              className="input tabular"
              type="number"
              min={0}
              step={100}
              placeholder="Ej. 18500"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm justify-between w-full"
            onClick={() => setShowOptionalDetails((prev) => !prev)}
            aria-expanded={showOptionalDetails}
          >
            <span>Detalles adicionales (opcional)</span>
            {showOptionalDetails ? (
              <ChevronUp size={18} aria-hidden="true" />
            ) : (
              <ChevronDown size={18} aria-hidden="true" />
            )}
          </button>

          {showOptionalDetails && (
            <div className="form-row-2">
              <div className="field">
                <label htmlFor="f-inv-min" className="field-label">
                  Stock mínimo de alerta
                </label>
                <input
                  id="f-inv-min"
                  className="input tabular"
                  type="number"
                  min={0}
                  step={1}
                  value={minStock}
                  onChange={(e) => setMinStock(Number(e.target.value))}
                />
              </div>

              <div className="field">
                <label htmlFor="f-inv-invoice" className="field-label">
                  Referencia de última factura
                </label>
                <input
                  id="f-inv-invoice"
                  className="input"
                  type="text"
                  placeholder="Ej. Factura #F-4925 · Dic 2026"
                  value={invoice}
                  onChange={(e) => setInvoice(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mt-2">
          <button
            type="submit"
            className="btn btn-primary flex-1"
            disabled={!isCodeValid}
          >
            Guardar en inventario
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCancel}
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}
