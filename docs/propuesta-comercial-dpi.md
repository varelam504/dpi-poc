# Propuesta Técnica y Comercial
## Sistema Web de Control de Inventario, Kardex y Mantenimiento de Activos

- **Preparado para:** Gerencia General — **Desarrollo de Proyectos Industriales S.A. (DPI)**
- **Preparado por:** `[Tu Nombre / Marca Comercial]` — Ingeniería de Software & Infraestructura Cloud (DevOps / SRE)
- **Fecha:** Diciembre 2026
- **Vigencia de la oferta:** 30 días naturales

---

## 1. Resumen Ejecutivo

**Desarrollo de Proyectos Industriales S.A. (DPI)** maneja diariamente materiales eléctricos de alto valor (cables de baja y media tensión, fibra óptica, tableros, ferretería especializada) junto con una flota crítica de vehículos, maquinaria e instrumentación técnica que requiere control de ubicación, trazabilidad de entradas/salidas y seguimiento puntual de mantenimiento y calibración.

La presente propuesta plantea la implementación **llave en mano** de una plataforma web **Mobile-First**, diseñada específicamente para la operación real de DPI en bodega, patio, taller y oficina:

1. **Riesgo cero de diseño:** Ya se cuenta con una **Prueba de Concepto (PoC) funcional** adaptada a las familias y equipos de DPI, lo que permite validar pantallas y flujos reales en teléfono móvil desde el día uno.
2. **Simplicidad operativa en campo:** Interfaz limpia, de alto contraste y operable con una mano desde el navegador del celular o computadora, sin pantallas saturadas ni curvas largas de aprendizaje.
3. **Propiedad y cero licencias por usuario:** A diferencia de un ERP alquilado, DPI no paga mensualidades por cada nuevo bodeguero, mecánico o administrativo que necesite acceso al sistema.

---

## 2. Alcance Funcional Incluido (Fase 1 — MVP Productivo)

### 2.1 Seguridad, Usuarios y Catálogos Maestros Administrables
- Autenticación mediante **número de cédula** y contraseña cifrada.
- Administración de usuarios (altas, edición e inactivación lógica) y control de acceso por **Roles** (*Administrador, Administrativa, Operativo de Bodega, Mecánico, Operativo de Campo*).
- **Mantenimientos (Catálogos) autogestionables por DPI:**
  - **Bodegas y Ubicaciones Internas** (bodegas, galerones, contenedores, anaqueles, gavetas y bahías).
  - **Familias de Artículos** (prefijo automático `DPI-[FAM]-[NNN]`, ícono técnico y definición de si es material consumible o activo mantenible).
  - **Unidades de Medida y Marcas.**
  - **Proveedores** (para compras y trazabilidad de facturas).
  - **Destinos de Despacho / Cuadrillas** (para salidas de bodega).
  - **Talleres / Laboratorios Externos y Tipos de Servicio.**

### 2.2 Módulo de Inventario, Escáner Móvil y Kardex Auditable
- **Búsqueda guiada rápida:** Filtro por Bodega, Familia y búsqueda instantánea por código, nombre, marca, serie o placa.
- **Escáner con cámara del teléfono:** Lectura de códigos de barras/QR desde el navegador móvil para abrir fichas o cargar líneas de movimiento rápidamente.
- **Ficha técnica integral:** Código único validado contra duplicados, ubicación física exacta, stock actual, stock mínimo de alerta, precio de referencia de última compra y especificaciones técnicas.
- **Movimientos Maestro-Detalle (Kardex):**
  - **Entradas por Compra:** Encabezado con proveedor y N° de factura/orden, detalle de líneas que suman stock y actualizan costo/factura de referencia.
  - **Salidas de Bodega:** Despacho a cuadrilla o destino con bloqueo automático por stock insuficiente.
  - **Ajustes / Conteo Físico:** Registro auditable de diferencias de inventario, mermas o devoluciones con motivo obligatorio y usuario responsable.
  - **Historial Kardex por artículo** consultable directamente desde su ficha.

