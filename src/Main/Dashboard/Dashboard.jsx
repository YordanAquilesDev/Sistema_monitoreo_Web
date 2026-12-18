import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { apiServer } from "../../utils/apiServer.jsx";
import "./Dashboard.css";

/* =========================================================
   CONFIG
   ========================================================= */
const DIA = 86400000;
const COSTO_PRUEBA = 6.5;
const DIAS_GRAFICO = 30;

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/* =========================================================
   UTILIDADES
   ========================================================= */
const formatoEntero = new Intl.NumberFormat("es-PE");

const kg = (n) => `${Number(n ?? 0).toFixed(2)} kg`;
const soles = (n) => `S/ ${n.toFixed(2)}`;
const aTiempo = (f) => Date.parse(`${f}T00:00:00Z`);
const fechaCorta = (t) => {
  const d = new Date(t);
  return `${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`;
};
const fechaLarga = (t) => `${fechaCorta(t)} ${new Date(t).getUTCFullYear()}`;
const hoyISO = () => new Date().toISOString().slice(0, 10);
const iso = (t) => new Date(t).toISOString().slice(0, 10);

// Costo por kilo de un lote = costo_produccion / (cantidad_actual * peso_actual en kg)
function costoPorKgDeLote(lote) {

  if (!lote.costo_produccion) return null;
  return lote.costo_produccion ;
}

function ticksBonitos(min, max, cantidad) {
  const aprox = (max - min || 1) / cantidad;
  const magnitud = 10 ** Math.floor(Math.log10(aprox));
  const paso = [1, 2, 5, 10].map((f) => f * magnitud).find((p) => p >= aprox) || magnitud;
  const ticks = [];
  for (let v = Math.ceil(min / paso) * paso; v <= max + 1e-9; v += paso) {
    ticks.push(Number(v.toFixed(6)));
  }
  ticks.decimales = paso < 0.1 ? 3 : 2;
  return ticks;
}

