import { apiServer } from "../../../utils/apiServer";

const RUTA = "gastos";

function extraerData(respuesta) {
  if (respuesta && typeof respuesta === "object" && "success" in respuesta) {
    if (!respuesta.success) {
      throw new Error(respuesta.message || "Operación rechazada por el servidor.");
    }
    return respuesta.data;
  }
  return respuesta;
}

/** Devuelve el identificador del gasto sin importar el nombre del campo. */
export function idGastoDe(gasto) {
  return gasto?.id_gasto ?? gasto?.id ?? null;
}

function construirPayload(form, idLote) {
  return {
    id_lote: Number(idLote),
    tipo_gasto: String(form.tipo_gasto).toUpperCase(),
    fecha: form.fecha,
    monto_total: Number(form.monto_total),
    concepto: String(form.concepto).trim(),
  };
}

export async function listarGastosPorLote(idLote) {
  const respuesta = await apiServer(`${RUTA}/${idLote}`);
  const data = extraerData(respuesta);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.array)) return data.array;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export async function registrarGasto(idLote, form) {
  const respuesta = await apiServer(RUTA, {
    method: "POST",
    body: construirPayload(form, idLote),
  });

  return extraerData(respuesta);
}

export async function actualizarGasto(idGasto, idLote, form) {
  const respuesta = await apiServer(`${RUTA}/${idGasto}`, {
    method: "PUT",
    body: construirPayload(form, idLote),
  });

  return extraerData(respuesta);
}
