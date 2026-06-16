# SyncBridge — Amazon → Mercado Libre Automation (Prototipo visual B2B)

Prototipo visual **ultra premium** de una plataforma SaaS enterprise que automatiza la
**extracción, gestión, publicación y sincronización** de productos desde **Amazon** hacia
**Mercado Libre**.

> ⚠️ **100% visual / mock.** No hay backend ni integración real con Amazon, Mercado Libre ni
> ningún servicio externo. Todos los datos están simulados y todos los botones navegan a vistas
> reales del prototipo.

## Stack
- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** (design system propio, sin librerías de UI)
- Gráficos en **SVG puro** (sin dependencias externas)
- ~1.000 productos mock generados de forma determinística

## Cómo correr

```bash
npm install
npm run dev      # http://localhost:3000
# o build de producción:
npm run build && npm start
```

## Mapa de vistas (27 rutas)

| Módulo | Rutas |
|---|---|
| **Dashboard** | `/` |
| **Productos** | `/productos`, `/productos/[id]`, `/productos/[id]/editar`, `/productos/[id]/historial` |
| **Precios y stock** | `/precios` |
| **Importación Amazon** | `/importacion`, `/importacion/nueva`, `/importacion/progreso`, `/importacion/resultados`, `/importacion/logs` |
| **Mercado Libre** | `/mercadolibre`, `/mercadolibre/crear` (wizard 6 pasos), `/mercadolibre/[id]`, `/mercadolibre/errores` |
| **Sincronización** | `/sincronizacion`, `/sincronizacion/historial`, `/sincronizacion/[id]`, `/sincronizacion/logs` |
| **Finanzas** | `/finanzas` |
| **Ventas** | `/ventas`, `/ventas/[id]` |
| **Reportes** | `/reportes` |
| **Alertas** | `/alertas`, `/alertas/[id]` |
| **Configuración** | `/configuracion/general`, `/marketplaces`, `/reglas`, `/usuarios`, `/auditoria` |
| **Logs y actividad** | `/logs` |

## Flujos demostrables
- **Importación animada**: `/importacion/nueva` → `Iniciar extracción` → `/importacion/progreso` (barra y contadores en vivo) → `/importacion/resultados`.
- **Wizard de publicación** Amazon→ML en 6 pasos con vista previa estilo Mercado Libre y confirmación simulada.
- **Sincronización manual** con progreso simulado, historial, detalle por etapas y logs tipo terminal.
- **Centro de alertas** con "Marcar como resuelta" interactivo (estado local).
- **Dashboard financiero** con KPIs, rentabilidad por país/categoría y rankings.

## Estructura
```
app/(app)/        → páginas (comparten AppShell: sidebar + topbar)
components/        → Sidebar, Topbar, ui (KPIs, Card, Badge…), Charts (SVG), Icons
lib/mock/data.ts  → generador determinístico de productos, publicaciones, ventas, syncs, alertas, logs, usuarios
lib/format.ts     → helpers de formato (moneda, fechas, %)
CONVENTIONS.md    → convenciones del design system
```
