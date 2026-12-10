import { useCallback, useEffect, useRef, useState } from "react";
import { apiServer } from "../../utils/apiServer.jsx";
/*
import {
  COSTO_PRUEBA,
  RUTA_PRECIOS,
  costoPorKgDeLote,
  hoyISO,
  obtenerLotesActivos,
  obtenerPreciosMercado,
} from "./preciosPolloApi.js";
 */// eso es obsolte usa apiserver es la funcion de comunicacion con la api y sus request y repsonse

import "./PrecioPolloChart.css";

/*
 * Gráficos del precio del pollo frente al costo de producción.
 * Sin librerías: todo es SVG, así que basta con copiar los archivos.
 *
 * Uso:   <PrecioPolloChart />
 * Props (opcionales):
 *   modo        "auto" (por defecto) | "api" | "simulado"
 *   costoPorKg  número; fuerza un costo en vez de calcularlo desde los lotes
 */

const DIA = 86400000;
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const RANGOS = [
  { id: "anio", etiqueta: "Año", dias: 366 },
  { id: "6m", etiqueta: "6 meses", dias: 183 },
  { id: "3m", etiqueta: "3 meses", dias: 92 },
  { id: "30d", etiqueta: "30 días", dias: 30 },
];

/* ---------- Utilidades ---------- */

const aTiempo = (fecha) => Date.parse(`${fecha}T00:00:00Z`);
const fechaCorta = (t) => {
  const d = new Date(t);
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`;
};
const fechaLarga = (t) => `${fechaCorta(t)} ${new Date(t).getUTCFullYear()}`;
const soles = (n) => `S/ ${n.toFixed(2)}`;
const conSigno = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(2)}`;

function ticksBonitos(min, max, cantidad) {
  const aprox = (max - min || 1) / cantidad;
  const magnitud = 10 ** Math.floor(Math.log10(aprox));
  const paso = [1, 2, 5, 10].map((f) => f * magnitud).find((p) => p >= aprox);
  const ticks = [];
  for (let v = Math.ceil(min / paso) * paso; v <= max + 1e-9; v += paso) {
    ticks.push(Number(v.toFixed(6)));
  }
  ticks.decimales = paso < 0.1 ? 2 : 1;
  return ticks;
}

function marcasX(t0, t1, ancho) {
  if ((t1 - t0) / DIA > 100) {
    const inicio = new Date(t0);
    let t = Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth(), 1);
    if (t < t0) t = Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + 1, 1);
    const marcas = [];
    while (t <= t1) {
      marcas.push({ t, texto: MESES[new Date(t).getUTCMonth()] });
      const d = new Date(t);
      t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
    }
    const salto = Math.ceil(34 / (ancho / Math.max(marcas.length, 1)));
    return marcas.filter((_, i) => i % salto === 0);
  }
  return Array.from({ length: 5 }, (_, i) => {
    const t = t0 + ((t1 - t0) * i) / 4;
    return { t, texto: fechaCorta(t) };
  });
}

function masCercano(puntos, t) {
  let lo = 0;
  let hi = puntos.length - 1;
  while (hi - lo > 1) {
    const medio = (lo + hi) >> 1;
    if (puntos[medio].t < t) lo = medio;
    else hi = medio;
  }
  return Math.abs(puntos[lo].t - t) <= Math.abs(puntos[hi].t - t) ? lo : hi;
}

function agruparMargenes(puntos, costo, porSemana) {
  const grupos = new Map();
  for (const p of puntos) {
    const d = new Date(p.t);
    let clave;
    let etiqueta;
    if (porSemana) {
      clave = p.t - ((d.getUTCDay() + 6) % 7) * DIA; // lunes de esa semana
      etiqueta = fechaCorta(clave);
    } else {
      clave = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
      etiqueta = MESES[d.getUTCMonth()];
    }
    const g = grupos.get(clave) ?? { clave, etiqueta, suma: 0, n: 0 };
    g.suma += p.precio - costo;
    g.n += 1;
    grupos.set(clave, g);
  }
  return [...grupos.values()]
    .sort((a, b) => a.clave - b.clave)
    .map((g) => ({ ...g, margen: g.suma / g.n }));
}

const margenesDe = (ancho) => ({ t: 20, r: ancho < 560 ? 56 : 76, b: 30, l: 46 });

function useAncho(ref) {
  const [ancho, setAncho] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setAncho(Math.round(el.clientWidth));
    const observador = new ResizeObserver(([e]) => setAncho(Math.round(e.contentRect.width)));
    observador.observe(el);
    return () => observador.disconnect();
  }, [ref]);
  return ancho;
}