### 2.3 Módulo de Mantenimiento (Vehículos, Maquinaria y Herramientas)
- **Integración nativa con Inventario:** Todo vehículo, equipo o herramienta dado de alta como activo en Inventario queda disponible automáticamente en Mantenimiento (sin doble registro).
- Control de **kilometraje (km)** u **horómetro (hrs)** actual, ubicación en patio/bodega y estado operativo (*Disponible, En taller, Fuera de servicio*).
- Bitácora histórica de mantenimientos (*Preventivo, Correctivo, Calibración / Inspección*), taller o mecánico ejecutor y costos asociados por equipo.

### 2.4 Arquitectura Backend, Infraestructura Cloud y Puesta en Marcha
- **Backend y Base de Datos Empresarial:** API REST en **Java (Quarkus)** sobre base de datos relacional **PostgreSQL**, desplegada en contenedores Docker con servidor web Nginx.
- **Seguridad y Continuidad Operativa (SRE):** Certificado de seguridad HTTPS/SSL, variables seguras y configuración de **respaldos automáticos diarios** de la base de datos.
- **Carga inicial y arranque asistido:** Importación inicial del catálogo actual de DPI (a partir de plantilla Excel estandarizada), sesión práctica de capacitación por rol y **30 días naturales de garantía** sobre cualquier defecto de programación tras la salida a vivo.

---

## 3. Límites del Alcance y Exclusiones (Fase 1)

Para garantizar un presupuesto controlado y una entrega puntual en **9 semanas**, los siguientes rubros **no están incluidos** en esta primera fase (pueden cotizarse como módulos evolutivos posteriores):

1. Facturación electrónica ante el Ministerio de Hacienda, contabilidad general, cuentas por pagar o planillas.
2. Integraciones con sistemas bancarios, ERPs externos o APIs de terceros no especificadas en el punto 2.
3. Publicación de aplicaciones nativas en Apple App Store o Google Play Store *(el sistema opera como aplicación web responsiva accesible desde cualquier navegador en Android, iOS y PC)*.
4. Suministro de hardware físico (teléfonos, tabletas, impresoras térmicas de etiquetas o lectores infrarrojos dedicados). *Nota: los campos de código quedan preparados para aceptar lectores láser USB/Bluetooth en modo teclado en el futuro.*
5. Módulo avanzado de reportería gerencial y exportación masiva (previsto para Fase 2).

> **Gestión de cambios:** Cualquier funcionalidad adicional solicitada durante el proyecto que no esté descrita en la Sección 2 se registrará para una **Fase 2** o mediante orden de cambio aprobada por ambas partes, evitando retrasar la puesta en producción.

---

## 4. Cronograma Estimado de Ejecución (9 Semanas)

| Etapa | Semanas | Actividades Principales |
| :--- | :---: | :--- |
| **Etapa 1: Base y Catálogos** | Sem. 1 – 2 | Cierre de catálogos definitivos con DPI, modelado PostgreSQL, seguridad por roles y servidor de pruebas. |
| **Etapa 2: Inventario y Kardex** | Sem. 3 – 5 | Desarrollo de catálogos maestros, fichas de inventario, escáner móvil, entradas, salidas, ajustes y Kardex. |
| **Etapa 3: Mantenimiento y Staging** | Sem. 6 – 7 | Integración del módulo de taller/activos y publicación completa en **Ambiente de Pruebas** para validación de DPI. |
| **Etapa 4: Carga y Salida a Vivo** | Sem. 8 – 9 | Importación de plantilla Excel inicial entregada por DPI, ajustes de validación, capacitación y **Salida a Producción**. |

---

## 5. Inversión y Forma de Pago

### 5.1 Desglose de Inversión (Implementación Llave en Mano)

