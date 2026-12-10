/*
 * Capa de datos del gráfico de precios del pollo.
 * Todo lo que toca la API vive aquí, así el componente no cambia cuando
 * conectes el backend real.
 *
 * CONTRATO que debe cumplir tu backend (mismo estilo que el resto de la API):
 *
 *   GET  /api/v1/precios_mercado?desde=2026-01-01&hasta=2026-12-03
 *        -> 200 ApiResponse<List<PrecioMercadoDTO>>
 *
 *   POST /api/v1/precios_mercado          (carga diaria de precios)
 *        body: PrecioMercadoDTO
 *        -> 201 ApiResponse<PrecioMercadoDTO>
 *
 *   PrecioMercadoDTO:
 *        { "fecha": "2026-12-03", "precio_kg": 5.30, "fuente": "SENASA" }
 */

export const API_URL = "http://localhost:8080/api/v1";
export const RUTA_PRECIOS = "/precios_mercado";

// Costo por kilo que se usa si no hay lotes activos con peso y costo cargados.
export const COSTO_PRUEBA = 4.5;

// Precio de "hoy" que debe mostrar la simulación (el ejemplo de tu granjero).
const PRECIO_HOY_PRUEBA = 5.3;

/* ---------- Utilidades ---------- */

const dos = (n) => String(n).padStart(2, "0");

/** Fecha local de hoy como YYYY-MM-DD (evita el desfase de UTC en Lima). */
export function hoyISO() {
  const d = new Date();
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

async function pedir(ruta, opciones) {
  const res = await fetch(`${API_URL}${ruta}`, opciones);
  const cuerpo = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(cuerpo?.message || `Error ${res.status} en ${ruta}`);
  }
  return cuerpo && !Array.isArray(cuerpo) && "success" in cuerpo ? cuerpo.data : cuerpo;
}

/* ---------- Precios de mercado ---------- */

function normalizar(lista) {
  return (lista ?? [])
    .map((p) => ({
      fecha: String(p.fecha).slice(0, 10),
      precio: Number(p.precio_kg),
      fuente: p.fuente,
    }))
    .filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.fecha) && Number.isFinite(p.precio))
    .sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
}

/*
 * Simulación: curva diaria de precio de pollo vivo en soles por kilo.
 * Los anclajes (uno por mes, a mitad de mes) siguen el rango que reportó la prensa
 * en 2026: mínimo a mediados de junio y salto fuerte en julio. Es una simulación,
 * no un dato oficial.
 */
const ANCLAJES = [5.4, 5.0, 4.4, 4.6, 4.2, 3.7, 6.9, 6.2, 5.4, 5.0, 5.1, 5.3];

function mulberry32(semilla) {
  let a = semilla;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generarPreciosSimulados(desde, hasta) {
  const azar = mulberry32(2026); // semilla fija: la curva no cambia entre renders
  const DIA = 86400000;
  const inicio = Date.parse(`${desde}T00:00:00Z`);
  const fin = Date.parse(`${hasta}T00:00:00Z`);
  const salida = [];
  let ruido = 0;

  for (let t = inicio; t <= fin; t += DIA) {
    const d = new Date(t);
    const mes = d.getUTCMonth();
    const diasMes = new Date(Date.UTC(d.getUTCFullYear(), mes + 1, 0)).getUTCDate();
    const pos = mes + (d.getUTCDate() - 0.5) / diasMes - 0.5; // posición entre anclajes
    const i = Math.min(Math.max(Math.floor(pos), 0), 10);
    const u = Math.min(Math.max(pos - i, 0), 1);
    const suave = (1 - Math.cos(Math.PI * u)) / 2;
    const base = ANCLAJES[i] * (1 - suave) + ANCLAJES[i + 1] * suave;

    ruido = 0.8 * ruido + (azar() - 0.5) * 0.3;
    const precio = Math.min(Math.max(base + ruido, 3.2), 8);
    salida.push({ fecha: d.toISOString().slice(0, 10), precio, fuente: "Simulado" });
  }

  // Ajuste suave en los últimos 21 días para que "hoy" quede en el precio de prueba.
  const cola = Math.min(21, salida.length);
  if (cola > 0) {
    const delta = PRECIO_HOY_PRUEBA - salida[salida.length - 1].precio;
    for (let k = 0; k < cola; k++) {
      salida[salida.length - cola + k].precio += (delta * (k + 1)) / cola;
    }
  }
  return salida.map((p) => ({ ...p, precio: Math.round(p.precio * 100) / 100 }));
}

/**
 * modo "auto": intenta la API y, si falla o viene vacía, usa la simulación.
 * modo "api": solo la API (lanza el error si falla).
 * modo "simulado": solo la simulación.
 */
export async function obtenerPreciosMercado({ desde, hasta, modo = "auto" }) {
  if (modo !== "simulado") {
    try {
      const datos = await pedir(`${RUTA_PRECIOS}?desde=${desde}&hasta=${hasta}`);
      const precios = normalizar(datos);
      if (precios.length > 0 || modo === "api") return { precios, simulado: false };
    } catch (e) {
      if (modo === "api") throw e;
    }
  }
  return { precios: generarPreciosSimulados(desde, hasta), simulado: true };
}

/* ---------- Costos de los lotes ---------- */

export async function obtenerLotesActivos() {
  const lotes = await pedir("/lotes");
  return (lotes ?? []).filter((l) => l.estado);
}

/**
 * Costo por kilo vivo de un lote: costo de producción acumulado ÷ kilos vivos actuales
 * (cantidad_actual × peso_actual). Devuelve null si falta alguno de esos datos.
 */
export function costoPorKgDeLote(lote) {
  const kg = (lote.cantidad_actual ?? 0) * (lote.peso_actual ?? 0);
  const costo = lote.costo_produccion ?? 0;
  return kg > 0 && costo > 0 ? costo / kg : null;
}