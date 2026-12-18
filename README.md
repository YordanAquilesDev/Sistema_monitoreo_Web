# Granja Monitoreo — Frontend

Interfaz web para la gestión de una granja avícola: galpones, lotes, gastos, pesajes, registros de mortalidad, plan de medicinas y un dashboard de indicadores.

Construida con **React 19 + Vite**. No usa router ni librería de estado: la navegación es un `useState` en `App.jsx` y cada módulo maneja su propia data contra la API.

---

## Requisitos

- Node.js 20 o superior
- Backend Spring Boot disponible en `http://localhost:8080` (contexto `/api/v1`)

## Instalación y uso

```bash
npm install
npm run dev      # servidor de desarrollo (http://localhost:5173)
npm run build    # build de producción en dist/
npm run preview  # sirve el build
npm run lint     # oxlint
```

## Configuración de la API

El cliente HTTP vive en `src/utils/apiServer.jsx` y toma la base de `VITE_API_URL`:

| Archivo | Valor |
| --- | --- |
| `.env.development` | `/api/v1` |
| `.env.production` | `/api/v1` |

En desarrollo, `vite.config.js` hace **proxy** de `/api` hacia `http://localhost:8080`, de modo que el navegador siempre habla con el mismo origen (sin CORS). En producción se espera que el backend sirva el frontend o que un reverse proxy resuelva `/api/v1`.

`apiServer(endpoint, { method, body, token, headers })`:

- Serializa el `body` a JSON automáticamente (salvo que ya sea string).
- Añade `Content-Type` solo cuando hay cuerpo y el verbo no es `GET`/`HEAD`.
- Devuelve el JSON (o texto) de la respuesta y lanza `Error` si el HTTP no es 2xx.

Las respuestas del backend siguen el formato `ApiResponse`:

```json
{ "success": true, "message": "…", "data": { } }
```

Los servicios por módulo (`galponeService.js`, `loteService.js`, `gastoService.js`) validan `success` y extraen `data`.

---

## Estructura

```
src/
├── App.jsx                  Shell + navegación por secciones
├── main.jsx                 Bootstrap de React
├── index.css                Variables y estilos globales
├── utils/
│   ├── apiServer.jsx        Cliente HTTP único
│   └── Header.jsx/.css      Barra de navegación
├── Main/
│   ├── Home/                Portada con contadores animados
│   ├── Galpones/            CRUD de galpones
│   │   ├── Galpones.jsx
│   │   ├── CardGalpon.jsx
│   │   └── galponeService.js
│   ├── Lotes/               Listado y detalle de lotes
│   │   ├── Lotes.jsx
│   │   ├── CardLote.jsx
│   │   ├── loteService.js
│   │   ├── General/         Ficha del lote + pestañas
│   │   ├── Gastos/          Gastos del lote
│   │   ├── Pesos/           Pesajes
│   │   ├── Registros/       Mortalidad / observaciones
│   │   └── Medicina/        Plan de vacunas/medicinas
│   └── Dashboard/           KPIs y gráfico de precios
└── design-system/           Componentes UI genéricos (sin uso actual)
```

---

## Módulos y funcionalidades

### Inicio (`Main/Home`)
Muestra tres contadores animados calculados desde `GET /galpones` y `GET /lotes`: galpones registrados, lotes y eficiencia. Los enlaces del hero navegan a las secciones.

### Galpones (`Main/Galpones`)
- Lista de tarjetas con capacidad, área, ventilación y estado.
- **Crear** y **editar** con un mismo modal (`POST` / `PUT`).
- **Activar / desactivar** con `PATCH /galpones/{id}/estado?estado={true|false}`.
- **Eliminar** con modal de confirmación (`DELETE`).
- Filtros por estado y búsqueda.

### Lotes (`Main/Lotes`)
- Listado con filtros Todos / Activos / Inactivos, KPIs de aves, muertes y totales.
- **Crear** y **editar** con un mismo modal (`POST` / `PUT`).
- **Activar / desactivar** el lote mediante `PUT /lotes/{id}` enviando el DTO completo con `estado` invertido. No se elimina ningún lote desde la UI: la baja es lógica por `estado`.
- Al editar se conservan `cantidad_actual`, `peso_actual`, `muertes` y `estado` del lote original.
- El selector de galpones deshabilita los galpones inactivos (salvo el ya asignado al lote en edición).
- Al hacer clic en una tarjeta se abre el detalle del lote.

### Detalle del lote (`Main/Lotes/General`)
Pestañas: **General**, **Gastos**, **Pesajes**, **Registros**, **Vacunas**, **Advertencias** y **Monitoreo**. Las dos últimas son placeholders informativos. Cada pestaña recibe `idLote` y un callback `onActualizado` para refrescar los totales del lote.

