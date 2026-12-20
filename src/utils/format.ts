import { FAMILIES } from '../data/mockData';
import type { Family, FamilyId, InventoryItem } from '../types';

export function formatCRC(amount: number): string {
  const n = Number(amount) || 0;
  return `₡ ${n.toLocaleString('es-CR')}`;
}

export function formatNumber(n: number): string {
  return (Number(n) || 0).toLocaleString('es-CR');
}

export function getInitials(name: string): string {
  const parts = String(name || 'DPI')
    .trim()
    .split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getFamilyObj(id: FamilyId): Family {
  return FAMILIES.find((f) => f.id === id) || FAMILIES[0];
}

export function isAssetFamily(familyId: FamilyId): boolean {
  const fam = FAMILIES.find((f) => f.id === familyId);
  return Boolean(fam?.isAsset);
}

export function getStockBadge(item: InventoryItem): { text: string; cls: string } {
  if (isAssetFamily(item.family)) {
    if (item.status === 'En taller') return { text: 'En taller', cls: 'chip-warning' };
    if (item.status === 'Fuera de servicio') return { text: 'Fuera de servicio', cls: 'chip-error' };
    return { text: 'Operativo', cls: 'chip-positive' };
  }
  if (item.stock <= 0) return { text: 'Sin stock', cls: 'chip-error' };
  if (item.stock <= item.minStock) {
    return {
      text: `Stock bajo: ${formatNumber(item.stock)} ${item.unit}`,
      cls: 'chip-warning',
    };
  }
  return {
    text: `En stock: ${formatNumber(item.stock)} ${item.unit}`,
    cls: 'chip-positive',
  };
}

export function generateNextCode(inventory: InventoryItem[], familyId: FamilyId): string {
  const prefix = `DPI-${familyId}-`;
  let maxNum = 0;
  inventory.forEach((item) => {
    if (item.code.startsWith(prefix)) {
      const numPart = parseInt(item.code.slice(prefix.length), 10);
      if (!Number.isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
  });
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}
