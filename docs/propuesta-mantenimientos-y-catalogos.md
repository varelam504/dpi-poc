# Propuesta: Mantenimientos Maestros y Pantallas Faltantes — PoC DPI

- **Estado:** Propuesta / Posibilidad de evolución (no implementada aún)
- **Fecha:** 2026-12-17
- **Contexto base:** [`../context.md`](../context.md)

---

## 1. Diagnóstico del Estado Actual

Al revisar el prototipo actual y contrastarlo con [`../context.md`](../context.md) (incluyendo la referencia de flujo estilo **Alegra**), la PoC resuelve las operaciones principales, pero **depende de arreglos quemados y campos de texto libre** donde deberían existir mantenimientos (CRUDs de catálogos) y pantallas de trazabilidad:

- **Roles desalineados en Usuarios:** En [`../src/types/index.ts`](../src/types/index.ts) existen 5 roles (`Administrador`, `Administrativa`, `Operativo de Bodega`, `Operativo de Campo`, `Mecánico`), pero [`../src/data/mockData.ts`](../src/data/mockData.ts) solo expone 3 en el selector (`Administrador`, `Bodeguero`, `Mecánico`). Al editar un usuario como Carlos Solano (`Operativo de Bodega`) en [`../src/pages/UserFormPage.tsx`](../src/pages/UserFormPage.tsx), su rol no coincide con el catálogo.
- **Inventario alimentado por constantes fijas:** `FAMILIES` y `LOCATIONS` están quemados en [`../src/data/mockData.ts`](../src/data/mockData.ts), las **Unidades de medida** están fijas en el HTML de [`../src/pages/InventoryFormPage.tsx`](../src/pages/InventoryFormPage.tsx), y tanto **Marca** como **Ubicación interna (anaquel/gaveta/bahía)** son texto libre sin validación.
- **Movimientos sin catálogo de contrapartes ni ajustes:** En [`../src/pages/MovementFormPage.tsx`](../src/pages/MovementFormPage.tsx), el **Proveedor** (en Entradas) y la **Cuadrilla / Destino** (en Salidas) se digitan a mano cada vez. Además, [`../src/context/AppContext.tsx`](../src/context/AppContext.tsx) tiene `adjustStock` implementado pero ninguna pantalla permite registrar un **Ajuste de Inventario** (conteo físico, merma, daño) ni consultar el **Kardex** dentro de [`../src/pages/InventoryDetailPage.tsx`](../src/pages/InventoryDetailPage.tsx).
- **Mantenimiento de Activos con taller/mecánico en texto libre:** En [`../src/pages/MaintenanceFormPage.tsx`](../src/pages/MaintenanceFormPage.tsx), el ejecutor viene quemado como `'Randall Vargas (Taller DPI)'` en texto libre, sin conectarse con los usuarios de rol `Mecánico` ni con un catálogo de **Talleres / Laboratorios Externos**.

---

## 2. Mapa de Mantenimientos y Cómo Alimentan al Sistema

```mermaid
flowchart LR
  subgraph CAT_USR["Alimentan a Usuarios"]
    R["Mant. de Roles y Permisos"]
    C["Mant. de Cuadrillas / Áreas"]
  end

  subgraph CAT_INV["Alimentan a Inventario y Movimientos"]
    B["Mant. de Bodegas y Ubicaciones (Anaqueles/Bahías)"]
    F["Mant. de Familias (Prefijo DPI, Ícono, ¿Es Activo?)"]
    U["Mant. de Unidades de Medida"]
    M["Mant. de Marcas"]
    P["Mant. de Proveedores"]
    TM["Conceptos de Ajuste / Motivos de Movimiento"]
  end

  subgraph CAT_MNT["Alimentan a Mantenimiento"]
    T["Mant. de Talleres y Laboratorios Externos"]
    TS["Mant. de Tipos de Servicio"]
  end

  R --> USR["Módulo Control de Usuarios"]
  C --> USR
  C --> MOV["Entradas, Salidas y Ajustes"]

  B --> INV["Ficha y Alta de Inventario"]
  F --> INV
  U --> INV
  M --> INV

  P --> MOV
  P --> INV
  TM --> MOV
  INV --> KDX["Kardex por Artículo y Conteo Físico"]

  USR -- "Usuarios rol Mecánico" --> MNT["Módulo Mantenimiento de Activos"]
  T --> MNT
  TS --> MNT
  INV -- "Familias con isAsset = true" --> MNT
```