/* ---------- Gráfico 1: precio de mercado frente al costo ---------- */

function GraficoPrecio({ puntos, costo, lotes, ancho }) {
  const idClip = useRef(`ppc-${Math.random().toString(36).slice(2, 8)}`).current;
  const [activo, setActivo] = useState(null);

  const alto = ancho < 560 ? 280 : 360;
  const m = margenesDe(ancho);
  const w = Math.max(ancho - m.l - m.r, 10);
  const h = alto - m.t - m.b;

  const t0 = puntos[0].t;
  const t1 = puntos[puntos.length - 1].t;
  const valores = [...puntos.map((p) => p.precio), costo, ...lotes.map((l) => l.costo)];
  let vmin = Math.min(...valores);
  let vmax = Math.max(...valores);
  const relleno = (vmax - vmin) * 0.1 || 0.5;
  vmin = Math.max(0, vmin - relleno);
  vmax += relleno;

  const x = (t) => m.l + (t1 === t0 ? 0.5 : (t - t0) / (t1 - t0)) * w;
  const y = (v) => m.t + (1 - (v - vmin) / (vmax - vmin)) * h;
  const yCosto = y(costo);

  const linea = puntos.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.precio).toFixed(1)}`);
  const lineaD = linea.join(" ");
  const areaD = `M${x(t0).toFixed(1)},${yCosto.toFixed(1)} ${linea
    .map((s) => s.replace(/^M/, "L"))
    .join(" ")} L${x(t1).toFixed(1)},${yCosto.toFixed(1)} Z`;

  const ultimo = puntos[puntos.length - 1];
  const iMax = puntos.reduce((a, p, i) => (p.precio > puntos[a].precio ? i : a), 0);
  const iMin = puntos.reduce((a, p, i) => (p.precio < puntos[a].precio ? i : a), 0);
  const margenHoy = ultimo.precio - costo;

  // Etiquetas del margen derecho, separadas para que no se pisen.
  const etiquetas = [
    { y: y(ultimo.precio), texto: ultimo.precio.toFixed(2), clase: "precio" },
    { y: yCosto, texto: costo.toFixed(2), clase: "costo" },
    ...lotes.map((l) => ({ y: y(l.costo), texto: `L${l.id} ${l.costo.toFixed(2)}`, clase: "lote" })),
  ].sort((a, b) => a.y - b.y);
  for (let i = 1; i < etiquetas.length; i++) {
    etiquetas[i].y = Math.max(etiquetas[i].y, etiquetas[i - 1].y + 13);
  }

  const mover = (e) => {
    const caja = e.currentTarget.getBoundingClientRect();
    setActivo(masCercano(puntos, t0 + ((e.clientX - caja.left) / caja.width) * (t1 - t0)));
  };

  const teclado = (e) => {
    const paso = e.shiftKey ? 7 : 1;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const dir = e.key === "ArrowLeft" ? -1 : 1;
      setActivo((a) => Math.min(Math.max((a ?? puntos.length - 1) + dir * paso, 0), puntos.length - 1));
    } else if (e.key === "Escape") {
      setActivo(null);
    }
  };

  const ticksY = ticksBonitos(vmin, vmax, ancho < 560 ? 4 : 5);
  const p = activo !== null ? puntos[activo] : null;
  const margenP = p ? p.precio - costo : 0;
  const izquierdaTip = p ? Math.min(Math.max(x(p.t), 90), ancho - 90) : 0;

  const etiquetaMarca = (i, arriba) => {
    const px = x(puntos[i].t);
    const ancla = px > ancho - m.r - 50 ? "end" : px < m.l + 40 ? "start" : "middle";
    return (
      <g key={i}>
        <circle cx={px} cy={y(puntos[i].precio)} r="3.5" className="ppc-marca" />
        <text x={px} y={y(puntos[i].precio) + (arriba ? -9 : 17)} textAnchor={ancla}>
          {arriba ? "máx" : "mín"} {puntos[i].precio.toFixed(2)}
        </text>
      </g>
    );
  };

  return (
    <div className="ppc-lienzo">
      <svg
        width={ancho}
        height={alto}
        viewBox={`0 0 ${ancho} ${alto}`}
        role="img"
        tabIndex={0}
        aria-label={`Gráfico de líneas del precio de mercado por kilo, del ${fechaLarga(t0)} al ${fechaLarga(
          t1
        )}, entre ${soles(puntos[iMin].precio)} y ${soles(puntos[iMax].precio)}. Tu costo es ${soles(
          costo
        )}. Usa las flechas izquierda y derecha para recorrer los días.`}
        onKeyDown={teclado}
        onBlur={() => setActivo(null)}
      >
        <defs>
          <clipPath id={`${idClip}-g`}>
            <rect x={m.l} y={m.t} width={w} height={Math.max(yCosto - m.t, 0)} />
          </clipPath>
          <clipPath id={`${idClip}-p`}>
            <rect x={m.l} y={yCosto} width={w} height={Math.max(m.t + h - yCosto, 0)} />
          </clipPath>
        </defs>

        {ticksY.map((v) => (
          <g key={v}>
            <line x1={m.l} x2={m.l + w} y1={y(v)} y2={y(v)} className="ppc-rejilla" />
            <text x={m.l - 8} y={y(v) + 4} textAnchor="end">
              {v.toFixed(ticksY.decimales)}
            </text>
          </g>
        ))}
        {marcasX(t0, t1, w).map((mk) => (
          <text key={mk.t} x={x(mk.t)} y={alto - 8} textAnchor="middle">
            {mk.texto}
          </text>
        ))}

        <path d={areaD} className="ppc-ganancia" clipPath={`url(#${idClip}-g)`} />
        <path d={areaD} className="ppc-perdida" clipPath={`url(#${idClip}-p)`} />

        {lotes.map((l) => (
          <line key={l.id} x1={m.l} x2={m.l + w} y1={y(l.costo)} y2={y(l.costo)} className="ppc-linea-lote" />
        ))}
        <line x1={m.l} x2={m.l + w} y1={yCosto} y2={yCosto} className="ppc-linea-costo" />
        <path d={lineaD} className="ppc-linea-precio" />

        {etiquetaMarca(iMax, true)}
        {etiquetaMarca(iMin, false)}

        <line
          x1={x(t1)}
          x2={x(t1)}
          y1={y(ultimo.precio)}
          y2={yCosto}
          className={margenHoy >= 0 ? "ppc-brecha ganas" : "ppc-brecha pierdes"}
        />
        <circle cx={x(t1)} cy={y(ultimo.precio)} r="4.5" className="ppc-punto-hoy" />

        {etiquetas.map((e, i) => (
          <text key={i} x={m.l + w + 8} y={e.y + 4} className={`ppc-etiqueta ${e.clase}`}>
            {e.texto}
          </text>
        ))}
        {Math.abs(y(ultimo.precio) - yCosto) > 34 && (
          <text
            x={m.l + w + 8}
            y={(y(ultimo.precio) + yCosto) / 2 + 4}
            className={`ppc-etiqueta ${margenHoy >= 0 ? "ganas" : "pierdes"}`}
          >
            {conSigno(margenHoy)}
          </text>
        )}

        {p && (
          <g>
            <line x1={x(p.t)} x2={x(p.t)} y1={m.t} y2={m.t + h} className="ppc-cruz" />
            <circle cx={x(p.t)} cy={y(p.precio)} r="5" className="ppc-punto-activo" />
          </g>
        )}

        <rect
          x={m.l}
          y={m.t}
          width={w}
          height={h}
          fill="transparent"
          onPointerMove={mover}
          onPointerDown={mover}
          onPointerLeave={() => setActivo(null)}
        />
      </svg>

      {p && (
        <div
          className="ppc-tip"
          style={
            y(p.precio) < m.t + h / 2
              ? { left: izquierdaTip, bottom: m.b + 6 } // línea arriba: tooltip abajo
              : { left: izquierdaTip, top: m.t }
          }
          aria-hidden="true"
        >
          <strong>{fechaLarga(p.t)}</strong>
          <span>Mercado {soles(p.precio)}</span>
          <span>Tu costo {soles(costo)}</span>
          <span className={margenP >= 0 ? "ganas" : "pierdes"}>
            {margenP >= 0 ? "Ganas" : "Pierdes"} {soles(Math.abs(margenP))} por kg (
            {((margenP / costo) * 100).toFixed(1)}%)
          </span>
        </div>
      )}
    </div>
  );
}

