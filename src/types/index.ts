export type FamilyId =
  | 'CBT'
  | 'CAM'
  | 'FER'
  | 'FIB'
  | 'TAB'
  | 'TIE'
  | 'INS'
  | 'VEH'
  | 'HER';

export interface Family {
  id: FamilyId;
  name: string;
  isAsset: boolean;
}

export type InventoryUnit = 'und' | 'm' | 'rollo' | 'kit' | 'caja';
export type MeterUnit = 'km' | 'hrs';
export type AssetStatus = 'Disponible' | 'En taller' | 'Fuera de servicio';

export interface InventoryItem {
  code: string;
  family: FamilyId;
  name: string;
  brand: string;
  spec: string;
  location: string;
  spot: string;
  stock: number;
  minStock: number;
  unit: InventoryUnit;
  price: number;
  invoice: string;
  status: AssetStatus;
  meter: number;
  meterUnit: MeterUnit;
}

export type MaintenanceType = 'Preventivo' | 'Correctivo' | 'Calibración';

export interface MaintenanceLog {
  id: string;
  date: string;
  type: MaintenanceType;
  meter: number;
  cost: number;
  desc: string;
  tech: string;
}

export type UserRole =
  | 'Administrador'
  | 'Administrativa'
  | 'Operativo de Bodega'
  | 'Operativo de Campo'
  | 'Mecánico';

export interface User {
  id: string;
  name: string;
  cedula: string;
  role: UserRole;
  pass: string;
  active: boolean;
}

export type MovementType = 'ENTRADA' | 'SALIDA';

export interface InventoryMovementLine {
  code: string;
  itemName: string;
  unit: InventoryUnit;
  quantity: number;
  unitCost: number;
  subtotal: number;
}

export interface InventoryMovement {
  id: string;
  type: MovementType;
  date: string;
  reference: string;
  counterparty: string;
  notes: string;
  createdBy: string;
  lines: InventoryMovementLine[];
  totalAmount: number;
}

export interface AppState {
  loggedInUserId: string | null;
  users: User[];
  inventory: InventoryItem[];
  maintenanceLogs: Record<string, MaintenanceLog[]>;
  movements: InventoryMovement[];
}