> **Nota de UX (inspiración Alegra + Dieter Rams):**  
> Respetando el principio de *"pantallas sin sobrecarga"*, cada selector alimentado por catálogo tendría su mantenimiento dedicado en **Catálogos**, más un atajo limpio **`+ Crear rápido`** cuando el usuario esté registrando un artículo o una compra y necesite dar de alta una marca, proveedor o bodega al vuelo sin perder el borrador.

---

## 3. Plan de Trabajo, Tareas y Estimación de Tiempos

Estimación en **horas efectivas de desarrollo + pruebas en móvil** (**28 a 34 horas totales**, equivalentes a **5–6 jornadas**), manteniendo la arquitectura actual (React + TypeScript + `localStorage`, lista para mapear 1:1 a tablas de PostgreSQL / Quarkus en fase futura).

### Fase 1: Base de Datos Mock, Estado Global y Hub de Catálogos
**Duración estimada:** `4 – 5 h` (Día 1)

| Tarea | Detalle técnico | Tiempo |
| :--- | :--- | :---: |
| **1.1 Modelo de tipos maestros** | Extender `src/types/index.ts` con entidades normalizadas (`Warehouse`, `WarehouseSpot`, `Family`, `UnitOfMeasure`, `Brand`, `Supplier`, `Workshop`, `RoleDefinition`, `CrewOrDest`, `MovementReason`) con bandera `active` e ID estable. | `1.5 h` |
| **1.2 Migración de `AppContext` y semillas** | Mover constantes fijas de `src/data/mockData.ts` al estado persistido (`dpi_inventory_poc_v2`) con acciones CRUD genéricas y validación de integridad referencial (no borrar si está en uso; permitir inactivar). | `1.5 h` |
| **1.3 Pantalla Hub de Catálogos (`/catalogos`)** | Punto de entrada limpio y mobile-first que agrupa todos los mantenimientos maestros con contadores de registros activos. | `1.5 h` |

### Fase 2: Mantenimientos que Alimentan a Usuarios y Accesos
**Duración estimada:** `4.5 – 5.5 h` (Día 2)

| Tarea | Detalle técnico | Tiempo |
| :--- | :--- | :---: |
| **2.1 Mantenimiento de Roles y Permisos** | Pantallas `/catalogos/roles` y `/catalogos/roles/nuevo` (`:id/editar`). Unifica los roles desalineados (`Administrador`, `Administrativa`, `Operativo de Bodega`, `Operativo de Campo`, `Mecánico`) y define matriz simple de acceso por módulo. | `2.0 h` |
| **2.2 Mantenimiento de Cuadrillas / Responsables de Campo** | Pantallas `/catalogos/cuadrillas` y formulario. Registra cuadrillas o frentes operativos (ej. *Cuadrilla A - Líneas*, *Cuadrilla Fibra Óptica*) vinculables a un responsable para alimentar despachos de bodega. | `1.5 h` |
| **2.3 Mejora de Control de Usuarios y Perfil Propio** | Conectar `UserFormPage.tsx` al catálogo dinámico de Roles, agregar pantalla **"Mi Perfil / Cambiar Contraseña"** desde `AppLayout.tsx` y reflejar permisos según el rol activo. | `1.5 h` |

### Fase 3: Mantenimientos que Alimentan al Inventario
**Duración estimada:** `7 – 8 h` (Días 3 y 4 — Mañana)

| Tarea | Detalle técnico | Tiempo |
| :--- | :--- | :---: |
| **3.1 Mantenimiento de Bodegas y Ubicaciones Internas** | CRUD `/catalogos/bodegas` con sus **ubicaciones internas / anaqueles / bahías** (`Anaquel A-02`, `Bahía 01`, `Zona Carretes`). Al elegir Bodega en `InventoryFormPage.tsx`, sugiere o filtra los anaqueles de esa bodega. | `2.5 h` |
| **3.2 Mantenimiento de Familias de Artículos** | CRUD `/catalogos/familias` con prefijo (`CBT`, `VEH`, etc.), nombre, ícono técnico, unidad sugerida y switch **`¿Es activo mantenible?`** (controla aparición en Mantenimiento y unidad de medidor `km` u `hrs`). | `2.0 h` |
| **3.3 Mantenimiento de Unidades de Medida y Marcas** | CRUDs ligeros `/catalogos/unidades` (`und`, `m`, `rollo`, `kit`, `caja`, `kg`, `gal`, `carrete`) y `/catalogos/marcas` (`Toyota`, `Megger`, `Prysmian`, `3M`, etc.) con estado activo/inactivo. | `1.5 h` |
| **3.4 Integración estilo Alegra en Alta/Edición de Artículo** | Actualizar `InventoryFormPage.tsx` y filtros de `InventoryListPage.tsx` para consumir catálogos dinámicos, agregando proveedor preferido y opción `+ Nueva marca / ubicación` sin perder el borrador. | `1.5 h` |