/* ---------- Gráfico 2: margen por kilo, periodo a periodo ---------- */

function BarrasMargen({ grupos, ancho }) {
  const alto = 230;
  const m = margenesDe(ancho);
  const w = Math.max(ancho - m.l - m.r, 10);
  const h = alto - m.t - m.b;

  const margenes = grupos.map((g) => g.margen);
  let vmin = Math.min(0, ...margenes);
  let vmax = Math.max(0, ...margenes);
  const relleno = (vmax - vmin) * 0.2 || 0.5;
  if (vmin < 0) vmin -= relleno;
  if (vmax > 0) vmax += relleno;

  const y = (v) => m.t + (1 - (v - vmin) / (vmax - vmin)) * h;
  const banda = w / grupos.length;
  const anchoBarra = Math.min(banda * 0.6, 54);
  const ticks = ticksBonitos(vmin, vmax, 4);
  const estrecho = banda < 40; // en pantallas chicas: valores con 1 decimal y meses abreviados

  return (
    <svg
      width={ancho}
      height={alto}
      viewBox={`0 0 ${ancho} ${alto}`}
      role="img"
      className={estrecho ? "ppc-estrecho" : undefined}
      aria-label={`Gráfico de barras del margen promedio por kilo. ${grupos
        .map((g) => `${g.etiqueta}: ${conSigno(g.margen)} soles`)
        .join(", ")}.`}
    >
      {ticks.map((v) => (
        <g key={v}>
          <line x1={m.l} x2={m.l + w} y1={y(v)} y2={y(v)} className="ppc-rejilla" />
          <text x={m.l - 8} y={y(v) + 4} textAnchor="end">
            {v.toFixed(ticks.decimales)}
          </text>
        </g>
      ))}
      <line x1={m.l} x2={m.l + w} y1={y(0)} y2={y(0)} className="ppc-cero" />

      {grupos.map((g, i) => {
        const cx = m.l + banda * (i + 0.5);
        const yv = y(g.margen);
        const positivo = g.margen >= 0;
        return (
          <g key={g.clave}>
            <rect
              x={cx - anchoBarra / 2}
              y={Math.min(yv, y(0))}
              width={anchoBarra}
              height={Math.max(Math.abs(yv - y(0)), 1)}
              className={positivo ? "ppc-barra ganancia" : "ppc-barra perdida"}
            >
              <title>{`${g.etiqueta}: margen promedio ${conSigno(g.margen)} por kg`}</title>
            </rect>
            <text
              x={cx}
              y={positivo ? yv - 6 : yv + 14}
              textAnchor="middle"
              className={positivo ? "ppc-valor ganas" : "ppc-valor pierdes"}
            >
              {estrecho ? g.margen.toFixed(1).replace("-", "−") : conSigno(g.margen)}
            </text>
            <text x={cx} y={alto - 8} textAnchor="middle">
              {banda < 30 ? g.etiqueta.slice(0, 1) : g.etiqueta}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Componente principal ---------- */

function PrecioPolloChart({ modo = "auto", costoPorKg }) {
  const raiz = useRef(null);
  const ancho = useAncho(raiz);
  const [rango, setRango] = useState("anio");
  const [estado, setEstado] = useState({
    cargando: true,
    error: null,
    precios: [],
    simulado: false,
    lotes: [],
  });

  const cargar = useCallback(async () => {
    setEstado((s) => ({ ...s, cargando: true, error: null }));
    const hasta = hoyISO();
    const desde = `${hasta.slice(0, 4)}-01-01`;
    try {
      const [datos, lotes] = await Promise.all([
        obtenerPreciosMercado({ desde, hasta, modo }),
        obtenerLotesActivos().catch(() => []),
      ]);
      setEstado({ cargando: false, error: null, precios: datos.precios, simulado: datos.simulado, lotes });
    } catch (e) {
      setEstado((s) => ({ ...s, cargando: false, error: e.message }));
    }
  }, [modo]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  /* Costo por kilo: manual, calculado desde los lotes activos o de prueba. */
  const lotesCosto = estado.lotes
    .map((l) => ({
      id: l.lote_id,
      costo: costoPorKgDeLote(l),
      kg: (l.cantidad_actual ?? 0) * (l.peso_actual ?? 0),
    }))
    .filter((l) => l.costo !== null);
  const kgTotal = lotesCosto.reduce((s, l) => s + l.kg, 0);
  const costoLotes = kgTotal > 0 ? lotesCosto.reduce((s, l) => s + l.costo * l.kg, 0) / kgTotal : null;

  const origenCosto = costoPorKg != null ? "manual" : costoLotes != null ? "lotes" : "prueba";
  const costo = costoPorKg ?? costoLotes ?? COSTO_PRUEBA;
  const lineasLotes = origenCosto === "lotes" && lotesCosto.length > 1 && lotesCosto.length <= 5 ? lotesCosto : [];

  /* Datos del periodo elegido. */
  const todos = estado.precios.map((p) => ({ t: aTiempo(p.fecha), precio: p.precio }));
  const dias = RANGOS.find((r) => r.id === rango).dias;
  const ultimoT = todos.length ? todos[todos.length - 1].t : 0;
  const visibles = todos.filter((p) => p.t >= ultimoT - (dias - 1) * DIA);
  const grupos = visibles.length >= 2 ? agruparMargenes(visibles, costo, dias <= 30) : [];
  const diasPerdida = visibles.filter((p) => p.precio < costo).length;

  const ultimo = todos[todos.length - 1];
  const margenHoy = ultimo ? ultimo.precio - costo : 0;
  const titular = ultimo
    ? `${hoyISO() === new Date(ultimo.t).toISOString().slice(0, 10) ? "Hoy" : `Al ${fechaCorta(ultimo.t)}`} el mercado paga ${soles(
        ultimo.precio
      )} por kilo y a ti te cuesta ${soles(costo)}: ${margenHoy >= 0 ? "ganas" : "pierdes"} ${soles(
        Math.abs(margenHoy)
      )} por kilo (${((margenHoy / costo) * 100).toFixed(1)}%).`
    : "Precio del pollo frente a tu costo por kilo";

  const notaCosto = {
    manual: "Costo por kilo fijado manualmente.",
    lotes: `Tu costo sale de ${lotesCosto.length} lote${lotesCosto.length === 1 ? "" : "s"} activo${
      lotesCosto.length === 1 ? "" : "s"
    }: costo de producción dividido entre los kilos vivos actuales.`,
    prueba: `Costo de prueba de ${soles(COSTO_PRUEBA)}: no hay lotes activos con peso y costo cargados.`,
  }[origenCosto];

  return (
    <section className="ppc" ref={raiz}>
      <header className="ppc-cabecera">
        <div>
          <h2>{titular}</h2>
          <p className="ppc-nota">{notaCosto}</p>
          {estado.simulado && (
            <p className="ppc-aviso">
              Precios simulados. Cuando la API responda en {RUTA_PRECIOS}, el gráfico usará esos datos.
            </p>
          )}
        </div>
        <div className="ppc-rangos" role="group" aria-label="Periodo del gráfico">
          {RANGOS.map((r) => (
            <button
              key={r.id}
              type="button"
              className="ppc-rango"
              aria-pressed={rango === r.id}
              onClick={() => setRango(r.id)}
            >
              {r.etiqueta}
            </button>
          ))}
        </div>
      </header>

      {estado.cargando && <p className="ppc-mensaje">Cargando precios…</p>}

      {estado.error && (
        <div className="ppc-mensaje error" role="alert">
          <p>No se pudieron cargar los precios: {estado.error}</p>
          <button type="button" className="ppc-rango" onClick={cargar}>
            Reintentar
          </button>
        </div>
      )}

      {!estado.cargando && !estado.error && visibles.length < 2 && (
        <p className="ppc-mensaje">
          Aún no hay suficientes precios para dibujar la curva. Sube al menos dos días con POST {RUTA_PRECIOS}.
        </p>
      )}

      {!estado.cargando && visibles.length >= 2 && ancho > 0 && (
        <>
          <ul className="ppc-leyenda">
            <li>
              <i className="ppc-sw precio" /> Precio de mercado
            </li>
            <li>
              <i className="ppc-sw costo" /> Tu costo por kilo
            </li>
            <li>
              <i className="ppc-sw ganancia" /> Ganas
            </li>
            <li>
              <i className="ppc-sw perdida" /> Pierdes
            </li>
          </ul>

          <GraficoPrecio puntos={visibles} costo={costo} lotes={lineasLotes} ancho={ancho} />

          <h3 className="ppc-subtitulo">
            Margen promedio por kilo, {dias <= 30 ? "semana a semana" : "mes a mes"}
          </h3>
          <p className="ppc-nota">
            {diasPerdida === 0
              ? `En este periodo el precio nunca bajó de tu costo (${visibles.length} días).`
              : `El precio estuvo por debajo de tu costo ${diasPerdida} de ${visibles.length} días.`}
          </p>
          <BarrasMargen grupos={grupos} ancho={ancho} />
        </>
      )}
    </section>
  );
}

export default PrecioPolloChart;