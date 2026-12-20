import { ArrowLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import type { AssetStatus, MaintenanceType } from '../types';
import { isAssetFamily } from '../utils/format';

export function MaintenanceFormPage() {
  const { code } = useParams<{ code: string }>();
  const { state, addMaintenanceLog } = useApp();
  const navigate = useNavigate();

  const decodedCode = code ? decodeURIComponent(code) : '';
  const asset = state.inventory.find(
    (i) => i.code === decodedCode && isAssetFamily(i.family)
  );

  if (!asset) {
    return <Navigate to="/mantenimiento" replace />;
  }

  const today = new Date().toISOString().slice(0, 10);

  const [date, setDate] = useState(today);
  const [type, setType] = useState<MaintenanceType>('Preventivo');
  const [meter, setMeter] = useState<number>(asset.meter || 0);
  const [cost, setCost] = useState<number>(0);
  const [desc, setDesc] = useState('');
  const [tech, setTech] = useState('Randall Vargas (Taller DPI)');
  const [status, setStatus] = useState<AssetStatus>(
    asset.status || 'Disponible'
  );

  const returnToDetail = () => {
    navigate(`/mantenimiento/${encodeURIComponent(asset.code)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    addMaintenanceLog(
      asset.code,
      {
        date,
        type,
        meter: Number(meter) || asset.meter,
        cost: Number(cost) || 0,
        desc: desc.trim(),
        tech: tech.trim(),
      },
      status
    );
    returnToDetail();
  };

  return (
    <section aria-labelledby="maint-form-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={returnToDetail}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Ficha del activo
        </button>
      </div>

      <div className="page-header">
        <h1 id="maint-form-title" className="section-title">
          Registrar mantenimiento
        </h1>
        <p className="lede">
          {asset.code} · {asset.name} ({asset.spec})
        </p>
      </div>

      <form className="tile form-grid" onSubmit={handleSubmit}>
        <div className="form-row-2">
          <div className="field">
            <label htmlFor="f-maint-date" className="field-label">
              Fecha del servicio
            </label>
            <input
              id="f-maint-date"
              className="input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="f-maint-type" className="field-label">
              Tipo de mantenimiento
            </label>
            <select
              id="f-maint-type"
              className="select"
              value={type}
              onChange={(e) => setType(e.target.value as MaintenanceType)}
              required
            >
              <option value="Preventivo">Preventivo</option>
              <option value="Correctivo">Correctivo</option>
              <option value="Calibración">Calibración / Inspección</option>
            </select>
          </div>
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="f-maint-meter" className="field-label">
              {asset.meterUnit === 'km'
                ? 'Kilometraje registrado (km)'
                : 'Horómetro registrado (hrs)'}
            </label>
            <input
              id="f-maint-meter"
              className="input tabular"
              type="number"
              min={0}
              step={1}
              value={meter}
              onChange={(e) => setMeter(Number(e.target.value))}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="f-maint-cost" className="field-label">
              Costo estimado (₡)
            </label>
            <input
              id="f-maint-cost"
              className="input tabular"
              type="number"
              min={0}
              step={500}
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
              required
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="f-maint-desc" className="field-label">
            Detalle del trabajo o reparación
          </label>
          <textarea
            id="f-maint-desc"
            className="textarea"
            placeholder="Ej. Cambio de aceite 15W-40, filtros de combustible y revisión de frenos."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            required
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="f-maint-tech" className="field-label">
              Taller o mecánico ejecutor
            </label>
            <input
              id="f-maint-tech"
              className="input"
              type="text"
              placeholder="Ej. Randall Vargas (Taller DPI)"
              value={tech}
              onChange={(e) => setTech(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="f-maint-status" className="field-label">
              Estado posterior del activo
            </label>
            <select
              id="f-maint-status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value as AssetStatus)}
              required
            >
              <option value="Disponible">Operativo</option>
              <option value="En taller">Permanece en taller</option>
              <option value="Fuera de servicio">Fuera de servicio</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-2">
          <button type="submit" className="btn btn-primary flex-1">
            Guardar mantenimiento
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={returnToDetail}
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}