| # | Componente / Entregable | Valor (USD) |
| :---: | :--- | :---: |
| 1 | Diseño UX Mobile-First, Arquitectura y Prototipo Funcional DPI | $1,400 |
| 2 | Base de Datos PostgreSQL, Seguridad por Roles y Catálogos Maestros | $1,400 |
| 3 | Módulo de Inventario, Escáner Móvil, Movimientos y Kardex Auditable | $2,100 |
| 4 | Módulo de Control de Mantenimiento de Flota, Maquinaria y Herramientas | $1,300 |
| 5 | Infraestructura Cloud Productiva, SSL y Respaldos Automatizados (SRE) | $800 |
| 6 | Importación de Inventario Inicial (plantilla Excel), Capacitación y Garantía | $700 |
| | **Subtotal del Proyecto** | **$7,700 USD** |
| | *Bonificación especial por Prototipo Funcional (PoC) ya adelantado* | *-$500 USD* |
| | **INVERSIÓN TOTAL FASE 1 (Llave en Mano)** | **$7,200 USD** |

*(Montos expresados en dólares estadounidenses, más IVA de ley según corresponda en facturación electrónica de Costa Rica).*

### 5.2 Hitos de Pago

- **Hito 1 — 30% al aprobar la propuesta ($2,160 USD):** Arranque formal del proyecto, aprovisionamiento de ambientes y cierre de estructura de catálogos.
- **Hito 2 — 40% contra entrega en Ambiente de Pruebas / Staging ($2,880 USD):** Sistema funcional accesible en línea para pruebas operativas de Inventario, Movimientos, Usuarios y Mantenimiento (Semana 7).
- **Hito 3 — 30% contra Salida a Producción y Capacitación ($2,160 USD):** Puesta en vivo oficial con usuarios reales y datos iniciales importados (Semana 9). *Nota: Si el sistema técnico está listo para producción y la entrega del archivo Excel por parte del cliente demora más de 10 días hábiles, se habilita la recepción técnica y carga asistida posterior.*

---

## 6. Servicio Mensual Post-Producción (Hosting Gestionado SRE y Soporte)

A partir de la salida a producción, se ofrece el plan integral de operación continua para que DPI no tenga que administrar servidores ni preocuparse por respaldos o caídas:

- **Inversión mensual:** **$180 USD / mes** *(sin cobro adicional por cantidad de usuarios)*
- **Incluye:**
  - Servidor Cloud dedicado en producción, dominio/subdominio y renovación automática de certificados HTTPS/SSL.
  - **Respaldos automáticos diarios** de la base de datos PostgreSQL en almacenamiento externo con política de retención y pruebas de restauración.
  - Monitoreo de disponibilidad, parches de seguridad del sistema operativo y contenedores.
  - Hasta **3 horas mensuales** (no acumulables) de soporte funcional, atención de consultas o ajustes menores de interfaz.

---

## 7. Evolución Futura Opcional (Fase 2+)

Una vez estabilizada la operación diaria de la Fase 1, la arquitectura queda preparada para incorporar módulos opcionales bajo cotización independiente:

- **Módulo de Reportes Gerenciales:** Valorización de inventario por bodega/familia, rotación de materiales y costos acumulados de mantenimiento exportables a PDF/Excel.
- **Asistente IA de Recepción de Compras:** Lectura automática de PDFs o fotografías de facturas de proveedores para precargar entradas de inventario en segundos sin digitación manual.
- **Etiquetado y Escáner Infrarrojo Industrial:** Generación de etiquetas imprimibles `DPI-[FAM]-[NNN]` e integración rápida con pistolas lectoras inalámbricas en bodega.

---

## 8. Aceptación de la Propuesta

| Por Desarrollo de Proyectos Industriales S.A. (DPI) | Por el Proveedor / Consultor |
| :--- | :--- |
| Nombre: _______________________________ | Nombre: `[Tu Nombre Completo]` |
| Cargo: ________________________________ | Cédula / ID: `[Tu Cédula]` |
| Firma y Fecha: _________________________ | Firma y Fecha: _________________________ |