function marcasX(t0, t1) {
  const dias = (t1 - t0) / DIA;
  const paso = Math.max(1, Math.round(dias / 6));
  const marcas = [];
  for (let i = 0; i <= dias; i += paso) {
    const t = t0 + i * DIA;
    if (t > t1) break;
    marcas.push({ t, texto: fechaCorta(t) });
  }
  return marcas;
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

const margenesDe = (ancho) => ({ t: 20, r: ancho < 560 ? 92 : 118, b: 30, l: 46 });

// Simulación de precios realista (para cuando no hay backend)
function simularPrecios(desde, hasta) {
  const arr = [];
  const t0 = aTiempo(desde);
  const t1 = aTiempo(hasta);
  let v = 7.0;
  for (let t = t0; t <= t1; t += DIA) {
    // Paseo aleatorio suave para que no haga picos exagerados
    v += (Math.random() - 0.5) * 0.05; 
    v = Math.max(6.5, Math.min(8.0, v));
    arr.push({ fecha: iso(t), precio: Number(v.toFixed(3)) });
  }
  return arr;
}

/* =========================================================
   PIEZAS PEQUEÑAS
   ========================================================= */
function Indicador({ etiqueta, valor, detalle }) {
  return (
    <div className="dash-indicador">
      <dt>{etiqueta}</dt>
      <dd>{valor}</dd>
      {detalle && <span className="dash-indicador-detalle">{detalle}</span>}
    </div>
  );
}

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

/* =========================================================
   GRÁFICO PRINCIPAL con DOBLE EJE Y
   ========================================================= */
function GraficoPrecioLotes({ puntos, lotes, ancho }) {
  // Id estable entre renders para el clipPath del SVG (useId evita Math.random en render).
  const idClip = `dash-${useId().replace(/:/g, "")}`;
  const [activo, setActivo] = useState(null);

  const alto = ancho < 560 ? 340 : 440;
  const m = margenesDe(ancho);
  const w = Math.max(ancho - m.l - m.r, 10);
  const h = alto - m.t - m.b;

  const t0 = puntos[0].t;
  const t1 = puntos[puntos.length - 1].t;

  // --- EJE IZQUIERDO: Precios ---
  // Forzamos un rango mínimo para que si los precios varían muy poco (ej. 7.09 a 7.15),
  // la línea no parezca plana o con picos raros.
  const precios = puntos.map((p) => p.precio);
  let pmin = Math.min(...precios);
  let pmax = Math.max(...precios);
  const rangoPrecio = pmax - pmin;
  
  // Si el rango es muy pequeño (< 1 sol), lo expandimos artificialmente
  if (rangoPrecio < 1.0) {
    const centro = (pmax + pmin) / 2;
    pmin = centro - 0.8;
    pmax = centro + 0.8;
  } else {
    const padP = rangoPrecio * 0.15;
    pmin = Math.max(0, pmin - padP);
    pmax += padP;
  }

  // --- EJE DERECHO: Costos de lotes ---
  const costos = lotes.map((l) => l.costo);
  let cmin = costos.length ? Math.min(...costos) : 0;
  let cmax = costos.length ? Math.max(...costos) : 0.5;
  const rangoCosto = cmax - cmin;
  
  // Expandir rango de costos para que no queden pegados a los bordes
  if (rangoCosto < 0.05) {
    const centro = (cmax + cmin) / 2;
    cmin = Math.max(0, centro - 0.1);
    cmax = centro + 0.1;
  } else {
    const padC = rangoCosto * 0.25;
    cmin = Math.max(0, cmin - padC);
    cmax += padC;
  }

  const x = (t) => m.l + (t1 === t0 ? 0.5 : (t - t0) / (t1 - t0)) * w;
  const yPrecio = (v) => m.t + (1 - (v - pmin) / (pmax - pmin)) * h;
  const yCosto = (v) => m.t + (1 - (v - cmin) / (cmax - cmin)) * h;

  const lineaD = puntos
    .map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${yPrecio(p.precio).toFixed(1)}`)
    .join(" ");

  const ultimo = puntos[puntos.length - 1];
  const iMax = puntos.reduce((a, p, i) => (p.precio > puntos[a].precio ? i : a), 0);
  const iMin = puntos.reduce((a, p, i) => (p.precio < puntos[a].precio ? i : a), 0);

  // Etiquetas del lado derecho
  const etiquetas = [
    { y: yPrecio(ultimo.precio), texto: `Precio ${ultimo.precio.toFixed(2)}`, clase: "precio" },
    ...lotes.map((l) => ({
      y: yCosto(l.costo),
      texto: `L${l.id} ${l.costo.toFixed(3)}`,
      clase: "lote",
    })),
  ].sort((a, b) => a.y - b.y);
  
  // Separar etiquetas para que no se superpongan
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
      setActivo((a) =>
        Math.min(Math.max((a ?? puntos.length - 1) + dir * paso, 0), puntos.length - 1)
      );
    } else if (e.key === "Escape") {
      setActivo(null);
    }
  };

  // Forzamos los ticks para que no queden 5 decimales raros
  const ticksIzq = ticksBonitos(pmin, pmax, ancho < 560 ? 5 : 6);
  const ticksDer = ticksBonitos(cmin, cmax, ancho < 560 ? 5 : 6);
  
  const p = activo !== null ? puntos[activo] : null;
  const izquierdaTip = p ? Math.min(Math.max(x(p.t), 100), ancho - 100) : 0;

  const etiquetaMarca = (i, arriba) => {
    const px = x(puntos[i].t);
    const ancla = px > ancho - m.r - 50 ? "end" : px < m.l + 40 ? "start" : "middle";
    return (
      <g key={i}>
        <circle cx={px} cy={yPrecio(puntos[i].precio)} r="3.5" className="dash-marca" />
        <text x={px} y={yPrecio(puntos[i].precio) + (arriba ? -9 : 17)} textAnchor={ancla}>
          {arriba ? "máx" : "mín"} {puntos[i].precio.toFixed(2)}
        </text>
      </g>
    );
  };

  const comparaciones = p
    ? lotes.map((l) => {
        const diff = p.precio - l.costo;
        return { ...l, diff, pct: l.costo ? (diff / l.costo) * 100 : 0 };
      })
    : [];

  return (
    <div className="dash-lienzo">
      <svg
        width={ancho}
        height={alto}
        viewBox={`0 0 ${ancho} ${alto}`}
        role="img"
        tabIndex={0}
        aria-label={`Precio de mercado del ${fechaLarga(t0)} al ${fechaLarga(
          t1
        )}. Lotes activos: ${lotes.map((l) => `L${l.id} cuesta ${soles(l.costo)} por kg`).join(", ")}.`}
        onKeyDown={teclado}
        onBlur={() => setActivo(null)}
      >
        <defs>
          <clipPath id={`${idClip}-top`}>
            <rect x={m.l} y={m.t} width={w} height={h / 2} />
          </clipPath>
        </defs>

        {/* Rejilla horizontal */}
        {ticksIzq.map((v) => (
          <g key={`g-${v}`}>
            <line x1={m.l} x2={m.l + w} y1={yPrecio(v)} y2={yPrecio(v)} className="dash-rejilla" />
            <text x={m.l - 8} y={yPrecio(v) + 4} textAnchor="end" className="dash-eje-precio">
              {v.toFixed(2)}
            </text>
          </g>
        ))}

        {/* Eje derecho (costos) */}
        {ticksDer.map((v) => (
          <text
            key={`d-${v}`}
            x={m.l + w + 8}
            y={yCosto(v) + 4}
            textAnchor="start"
            className="dash-eje-costo"
          >
            {v.toFixed(3)}
          </text>
        ))}

        {marcasX(t0, t1).map((mk) => (
          <text key={mk.t} x={x(mk.t)} y={alto - 8} textAnchor="middle">
            {mk.texto}
          </text>
        ))}

        {/* Área verde bajo la curva */}
        <path
          d={`M${x(t0).toFixed(1)},${yPrecio((pmin + pmax) / 2).toFixed(1)} ${puntos
            .map((pp) => `L${x(pp.t).toFixed(1)},${yPrecio(pp.precio).toFixed(1)}`)
            .join(" ")} L${x(t1).toFixed(1)},${yPrecio((pmin + pmax) / 2).toFixed(1)} Z`}
          className="dash-ganancia"
          clipPath={`url(#${idClip}-top)`}
        />

        {/* Líneas horizontales de cada lote */}
        {lotes.map((l) => (
          <line
            key={l.id}
            x1={m.l}
            x2={m.l + w}
            y1={yCosto(l.costo)}
            y2={yCosto(l.costo)}
            className={`dash-linea-lote lote-${l.id}`}
          />
        ))}

        {/* Línea de precio */}
        <path d={lineaD} className="dash-linea-precio" />

        {etiquetaMarca(iMax, true)}
        {etiquetaMarca(iMin, false)}

        <circle cx={x(t1)} cy={yPrecio(ultimo.precio)} r="4.5" className="dash-punto-hoy" />

        {etiquetas.map((e, i) => (
          <text key={i} x={m.l + w + 8} y={e.y + 4} className={`dash-etiqueta ${e.clase}`}>
            {e.texto}
          </text>
        ))}

        {p && (
          <g>
            <line x1={x(p.t)} x2={x(p.t)} y1={m.t} y2={m.t + h} className="dash-cruz" />
            <circle cx={x(p.t)} cy={yPrecio(p.precio)} r="5" className="dash-punto-activo" />
            {lotes.map((l) => (
              <circle
                key={`pt-${l.id}`}
                cx={x(p.t)}
                cy={yCosto(l.costo)}
                r="3"
                className={`dash-punto-lote lote-${l.id}`}
              />
            ))}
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
          className="dash-tip"
          style={
            yPrecio(p.precio) < m.t + h / 2
              ? { left: izquierdaTip, bottom: m.b + 6 }
              : { left: izquierdaTip, top: m.t }
          }
          aria-hidden="true"
        >
          <strong>{fechaLarga(p.t)}</strong>
          <span>Mercado {soles(p.precio)}/kg</span>
          {comparaciones.map((c) => (
            <span key={c.id} className={c.diff >= 0 ? "ganas" : "pierdes"}>
              L{c.id} costo {soles(c.costo)}/kg
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   SECCIÓN PRECIOS
   ========================================================= */
function SeccionPrecios({ lotes }) {
  const raiz = useRef(null);
  const ancho = useAncho(raiz);
  const [estado, setEstado] = useState({ cargando: false, error: null, precios: [] });

  const lotesActivosConCosto = useMemo(
    () =>
      (lotes ?? [])
        .filter((l) => l.estado)
        .map((l) => ({ id: l.lote_id, costo: costoPorKgDeLote(l) }))
        .filter((l) => l.costo !== null),
    [lotes]
  );

  const cargar = useCallback(async () => {
    setEstado({ cargando: true, error: null, precios: [] });
    const hasta = hoyISO();
    const desde = iso(aTiempo(hasta) - (DIAS_GRAFICO - 1) * DIA);
    try {
      const datos = await apiServer(`/precios_mercado?desde=${desde}&hasta=${hasta}`);
      const arr = Array.isArray(datos) ? datos : datos?.data ?? [];
      if (arr.length < 2) throw new Error("Sin datos suficientes");
      setEstado({ cargando: false, error: null, precios: arr });
    } catch {
      // Respaldo: sin el endpoint de precios se grafica una serie simulada.
      // El aviso deja explícito en la UI que los valores NO vienen del backend.
      const sim = simularPrecios(desde, hasta);
      setEstado({
        cargando: false,
        error: "Precios simulados: no se pudo obtener /precios_mercado.",
        precios: sim,
      });
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const todos = estado.precios
    .map((p) => ({ t: aTiempo(p.fecha), precio: p.precio }))
    .sort((a, b) => a.t - b.t);

  const ultimoT = todos.length ? todos[todos.length - 1].t : 0;
  const visibles = todos.filter((p) => p.t >= ultimoT - (DIAS_GRAFICO - 1) * DIA);

  const ultimo = visibles[visibles.length - 1];
  const costosLotes = lotesActivosConCosto.map((l) => l.costo);
  const costoProm = costosLotes.length
    ? costosLotes.reduce((s, c) => s + c, 0) / costosLotes.length
    : COSTO_PRUEBA;

  const titular = ultimo
    ? `Precio de mercado ${soles(ultimo.precio)}/kg · costo promedio de lotes activos ${soles(costoProm)}/kg`
    : "Precio del pollo frente al costo de cada lote activo";

  return (
    <section className="dash-precios" ref={raiz} aria-label="Precio del pollo frente al costo de cada lote">
      <header className="dash-precios-cabecera">
        <div>
          <h2>{titular}</h2>
          <p className="dash-nota">
            Últimos {DIAS_GRAFICO} días · una línea horizontal por cada lote activo (costo de producción
            por kg = costo_produccion ÷ kilos vivos).
          </p>
          {estado.error && <p className="dash-aviso">{estado.error}</p>}
        </div>
      </header>

      {estado.cargando && <p className="dash-mensaje">Cargando precios…</p>}

      {!estado.cargando && visibles.length < 2 && (
        <p className="dash-mensaje">Aún no hay suficientes precios para dibujar la curva.</p>
      )}

      {!estado.cargando && visibles.length >= 2 && ancho > 0 && (
        <>
          <ul className="dash-leyenda">
            <li>
              <i className="dash-sw precio" /> Precio de mercado
            </li>
            {lotesActivosConCosto.map((l) => (
              <li key={l.id}>
                <i className={`dash-sw lote lote-${l.id}`} /> Lote {l.id} ({soles(l.costo)}/kg)
              </li>
            ))}
            <li>
              <i className="dash-sw ganancia" /> Sobre costo promedio
            </li>
            <li>
              <i className="dash-sw perdida" /> Bajo costo promedio
            </li>
          </ul>

          <GraficoPrecioLotes
            puntos={visibles}
            lotes={lotesActivosConCosto}
            ancho={ancho}
          />
        </>
      )}
    </section>
  );
}

/* =========================================================
   DASHBOARD PRINCIPAL (Solo Gráfico y Resumen)
   ========================================================= */
function Dashboard() {
  const [galpones, setGalpones] = useState([]);
  const [lotes, setLotes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const [resG, resL] = await Promise.all([apiServer("/galpones"), apiServer("/lotes")]);
      const g = Array.isArray(resG) ? resG : resG?.data ?? [];
      const l = Array.isArray(resL) ? resL : resL?.data ?? [];
      setGalpones(g);
      setLotes(l);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const lotesActivos = useMemo(() => lotes.filter((l) => l.estado), [lotes]);

  const resumen = useMemo(() => {
    const aves = lotesActivos.reduce((s, l) => s + (l.cantidad_actual ?? 0), 0);
    const iniciales = lotesActivos.reduce((s, l) => s + (l.cantidad_inicial ?? 0), 0);
    const muertes = lotesActivos.reduce((s, l) => s + (l.muertes ?? 0), 0);
    const pesoPromedio = lotesActivos.length
      ? lotesActivos.reduce((s, l) => s + (l.peso_actual ?? 0), 0) / lotesActivos.length
      : 0;
    const ocupados = new Set(lotesActivos.map((l) => l.galpon?.id_galpon)).size;
    return {
      aves,
      mortalidad: iniciales ? (muertes / iniciales) * 100 : 0,
      pesoPromedio,
      ocupados,
    };
  }, [lotesActivos]);

  if (cargando && galpones.length === 0 && !error) {
    return (
      <main className="dash">
        <p className="dash-mensaje">Cargando datos de la granja…</p>
      </main>
    );
  }

  if (error && galpones.length === 0) {
    return (
      <main className="dash">
        <div className="dash-mensaje error" role="alert">
          <p>No se pudo conectar con la API: {error}</p>
          <button type="button" className="dash-boton" onClick={cargar}>
            Reintentar
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="dash">
      <header className="dash-cabecera">
        <h1>Resumen de la granja</h1>
        <button type="button" className="dash-boton" onClick={cargar} disabled={cargando}>
          {cargando ? "Actualizando…" : "Actualizar datos"}
        </button>
      </header>

      {error && (
        <p className="dash-mensaje error" role="alert">
          No se pudo actualizar: {error}
        </p>
      )}

      <dl className="dash-resumen">
        <Indicador
          etiqueta="Aves vivas"
          valor={formatoEntero.format(resumen.aves)}
          detalle={`en ${lotesActivos.length} lotes activos`}
        />
        <Indicador
          etiqueta="Mortalidad acumulada"
          valor={`${resumen.mortalidad.toFixed(1)}%`}
          detalle="promedio de lotes activos"
        />
        <Indicador
          etiqueta="Peso promedio"
          valor={kg(resumen.pesoPromedio)}
          detalle="por ave, lotes activos"
        />
        <Indicador
          etiqueta="Galpones ocupados"
          valor={`${resumen.ocupados} de ${galpones.length}`}
          detalle={`${galpones.length - resumen.ocupados} disponibles`}
        />
      </dl>

      {/* Gráfico principal ocupando todo el ancho disponible */}
      <SeccionPrecios lotes={lotes} />
      
    </main>
  );
}

export default Dashboard;