#### Gastos (`Main/Lotes/Gastos`)
- Lista los gastos del lote, con filtro por tipo y búsqueda.
- **Crear** y **editar** con un mismo modal (`POST` / `PUT`).
- Tipos: `ALIMENTO_INICIO`, `ALIMENTO_CRECIMIENTO`, `ALIMENTO_ENGORDE`, `TRANSPORTE`, `MEDICINA`.
- **No incluye eliminación**: el `DELETE` de gastos se retiró por decisión de negocio.

#### Pesajes (`Main/Lotes/Pesos`)
- Historial de pesos con evolución y métricas.
- Alta de pesaje con `POST /pesos` (`lote`, `fecha`, `peso_obtenido`, `observaciones`).
- Impide registrar dos pesajes el mismo día.

#### Registros (`Main/Lotes/Registros`)
- Historial de mortalidad y observaciones.
- Alta con `POST /lote/registros` (`id_lote`, `fecha`, `muertes`, `observaciones`).

#### Vacunas / Medicinas (`Main/Lotes/Medicina`)
- Plan de aplicaciones con porcentaje completado.
- Cambio de estado de una aplicación con `POST /aplicacion_medicina/{idAplicacion}/{estado}`.

### Dashboard (`Main/Dashboard`)
- KPIs agregados de galpones y lotes activos.
- Gráfico SVG de precio de mercado vs. costo de producción (sin librerías externas).
- Consulta `GET /precios_mercado?desde=…&hasta=…`.
- **Si el endpoint falla, genera una serie simulada** y muestra el aviso «Precios simulados» para no confundirla con datos reales.

---

## Contratos de API usados

| Módulo | Método y ruta | Uso |
| --- | --- | --- |
| Galpones | `GET /galpones` | listar |
| | `POST /galpones` | crear |
| | `PUT /galpones/{id}` | actualizar |
| | `PATCH /galpones/{id}/estado?estado=` | activar/desactivar |
| | `DELETE /galpones/{id}` | eliminar |
| Lotes | `GET /lotes` | listar |
| | `GET /lotes/{id}` | detalle |
| | `POST /lotes` | crear |
| | `PUT /lotes/{id}` | actualizar / cambiar estado |
| Gastos | `GET /gastos/{idLote}` | listar por lote |
| | `POST /gastos` | crear |
| | `PUT /gastos/{idGasto}` | actualizar |
| Pesajes | `GET /pesos/{idLote}` | listar por lote |
| | `POST /pesos` | crear |
| Registros | `GET /lote/registros/{idLote}` | listar por lote |
| | `POST /lote/registros` | crear |
| Medicinas | `GET /aplicacion_medicina/{idLote}` | listar por lote |
| | `POST /aplicacion_medicina/{idAplicacion}/{estado}` | cambiar estado |
| Precios | `GET /precios_mercado?desde=&hasta=` | serie del dashboard |

---

## Convenciones

- **IDs tolerantes**: los servicios exponen `idGalponDe`, `idLoteDe` e `idGastoDe` para aceptar `id_*` o `id` según lo devuelva el backend.
- **Fechas**: `fechaInputDesde()` normaliza `"YYYY-MM-DD"`, ISO completo o el arreglo `[año, mes, día]` que puede serializar Spring.
- **Estilos**: cada módulo tiene su `.css` propio; las variables globales están en `index.css`. La paleta base es verde (`--brand` / `--color-verde`) con estados en rojo.
- **Feedback**: toasts para éxito/error y modales con cierre por `Escape` y clic en el backdrop.

---

## Estado conocido y pendientes

- **Código sin uso** (no se importa desde ninguna parte):
  - `src/design-system/` completo (Badge, Button, Card, EmptyState, Input, Modal, PageHeader, Progress, Skeleton, Toast y sus CSS).
  - `src/Main/Dashboard/PrecioPolloChart.jsx` + `PrecioPolloChart.css` (duplicado del gráfico que ya está implementado en `Dashboard.jsx`).
  - `src/Main/Dashboard/PreciosPolloApi.js` (capa de datos huérfana; además el import comentado en `PrecioPolloChart.jsx` usa un nombre de archivo con distinta capitalización).
- **Warnings de lint** (`react(set-state-in-effect)`): varios módulos llaman a `setState` al inicio de un efecto de carga. Funciona, pero puede provocar renders en cascada; se puede migrar a estados derivados o a una capa de datos.
- **`POST /lote/registros`** envía el campo `id_regitro` (con la errata). Confirmar con el backend si el DTO espera `id_registro`; hoy se envía `0` porque el id lo genera el servidor.
- Las pestañas **Advertencias** y **Monitoreo** aún no tienen implementación.
