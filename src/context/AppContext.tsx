import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  getDefaultInventory,
  getDefaultMaintenanceLogs,
  getDefaultMovements,
  getDefaultUsers,
} from '../data/mockData';
import type {
  AppState,
  AssetStatus,
  InventoryItem,
  InventoryMovement,
  InventoryMovementLine,
  MaintenanceLog,
  MovementType,
  User,
} from '../types';

const STORAGE_KEY = 'dpi_inventory_poc_v1';

interface RegisterMovementInput {
  type: MovementType;
  date: string;
  reference: string;
  counterparty: string;
  notes: string;
  lines: Array<{
    code: string;
    quantity: number;
    unitCost: number;
  }>;
}

interface AppContextValue {
  state: AppState;
  currentUser: User | null;
  login: (cedula: string, pass: string) => { ok: true } | { ok: false; error: string };
  logout: () => void;
  adjustStock: (code: string, delta: number) => void;
  upsertInventoryItem: (item: InventoryItem, previousCode?: string | null) => void;
  registerMovement: (
    input: RegisterMovementInput
  ) => { ok: true; movement: InventoryMovement } | { ok: false; error: string };
  addMaintenanceLog: (
    assetCode: string,
    log: Omit<MaintenanceLog, 'id'>,
    nextStatus: AssetStatus
  ) => void;
  upsertUser: (user: Omit<User, 'id'> & { id?: string | null }) => void;
  toggleUserActive: (userId: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (Array.isArray(parsed.inventory) && Array.isArray(parsed.users)) {
        return {
          loggedInUserId: parsed.loggedInUserId ?? null,
          users: parsed.users,
          inventory: parsed.inventory,
          maintenanceLogs: parsed.maintenanceLogs ?? getDefaultMaintenanceLogs(),
          movements: Array.isArray(parsed.movements)
            ? parsed.movements
            : getDefaultMovements(),
        };
      }
    }
  } catch {
    // Fallback a datos quemados por defecto si localStorage no está disponible
  }

  return {
    loggedInUserId: null,
    users: getDefaultUsers(),
    inventory: getDefaultInventory(),
    maintenanceLogs: getDefaultMaintenanceLogs(),
    movements: getDefaultMovements(),
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar errores de cuota en modo incógnito
    }
  }, [state]);

  const currentUser = useMemo(() => {
    if (!state.loggedInUserId) return null;
    return (
      state.users.find((u) => u.id === state.loggedInUserId && u.active) ?? null
    );
  }, [state.loggedInUserId, state.users]);

  const login = (cedula: string, pass: string) => {
    const cleanCedula = cedula.trim();
    const matched = state.users.find(
      (u) => u.cedula === cleanCedula && u.pass === pass
    );
    if (!matched) {
      return {
        ok: false as const,
        error: 'Cédula o contraseña incorrecta. Verifique sus credenciales.',
      };
    }
    if (!matched.active) {
      return {
        ok: false as const,
        error: 'Usuario inactivo. Contacte al administrador para habilitar el acceso.',
      };
    }
    setState((prev) => ({ ...prev, loggedInUserId: matched.id }));
    return { ok: true as const };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, loggedInUserId: null }));
  };

  const adjustStock = (code: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) =>
        item.code === code
          ? { ...item, stock: Math.max(0, (Number(item.stock) || 0) + delta) }
          : item
      ),
    }));
  };

  const upsertInventoryItem = (item: InventoryItem, previousCode?: string | null) => {
    setState((prev) => {
      if (previousCode) {
        const nextInventory = prev.inventory.map((existing) =>
          existing.code === previousCode ? item : existing
        );
        const nextLogs = { ...prev.maintenanceLogs };
        if (previousCode !== item.code && nextLogs[previousCode]) {
          nextLogs[item.code] = nextLogs[previousCode];
          delete nextLogs[previousCode];
        }
        return {
          ...prev,
          inventory: nextInventory,
          maintenanceLogs: nextLogs,
        };
      }
      return {
        ...prev,
        inventory: [item, ...prev.inventory],
      };
    });
  };

  const registerMovement = (
    input: RegisterMovementInput
  ): { ok: true; movement: InventoryMovement } | { ok: false; error: string } => {
    if (!input.lines.length) {
      return { ok: false, error: 'Agregue al menos una línea de Artículo al movimiento.' };
    }

    const aggregatedQty = new Map<string, number>();
    const resolvedLines: InventoryMovementLine[] = [];

    for (const rawLine of input.lines) {
      const qty = Number(rawLine.quantity);
      const unitCost = Number(rawLine.unitCost) || 0;
      if (!rawLine.code || Number.isNaN(qty) || qty <= 0) {
        return {
          ok: false,
          error: 'Todas las líneas deben tener un Artículo válido y cantidad mayor a 0.',
        };
      }
      const item = state.inventory.find((i) => i.code === rawLine.code);
      if (!item) {
        return {
          ok: false,
          error: `El código ${rawLine.code} no existe en el inventario.`,
        };
      }
      aggregatedQty.set(item.code, (aggregatedQty.get(item.code) ?? 0) + qty);
      resolvedLines.push({
        code: item.code,
        itemName: item.name,
        unit: item.unit,
        quantity: qty,
        unitCost,
        subtotal: qty * unitCost,
      });
    }

    if (input.type === 'SALIDA') {
      for (const [code, totalOut] of aggregatedQty.entries()) {
        const item = state.inventory.find((i) => i.code === code);
        if (item && totalOut > item.stock) {
          return {
            ok: false,
            error: `Stock insuficiente para ${item.code} (${item.name}): disponible ${item.stock} ${item.unit}, solicitado ${totalOut} ${item.unit}.`,
          };
        }
      }
    }

    const prefix = input.type === 'ENTRADA' ? 'ENT' : 'SAL';
    const maxNum = state.movements.reduce((max, mov) => {
      if (!mov.id.startsWith(`${prefix}-`)) return max;
      const n = parseInt(mov.id.slice(prefix.length + 1), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 0);

    const newMovement: InventoryMovement = {
      id: `${prefix}-${String(maxNum + 1).padStart(3, '0')}`,
      type: input.type,
      date: input.date,
      reference: input.reference.trim(),
      counterparty: input.counterparty.trim(),
      notes: input.notes.trim(),
      createdBy: currentUser?.name ?? 'Usuario DPI',
      lines: resolvedLines,
      totalAmount: resolvedLines.reduce((sum, l) => sum + l.subtotal, 0),
    };

    const lastCostByCode = new Map<string, number>();
    for (const l of resolvedLines) {
      if (l.unitCost > 0) {
        lastCostByCode.set(l.code, l.unitCost);
      }
    }

    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) => {
        const qtyDelta = aggregatedQty.get(item.code);
        if (!qtyDelta) return item;

        if (input.type === 'ENTRADA') {
          const updatedCost = lastCostByCode.get(item.code);
          return {
            ...item,
            stock: (Number(item.stock) || 0) + qtyDelta,
            price: updatedCost !== undefined ? updatedCost : item.price,
            invoice: newMovement.reference || item.invoice,
          };
        }

        return {
          ...item,
          stock: Math.max(0, (Number(item.stock) || 0) - qtyDelta),
        };
      }),
      movements: [newMovement, ...prev.movements],
    }));

    return { ok: true, movement: newMovement };
  };

  const addMaintenanceLog = (
    assetCode: string,
    log: Omit<MaintenanceLog, 'id'>,
    nextStatus: AssetStatus
  ) => {
    const entry: MaintenanceLog = {
      ...log,
      id: `m_${Date.now()}`,
    };

    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) =>
        item.code === assetCode
          ? {
            ...item,
            meter: Math.max(item.meter || 0, log.meter || 0),
            status: nextStatus,
          }
          : item
      ),
      maintenanceLogs: {
        ...prev.maintenanceLogs,
        [assetCode]: [entry, ...(prev.maintenanceLogs[assetCode] ?? [])],
      },
    }));
  };

  const upsertUser = (userInput: Omit<User, 'id'> & { id?: string | null }) => {
    setState((prev) => {
      if (userInput.id) {
        const updated: User = {
          id: userInput.id,
          name: userInput.name,
          cedula: userInput.cedula,
          role: userInput.role,
          pass: userInput.pass,
          active: userInput.active,
        };
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
        };
      }
      const created: User = {
        id: `u_${Date.now()}`,
        name: userInput.name,
        cedula: userInput.cedula,
        role: userInput.role,
        pass: userInput.pass,
        active: userInput.active,
      };
      return {
        ...prev,
        users: [...prev.users, created],
      };
    });
  };

  const toggleUserActive = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, active: !u.active } : u
      ),
    }));
  };

  const resetDemoData = () => {
    const defaultUsers = getDefaultUsers();
    setState((prev) => {
      const keepSession = defaultUsers.some(
        (u) => u.id === prev.loggedInUserId && u.active
      );
      return {
        loggedInUserId: keepSession ? prev.loggedInUserId : 'u1',
        users: defaultUsers,
        inventory: getDefaultInventory(),
        maintenanceLogs: getDefaultMaintenanceLogs(),
        movements: getDefaultMovements(),
      };
    });
  };

  return (
    <AppContext.Provider
      value={{
        state,
        currentUser,
        login,
        logout,
        adjustStock,
        upsertInventoryItem,
        registerMovement,
        addMaintenanceLog,
        upsertUser,
        toggleUserActive,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp debe usarse dentro de <AppProvider>');
  }
  return ctx;
}
