import { apiServer } from "../../utils/apiServer";

const RUTA = "lotes";

function extraerData(respuesta) {
  if (respuesta && typeof respuesta === "object" && "success" in respuesta) {
    if (!respuesta.success) {
      throw new Error(respuesta.message || "Operación rechazada por el servidor.");
    }
    return respuesta.data;
  }
  return respuesta;
}

/** Devuelve el identificador del lote sin importar el nombre del campo. */
export function idLoteDe(lote) {
  return lote?.lote_id ?? lote?.id_lote ?? lote?.id ?? null;
}

export async function listarLotes() {
  const respuesta = await apiServer(RUTA);
  const data = extraerData(respuesta);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.array)) return data.array;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export async function obtenerLote(idLote) {
  const respuesta = await apiServer(`${RUTA}/${idLote}`);
  return extraerData(respuesta);
}

export async function registrarLote(payload) {
  const respuesta = await apiServer(RUTA, {
    method: "POST",
    body: payload,
  });

  return extraerData(respuesta);
}

export async function actualizarLote(idLote, payload) {
  const respuesta = await apiServer(`${RUTA}/${idLote}`, {
    method: "PUT",
    body: payload,
  });

  return extraerData(respuesta);
}
