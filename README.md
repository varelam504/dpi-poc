# DPI · PoC Sistema de Inventario y Mantenimiento

Prueba de concepto mobile-first para **Desarrollo de Proyectos Industriales S.A. (DPI)** construida con **Vite + React 19 + TypeScript + Tailwind CSS v4 + Lucide Icons**.

## Estructura del proyecto

```text
src/
├── types/index.ts            # Modelos TypeScript (Inventario, Activos, Mantenimiento, Usuarios)
├── data/mockData.ts          # Familias, bodegas/patios y ~16 ítems iniciales quemados de DPI
├── context/AppContext.tsx    # Estado + persistencia en localStorage (punto único para conectar Quarkus en Fase 2)
├── utils/format.ts           # Formateo en colones (₡ es-CR), badges de stock y generador de códigos DPI
├── components/
│   ├── AppLayout.tsx         # Shell mobile-first, barra superior y pie de página
│   └── TechnicalIcon.tsx     # Íconos vectoriales técnicos por familia
└── pages/
    ├── LoginPage.tsx             # Login prellenado (Manuel Quesada · Administrador)
    ├── WorkspacePage.tsx         # Menú principal simétrico 2×2
    ├── InventoryListPage.tsx     # Búsqueda guiada (Bodega + Familia + Texto) + CTA de escáner
    ├── ScannerPage.tsx           # Simulador de cámara + lectura manual / pistola infrarroja
    ├── InventoryDetailPage.tsx   # Ficha técnica + ajuste rápido de existencias (+/-)
    ├── InventoryFormPage.tsx     # Alta / edición en pantalla independiente con validación de código único
    ├── MaintenanceListPage.tsx   # Activos tomados directamente desde Inventario
    ├── MaintenanceDetailPage.tsx # Ficha de mantenimiento e historial de reparaciones
    ├── MaintenanceFormPage.tsx   # Registro de mantenimiento en pantalla independiente
    ├── UsersListPage.tsx         # Control de usuarios (sin campo Sede)
    └── UserFormPage.tsx          # Alta / edición de usuario en pantalla independiente
```

## 1. Correr localmente y probar desde el teléfono (misma red Wi-Fi)

```bash
npm install
npm run dev
```

`vite.config.ts` ya expone `host: true` en el puerto `5173`. En la terminal verás una salida como:

```text
  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.XX:5173/
```

Abre la URL de **Network** (`http://<IP-DE-TU-MAC>:5173`) en el navegador de tu teléfono conectado a la misma red Wi-Fi.
*(Para consultar tu IP local en macOS también puedes correr `ipconfig getifaddr en0`).*

## 2. Compilar para producción

```bash
npm run build
npm run preview
```

## 3. Despliegue con Docker + Nginx (DigitalOcean Droplet)

Construir la imagen multi-stage ligera (`nginx:1.27-alpine`):

```bash
docker build -t dpi-inventory-poc:latest .
```

Correr el contenedor en el Droplet (por ejemplo en el puerto `80` o detrás de un reverse proxy en `8080`):

```bash
docker run -d \
  --name dpi-inventory \
  --restart unless-stopped \
  -p 80:80 \
  dpi-inventory-poc:latest
```

Verificar salud del contenedor:

```bash
curl -fsS http://localhost/healthz
```