### Fase 4: Mantenimientos y Pantallas Operativas de Movimientos y Stock
**Duración estimada:** `7 – 8.5 h` (Día 4 — Tarde y Día 5 — Mañana)

| Tarea | Detalle técnico | Tiempo |
| :--- | :--- | :---: |
| **4.1 Mantenimiento de Proveedores** | Listado, ficha y formulario (`/catalogos/proveedores`, `/nuevo`, `/:id/editar`): nombre comercial, cédula jurídica, contacto, teléfono, correo y condición de pago. Alimenta **Entradas por Compra** y última compra en Inventario. | `2.5 h` |
| **4.2 Ajuste de Inventario / Conteo Físico** | Nueva pantalla `/inventario/ajustes/nuevo` + catálogo de **Motivos de Ajuste** (*Conteo físico*, *Merma / Daño*, *Sobrante de obra*, *Devolución a bodega*) con justificación auditable. | `2.5 h` |
| **4.3 Kardex en Ficha del Artículo + Alertas de Stock Bajo** | Enriquecer `InventoryDetailPage.tsx` con el **historial Kardex** del artículo + accesos directos `+ Entrada` / `+ Salida`, y filtro rápido de **"Bajo stock mínimo"** en `InventoryListPage.tsx`. | `2.5 h` |

### Fase 5: Mantenimientos para Taller / Activos y Pulido Final
**Duración estimada:** `5 – 6.5 h` (Día 5 — Tarde y Día 6)

| Tarea | Detalle técnico | Tiempo |
| :--- | :--- | :---: |
| **5.1 Mantenimiento de Talleres Externos y Tipos de Servicio** | CRUD `/catalogos/talleres` (*Autopits Liberia*, *Purdy Camiones*, *Laboratorio Óptico CR*) y `/catalogos/tipos-mantenimiento` (*Preventivo*, *Correctivo*, *Calibración*, *RTV / Dekra*). | `2.0 h` |
| **5.2 Conexión Mecánicos + Talleres + Próximo Mantenimiento** | En `MaintenanceFormPage.tsx`, selector combinado (**Mecánicos internos activos** + **Talleres externos**) y campo opcional de *Próximo servicio (km/hrs o fecha)* para semáforo de alerta. | `2.0 h` |
| **5.3 QA Mobile-First, Build y Verificación Docker** | Prueba completa en viewport móvil, `npm run build` limpio sin errores TypeScript y verificación del `Dockerfile` Nginx. | `1.5 h` |

---

## 4. Resumen Ejecutivo del Cronograma

| Fase | Entregable Principal | Esfuerzo | Acumulado |
| :--- | :--- | :---: | :---: |
| **Fase 1** | Modelo normalizado en `AppContext` + Hub de Catálogos | `4.5 h` | Día 1 |
| **Fase 2** | Roles/Permisos, Cuadrillas y Perfil de Usuario | `5.0 h` | Día 2 |
| **Fase 3** | Bodegas/Anaqueles, Familias, Unidades, Marcas + Alta estilo Alegra | `7.5 h` | Días 3–4 |
| **Fase 4** | Proveedores, Ajustes/Conteo Físico, Kardex por Artículo y Alertas | `8.0 h` | Días 4–5 |
| **Fase 5** | Talleres, Tipos de Servicio, Mecánicos vinculados y QA Móvil | `5.5 h` | Días 5–6 |
| **Total** | **10 Mantenimientos Maestros + 4 Pantallas Operativas nuevas** | **~30.5 h** | **5–6 días** |

---

## 5. Decisiones de Diseño a Definir Cuando se Retome

1. **Ubicación del acceso a Catálogos:**
   - *Opción A:* Mantener la cuadrícula `2×2` de `WorkspacePage.tsx` intacta y exponer **Catálogos** en el encabezado para Administradores + accesos contextuales por módulo.
   - *Opción B:* Agregar **Catálogos / Configuración** como tarjeta en el menú principal.
2. **Catálogo para Salidas de Inventario:** Definir si el destino de despacho se modela como **Cuadrillas / Frentes de Trabajo**, **Proyectos**, o un catálogo unificado de **Destinos de Despacho**.
3. **Priorización de alcance:** Definir si se aborda completo (~30.5 h) o un MVP de catálogos críticos (*Roles, Bodegas/Anaqueles, Familias, Proveedores y Kardex/Ajustes*).
