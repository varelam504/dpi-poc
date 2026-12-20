import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Camera,
  Pencil,
  Plus,
  RotateCcw,
  ScanBarcode,
  Trash2,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FAMILIES } from '../data/mockData';
import type { FamilyId, MovementType } from '../types';
import { formatCRC, formatNumber } from '../utils/format';

interface DraftLine {
  key: string;
  code: string;
  quantity: number;
  unitCost: number;
}

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function MovementFormPage() {
  const { state, registerMovement } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialTypeParam = searchParams.get('tipo');
  const initialType: MovementType =
    initialTypeParam === 'SALIDA' ? 'SALIDA' : 'ENTRADA';

  const preselectedCode = searchParams.get('codigo') ?? '';
  const preselectedItem = state.inventory.find(
    (i) => i.code === preselectedCode
  );

  // Encabezado del movimiento
  const [type, setType] = useState<MovementType>(initialType);
  const [date, setDate] = useState<string>(getTodayISO);
  const [reference, setReference] = useState<string>('');
  const [counterparty, setCounterparty] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Zona de búsqueda y captura de artículo
  const [barcodeInput, setBarcodeInput] = useState<string>(
    preselectedItem?.code ?? ''
  );
  const [familyFilter, setFamilyFilter] = useState<'ALL' | FamilyId>('ALL');
  const [nameQuery, setNameQuery] = useState<string>('');
  const [showInlineScanner, setShowInlineScanner] = useState<boolean>(false);
  const [searchFeedback, setSearchFeedback] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  // Artículo actualmente cargado para agregar/editar
  const [draftCode, setDraftCode] = useState<string>(
    preselectedItem?.code ?? ''
  );
  const [draftQty, setDraftQty] = useState<string>('1');
  const [draftCost, setDraftCost] = useState<string>(
    preselectedItem ? String(preselectedItem.price) : ''
  );
  const [editingLineKey, setEditingLineKey] = useState<string | null>(null);

  // Líneas confirmadas en el detalle
  const [lines, setLines] = useState<DraftLine[]>([]);

  const isEntrada = type === 'ENTRADA';

  const draftItem = useMemo(
    () => state.inventory.find((i) => i.code === draftCode) ?? null,
    [state.inventory, draftCode]
  );

  const filteredCatalog = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    return state.inventory.filter((item) => {
      if (familyFilter !== 'ALL' && item.family !== familyFilter) return false;
      if (q) {
        const haystack = `${item.name} ${item.brand} ${item.spec} ${item.code}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [state.inventory, familyFilter, nameQuery]);

  const clearDraft = () => {
    setDraftCode('');
    setDraftQty('1');
    setDraftCost('');
    setBarcodeInput('');
    setNameQuery('');
    setEditingLineKey(null);
    setSearchFeedback(null);
  };

  const selectItemForDraft = (
    code: string,
    qty = '1',
    costOverride?: number,
    feedbackText?: string
  ) => {
    const found = state.inventory.find((i) => i.code === code);
    if (!found) return;
    setDraftCode(found.code);
    setBarcodeInput(found.code);
    setDraftQty(qty);
    setDraftCost(String(costOverride ?? found.price));
    setShowInlineScanner(false);
    setErrorMsg(null);
    setSearchFeedback(
      feedbackText ? { type: 'ok', text: feedbackText } : null
    );
  };

  const handleSearchByBarcode = (rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setSearchFeedback({
        type: 'error',
        text: 'Ingrese o escanee un código de barras (ej. DPI-CBT-001).',
      });
      return;
    }

    const found = state.inventory.find(
      (i) => i.code.toUpperCase() === normalized
    );

    if (!found) {
      setSearchFeedback({
        type: 'error',
        text: `No se encontró ningún artículo con el código "${normalized}".`,
      });
      return;
    }

    selectItemForDraft(
      found.code,
      '1',
      found.price,
      `Artículo cargado: ${found.code} — ${found.name}.`
    );
  };

  const draftQtyNum = Number(draftQty) || 0;
  const draftCostNum = Math.max(0, Number(draftCost) || 0);
  const draftInsufficient =
    Boolean(draftItem) && !isEntrada && draftQtyNum > (draftItem?.stock ?? 0);

  const handleConfirmDraftLine = () => {
    if (!draftItem) {
      setSearchFeedback({
        type: 'error',
        text: 'Primero busque y seleccione un artículo.',
      });
      return;
    }
    if (!Number.isFinite(draftQtyNum) || draftQtyNum <= 0) {
      setSearchFeedback({
        type: 'error',
        text: 'Ingrese una cantidad mayor a cero.',
      });
      return;
    }
    if (!isEntrada && draftQtyNum > draftItem.stock) {
      setSearchFeedback({
        type: 'error',
        text: `Stock insuficiente para ${draftItem.code} (disponible: ${formatNumber(draftItem.stock)} ${draftItem.unit}).`,
      });
      return;
    }

    if (editingLineKey) {
      setLines((prev) =>
        prev.map((l) =>
          l.key === editingLineKey
            ? {
              ...l,
              code: draftItem.code,
              quantity: draftQtyNum,
              unitCost: draftCostNum,
            }
            : l
        )
      );
    } else {
      const existingIdx = lines.findIndex((l) => l.code === draftItem.code);
      if (existingIdx !== -1) {
        const nextQty = lines[existingIdx].quantity + draftQtyNum;
        if (!isEntrada && nextQty > draftItem.stock) {
          setSearchFeedback({
            type: 'error',
            text: `La suma total (${formatNumber(nextQty)}) supera el stock disponible (${formatNumber(draftItem.stock)} ${draftItem.unit}).`,
          });
          return;
        }
        setLines((prev) =>
          prev.map((l, idx) =>
            idx === existingIdx
              ? { ...l, quantity: nextQty, unitCost: draftCostNum }
              : l
          )
        );
      } else {
        setLines((prev) => [
          ...prev,
          {
            key: `line_${Date.now()}_${prev.length}`,
            code: draftItem.code,
            quantity: draftQtyNum,
            unitCost: draftCostNum,
          },
        ]);
      }
    }

    setErrorMsg(null);
    clearDraft();
  };

  const handleEditLine = (line: DraftLine) => {
    setEditingLineKey(line.key);
    selectItemForDraft(
      line.code,
      String(line.quantity),
      line.unitCost,
      `Editando línea de ${line.code}. Ajuste cantidad o costo y guarde.`
    );
  };

  const removeLine = (key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
    if (editingLineKey === key) {
      clearDraft();
    }
    setErrorMsg(null);
  };

  const totalAmount = lines.reduce(
    (sum, l) => sum + l.quantity * l.unitCost,
    0
  );
  const totalUnits = lines.reduce((sum, l) => sum + l.quantity, 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (lines.length === 0) {
      setErrorMsg('Agregue al menos un artículo al detalle antes de confirmar.');
      return;
    }

    const result = registerMovement({
      type,
      date,
      reference,
      counterparty,
      notes,
      lines: lines.map((l) => ({
        code: l.code,
        quantity: l.quantity,
        unitCost: l.unitCost,
      })),
    });

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    navigate(`/inventario/movimientos/${encodeURIComponent(result.movement.id)}`);
  };

  return (
    <section aria-labelledby="mov-form-title">
      <div className="subview-nav">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/inventario/movimientos')}
        >
          <ArrowLeft size={18} aria-hidden="true" /> Movimientos
        </button>
      </div>

      <div className="page-header">
        <h1 id="mov-form-title" className="section-title">
          {isEntrada
            ? 'Registrar Entrada por Compra'
            : 'Registrar Salida de Inventario'}
        </h1>
        <p className="lede">
          {isEntrada
            ? 'Encabezado de compra y detalle de artículos que sumarán al stock actual.'
            : 'Encabezado de despacho y detalle de artículos que saldrán del stock actual.'}
        </p>
      </div>

      <form
        className="form-grid"
        onSubmit={handleSubmit}
        aria-labelledby="mov-form-title"
      >
        {errorMsg && (
          <div className="alert alert-error" role="alert">
            {errorMsg}
          </div>
        )}

        {/* 1. MAESTRO: Encabezado del movimiento */}
        <div className="tile">
          <h2 className="text-base font-bold mb-3">
            1. Encabezado del movimiento
          </h2>

          <div className="field mb-3">
            <span className="field-label">Tipo de movimiento</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`btn btn-sm ${isEntrada ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setType('ENTRADA');
                  setErrorMsg(null);
                }}
              >
                <ArrowDownLeft size={16} aria-hidden="true" /> Entrada (Compra)
              </button>
              <button
                type="button"
                className={`btn btn-sm ${!isEntrada ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => {
                  setType('SALIDA');
                  setErrorMsg(null);
                }}
              >
                <ArrowUpRight size={16} aria-hidden="true" /> Salida (Despacho)
              </button>
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="mov-date" className="field-label">
                Fecha <span aria-hidden="true">*</span>
              </label>
              <input
                id="mov-date"
                name="date"
                type="date"
                className="input tabular"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="mov-ref" className="field-label">
                {isEntrada ? 'N° Factura / Orden de compra' : 'N° Boleta / Documento'}{' '}
                <span aria-hidden="true">*</span>
              </label>
              <input
                id="mov-ref"
                name="reference"
                type="text"
                className="input"
                placeholder={
                  isEntrada ? 'Ej. Factura #F-5021' : 'Ej. Boleta #S-1045'
                }
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field mt-3">
            <label htmlFor="mov-counterparty" className="field-label">
              {isEntrada ? 'Proveedor' : 'Proyecto / Cuadrilla / Responsable'}{' '}
              <span aria-hidden="true">*</span>
            </label>
            <input
              id="mov-counterparty"
              name="counterparty"
              type="text"
              className="input"
              placeholder={
                isEntrada
                  ? 'Ej. Conducen / Distribuidora Eléctrica CR'
                  : 'Ej. Proyecto Subestación Cartago · Cuadrilla A'
              }
              value={counterparty}
              onChange={(e) => setCounterparty(e.target.value)}
              required
            />
          </div>

          <div className="field mt-3">
            <label htmlFor="mov-notes" className="field-label">
              Observaciones (opcional)
            </label>
            <textarea
              id="mov-notes"
              name="notes"
              className="textarea"
              rows={2}
              placeholder="Notas adicionales sobre la recepción o despacho…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        {/* 2. BUSCAR Y AGREGAR ARTÍCULO */}
        <div className="tile">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-bold">
                2.{' '}
                {editingLineKey
                  ? 'Editar artículo del detalle'
                  : 'Buscar y agregar artículo'}
              </h2>
              <p className="field-hint">
                Busque por código de barras, escáner, familia o nombre.
              </p>
            </div>
            {draftItem && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={clearDraft}
              >
                <RotateCcw size={15} aria-hidden="true" /> Limpiar
              </button>
            )}
          </div>

          {/* Búsqueda por código / escáner */}
          <div className="field mb-3">
            <label htmlFor="mov-barcode-input" className="field-label">
              Código de barras o código interno
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="mov-barcode-input"
                type="text"
                className="input mono-code flex-1 min-w-[180px]"
                placeholder="Ej. DPI-CBT-001 (Enter para buscar)"
                value={barcodeInput}
                onChange={(e) => {
                  setBarcodeInput(e.target.value);
                  if (searchFeedback) setSearchFeedback(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSearchByBarcode(barcodeInput);
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleSearchByBarcode(barcodeInput)}
              >
                Buscar
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setShowInlineScanner((prev) => !prev)}
                aria-expanded={showInlineScanner}
              >
                <ScanBarcode size={16} aria-hidden="true" /> Escanear
              </button>
            </div>
          </div>

          {showInlineScanner && (
            <div className="mb-3 p-3 rounded-xl bg-slate-900 text-white">
              <div className="flex items-center gap-2 text-sm font-semibold mb-2">
                <Camera size={16} aria-hidden="true" />
                <span>Simular lectura de código de barras (PoC)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {state.inventory.slice(0, 4).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    className="btn btn-secondary btn-sm text-left"
                    onClick={() => handleSearchByBarcode(item.code)}
                  >
                    <span className="mono-code font-bold">{item.code}</span>
                    <span className="hidden sm:inline">— {item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Búsqueda por Familia y Nombre (cuando aún no hay artículo fijado) */}
          {!draftItem && (
            <div className="pt-3 border-t border-[var(--outline-variant)]">
              <div className="form-row-2 mb-2">
                <div className="field">
                  <label htmlFor="mov-family-filter" className="field-label">
                    Familia
                  </label>
                  <select
                    id="mov-family-filter"
                    className="select"
                    value={familyFilter}
                    onChange={(e) =>
                      setFamilyFilter(e.target.value as 'ALL' | FamilyId)
                    }
                  >
                    <option value="ALL">Todas las familias</option>
                    {FAMILIES.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="mov-name-filter" className="field-label">
                    Nombre del producto
                  </label>
                  <input
                    id="mov-name-filter"
                    type="search"
                    className="input"
                    placeholder="Ej. Cable THHN, Megger, Hilux…"
                    value={nameQuery}
                    onChange={(e) => setNameQuery(e.target.value)}
                  />
                </div>
              </div>

              {(familyFilter !== 'ALL' || nameQuery.trim().length > 0) && (
                <div className="mt-2 max-h-48 overflow-y-auto flex flex-col gap-1.5">
                  {filteredCatalog.length === 0 ? (
                    <p className="field-hint py-2">
                      No hay artículos que coincidan con esa familia o nombre.
                    </p>
                  ) : (
                    filteredCatalog.slice(0, 8).map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        className="p-2.5 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] hover:bg-[var(--surface-container)] text-left flex items-center justify-between gap-2"
                        onClick={() =>
                          selectItemForDraft(
                            item.code,
                            '1',
                            item.price,
                            `Artículo cargado: ${item.code} — ${item.name}.`
                          )
                        }
                      >
                        <div className="min-w-0">
                          <span className="mono-code text-xs font-bold text-[var(--primary)] block">
                            {item.code}
                          </span>
                          <span className="text-sm font-semibold truncate block">
                            {item.name}
                          </span>
                        </div>
                        <span className="chip chip-neutral tabular shrink-0">
                          {formatNumber(item.stock)} {item.unit}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {searchFeedback && (
            <div
              className={`alert mt-2 ${searchFeedback.type === 'error' ? 'alert-error' : 'alert-positive'
                }`}
              role={searchFeedback.type === 'error' ? 'alert' : 'status'}
            >
              {searchFeedback.text}
            </div>
          )}

          {/* Artículo cargado (readonly) + Cantidad + Costo editable + Agregar */}
          {draftItem && (
            <div className="mt-3 p-3 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] form-grid">
              <div className="field">
                <label htmlFor="draft-item-desc" className="field-label">
                  Artículo seleccionado
                </label>
                <input
                  id="draft-item-desc"
                  type="text"
                  className="input font-semibold bg-[var(--surface-container)]"
                  value={`${draftItem.code} — ${draftItem.name}`}
                  readOnly
                />
                <span className="field-hint tabular">
                  Stock actual: {formatNumber(draftItem.stock)} {draftItem.unit} ·{' '}
                  {draftItem.location} ({draftItem.spot})
                </span>
              </div>

              <div className="form-row-2">
                <div className="field">
                  <label htmlFor="draft-qty" className="field-label">
                    Cantidad ({draftItem.unit}) <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="draft-qty"
                    type="number"
                    min={1}
                    step="any"
                    className={`input tabular ${draftInsufficient ? 'is-error' : ''}`}
                    value={draftQty}
                    onChange={(e) => setDraftQty(e.target.value)}
                  />
                  {draftInsufficient && (
                    <span className="field-hint text-red-700 font-semibold">
                      Supera el stock disponible ({formatNumber(draftItem.stock)}{' '}
                      {draftItem.unit})
                    </span>
                  )}
                </div>

                <div className="field">
                  <label htmlFor="draft-cost" className="field-label">
                    {isEntrada
                      ? 'Costo unitario compra (₡)'
                      : 'Costo unitario ref. última factura (₡)'}
                  </label>
                  <input
                    id="draft-cost"
                    type="number"
                    min={0}
                    step="any"
                    className="input tabular"
                    value={draftCost}
                    onChange={(e) => setDraftCost(e.target.value)}
                  />
                  <span className="field-hint tabular">
                    Ref. actual: {formatCRC(draftItem.price)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-primary flex-1"
                  onClick={handleConfirmDraftLine}
                >
                  <Plus size={16} aria-hidden="true" />
                  {editingLineKey ? 'Guardar cambios' : 'Agregar Artículo'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={clearDraft}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3. DETALLE MINIMALISTA */}
        <div className="tile">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-bold">
              3. Detalle ({lines.length}{' '}
              {lines.length === 1 ? 'artículo' : 'artículos'})
            </h2>
            <span className="tabular font-semibold text-sm text-[var(--on-surface-variant)]">
              {formatNumber(totalUnits)} uds · {formatCRC(totalAmount)}
            </span>
          </div>

          {lines.length === 0 ? (
            <p className="field-hint py-4 text-center">
              Aún no hay artículos en el detalle. Busque un artículo arriba y
              presione <strong>Agregar Artículo</strong>.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {lines.map((line) => {
                const item = state.inventory.find((i) => i.code === line.code);
                const isEditingThis = editingLineKey === line.key;
                return (
                  <div
                    key={line.key}
                    className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${isEditingThis
                        ? 'border-[var(--primary)] bg-[var(--surface-container)]'
                        : 'border-[var(--outline-variant)] bg-[var(--surface-container-low)]'
                      }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="mono-code text-xs font-bold text-[var(--primary)] block">
                        {line.code}
                      </span>
                      <span className="text-sm font-semibold block truncate">
                        {item?.name ?? line.code}
                      </span>
                      <span className="field-hint tabular">
                        {formatNumber(line.quantity)} {item?.unit ?? 'und'} ×{' '}
                        {formatCRC(line.unitCost)} ={' '}
                        <strong>{formatCRC(line.quantity * line.unitCost)}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        aria-label={`Editar ${line.code}`}
                        onClick={() => handleEditLine(line)}
                      >
                        <Pencil size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        aria-label={`Eliminar ${line.code}`}
                        onClick={() => removeLine(line.key)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/inventario/movimientos')}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={lines.length === 0}
          >
            {isEntrada
              ? 'Confirmar Entrada y Sumar Stock'
              : 'Confirmar Salida y Descontar Stock'}
          </button>
        </div>
      </form>
    </section>
  );
}
