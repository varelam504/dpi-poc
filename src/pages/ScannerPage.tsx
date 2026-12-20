import { ArrowLeft, Camera } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const PRESET_CODES = ['DPI-CBT-001', 'DPI-INS-001', 'DPI-VEH-001', 'DPI-HER-001'];

export function ScannerPage() {
  const { state } = useApp();
  const navigate = useNavigate();

  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const presets = PRESET_CODES.map((code) =>
    state.inventory.find((i) => i.code === code)
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const openCode = (code: string) => {
    navigate(`/inventario/${encodeURIComponent(code)}`);
  };

  const handleManualSearch = (e: FormEvent) => {
    e.preventDefault();
    const normalized = manualCode.trim().toUpperCase();
    const found = state.inventory.find(
      (i) => i.code.toUpperCase() === normalized
    );
    if (!found) {
      setError(
        `No existe ningún registro con el código "${normalized}". Verifique el formato DPI-FAM-NNN.`
      );
      return;
    }
    setError(null);
    openCode(found.code);
  };

  return (
    <section aria-labelledby="scanner-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/inventario')}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Inventario
        </button>
      </div>

      <div className="page-header">
        <h1 id="scanner-title" className="section-title">
          Escáner de código
        </h1>
      </div>

      <div className="scanner-stage">
        <div className="viewfinder" aria-live="polite">
          <span className="vf-corner vf-tl" aria-hidden="true" />
          <span className="vf-corner vf-tr" aria-hidden="true" />
          <span className="vf-corner vf-bl" aria-hidden="true" />
          <span className="vf-corner vf-br" aria-hidden="true" />
          <div className="laser-line" aria-hidden="true" />
          <Camera size={36} className="mb-2" aria-hidden="true" />
          <strong>Visor de cámara activo (simulación PoC)</strong>
          <span className="text-[0.8125rem] opacity-80 mt-1">
            Toque una etiqueta abajo para simular la lectura instantánea
          </span>
        </div>

        <form className="field" onSubmit={handleManualSearch}>
          <label
            htmlFor="scanner-manual-code"
            className="field-label"
            style={{ color: 'var(--background)' }}
          >
            Lectura manual o pistola infrarroja
          </label>
          <div className="flex items-center gap-2">
            <input
              id="scanner-manual-code"
              className="input mono-code"
              type="text"
              placeholder="Ej. DPI-CBT-001"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Abrir
            </button>
          </div>
          {error && (
            <div className="alert alert-error mt-1" role="alert">
              {error}
            </div>
          )}
        </form>

        <div>
          <p className="m-0 mb-2 text-sm font-semibold">
            Simular lectura de etiqueta:
          </p>
          <div className="sim-codes-grid">
            {presets.map((item) => (
              <button
                key={item.code}
                type="button"
                className="sim-code-btn"
                onClick={() => openCode(item.code)}
              >
                <span
                  className="mono-code font-bold"
                  style={{ color: 'var(--primary)' }}
                >
                  {item.code}
                </span>
                <span className="text-[0.8125rem] font-semibold">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
