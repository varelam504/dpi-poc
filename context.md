# Contexto Actualizado del Proyecto: PoC Sistema de Inventario y Mantenimiento — DPI

Actúa como un desarrollador frontend senior y diseñador de Artículo. Estoy desarrollando una Prueba de Concepto (PoC) funcional, mobile-first y sin backend para **Desarrollo de Proyectos Industriales S.A. (DPI)**, empresa costarricense de construcción y montaje electromecánico (energías renovables, líneas eléctricas, fibra óptica, tableros de control y obras civiles).

Si te adjunto el código base exportado del prototipo, úsalo como punto de partida para modularizarlo, pulirlo o prepararlo para despliegue; si no, respeta estrictamente estas definiciones.

## 1. Perfil técnico y restricciones de arquitectura
- **Mi perfil:** Ingeniero DevOps / SRE; no hago frontend desde AngularJS (2017). Busco un código limpio, modular pero simple y con la menor curva de aprendizaje posible.
- **Estado actual (PoC):** 100% frontend con datos quemados (mocked) en memoria / JSON local. **Sin backend ni base de datos** por ahora.
- **Fase futura (solo referencia, NO implementar):** Backend en Java (Quarkus) + PostgreSQL y lectura real con escáner infrarrojo / código de barras.

## 2. Principios de diseño (UI/UX)
- **Estética:** Inspirada en Dieter Rams y Jony Ive ("menos es más"). Superficies limpias, alto contraste, **botones redondeados**, **fuentes grandes** y cero ruido visual ni textos explicativos innecesarios.
- **Mobile-first:** Pensado para usarse con el pulgar desde el navegador del teléfono en bodega o patio.
- **Pantallas sin sobrecarga:** Nunca mostrar formularios de creación/edición encima de listados. Separar siempre la vista de consulta de la vista de registro o edición.

## 3. Flujo y módulos de la PoC

### A. Login (Simple y prellenado)
- Mantener diseño limpio y proporcionado.
- Autenticación por **número de cédula** (o usuario) y contraseña.
- Campos **prellenados por defecto** con el usuario Administrador (**Manuel Quesada**) para entrar de inmediato con un toque en la PoC.
- **No** incluir botones de "perfiles de acceso rápido".

### B. Workspace (Menú principal en 2 columnas)
- Al iniciar sesión se muestra una cuadrícula simétrica de **2×2 tarjetas grandes y llamativas**:
  1. **Inventario** (activo)
  2. **Mantenimiento** (activo)
  3. **Control de Usuarios** (activo)
  4. **Reportes** (marcado únicamente como *Próximamente*, sin banners ni textos largos de fase 2).
- **No** incluir módulo de "Traslados".

### C. Inventario (y alta de activos)
- **Búsqueda guiada (sin caja de búsqueda única ambigua):**
  - Dos selectores desplegables limpios (en lugar de filas largas de botones/chips): **Bodega / Ubicación** y **Familia**.
  - Un campo de búsqueda simple dentro de esa selección.
  - Botón protagonista de **Escáner con cámara** (simulación de lectura de código de barras que detecte un Artículo de ejemplo y abra su ficha).
- **Ficha técnica del Artículo:**
  - Código único (`DPI-[FAMILIA]-[NNN]`), fotografía o ícono técnico, estado de stock, ubicación física exacta (bodega, patio, anaquel/gaveta), precio estimado de última factura y **ficha técnica** (especificaciones, marca, serie/calibre).
- **Alta integrada de activos:**
  - Los vehículos, maquinaria y herramientas se dan de alta **directamente desde Inventario** (con su ficha técnica).
  - Formulario de registro/edición en pantalla independiente (sin mostrar la lista del inventario debajo).
  - Validación visual para evitar códigos duplicados.

### D. Mantenimiento (Vehículos, Equipo y Herramienta)
- **Integración directa con Inventario:** Toma automáticamente los vehículos, maquinaria y herramientas registrados en Inventario (no tiene un alta paralela de activos).
- Al entrar a un activo (ej. Toyota Hilux, camión, herramienta eléctrica), se ve su ficha técnica, **ubicación actual en patio o bodega** (no amarrado a proyectos), kilometraje/horómetro, historial de reparaciones y el botón para **"+ Registrar mantenimiento"** dentro de la ficha del activo.
- **Campos excluidos:** No mostrar campo "Asignado a", ni proyectos, ni banners o notas en pantalla explicando reglas de permisos.
- (Contexto de negocio para futuras fases: este módulo lo operan 2 mecánicos y lo administra Gerencia).

### E. Control de Usuarios
- Alta, edición y baja de usuarios del sistema (cédula, nombre, rol, estado).
- **Sin campo de "Sede"**.
- Usuarios iniciales quemados:
  - **Manuel Quesada** — Rol: *Administrador* (usuario por defecto en el login).
  - **Keylin Matarrita** — Rol: *Administrativa*.

## 4. Datos iniciales sugeridos (Mock)
Incluir ~15 ítems variados de DPI:
- **Materiales eléctricos e instrumentación:** Cables Baja Tensión (`DPI-CBT`), Cables Alta/Media Tensión (`DPI-CAT`), Ferretería y Canalizaciones (`DPI-FER`), Fibra Óptica (`DPI-FOB`), Tierra y Pararrayos (`DPI-TIE`), Tableros y Control (`DPI-TAB`), Instrumentación (`DPI-INS`).
- **Activos mantenibles (visibles también en Mantenimiento):** al menos 3–4 vehículos/equipos/herramientas (ej. Toyota Hilux, Camión grúa/plataforma, Fusionadora de fibra óptica o Equipo de pruebas eléctricas) dados de alta en Inventario con placa/serie, kilometraje y ubicación en Patio o Bodega.

## 5. Entregables técnicos que necesito ahora
1. Estructura de proyecto limpia y fácil de mantener.
2. Comandos exactos para correrlo localmente y probarlo desde mi teléfono en la misma red Wi-Fi.
3. Un `Dockerfile` ligero basado en Nginx para desplegarlo en un Droplet de DigitalOcean.

## Fecha: 20261216
Agregué  este video de Youtube de referencia https://www.youtube.com/watch?v=2AVz6wwjrm4, es de un sistema que se llama Alegra y muestra más o menos el flujo del inventario, considéralo puede ser útil para tomar la idea de crear un nuevo elemento