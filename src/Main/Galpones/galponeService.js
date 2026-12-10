import { apiServer } from "../../utils/apiServer";

const RUTA = "galpones";

function extraerData(respuesta) {
  if (respuesta && typeof respuesta === "object" && "success" in respuesta) {
    if (!respuesta.success) {
      throw new Error(respuesta.message || "Operación rechazada por el servidor.");
    }
    return respuesta.data;
  }
  return respuesta;
}

function construirPayload(form) {
  return {
    capacidad: Number(form.capacidad),
    area: Number(form.area),
    tipo_ventilacion: form.tipo_ventilacion,
    estado: Boolean(form.estado),
  };
}

/** Devuelve el identificador del galpón sin importar el nombre del campo. */
export function idGalponDe(galpon) {
  return galpon?.id_galpon ?? galpon?.id ?? null;
}

export async function listarGalpones() {
  const respuesta = await apiServer(RUTA);
  const data = extraerData(respuesta);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.array)) return data.array;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export async function obtenerGalpon(idGalpon) {
  const respuesta = await apiServer(`${RUTA}/${idGalpon}`);
  return extraerData(respuesta);
}

export async function registrarGalpon(form) {
  const respuesta = await apiServer(RUTA, {
    method: "POST",
    body: construirPayload(form),
  });

  return extraerData(respuesta);
}

export async function actualizarGalpon(idGalpon, form) {
  const respuesta = await apiServer(`${RUTA}/${idGalpon}`, {
    method: "PUT",
    body: construirPayload(form),
  });

  return extraerData(respuesta);
}

export async function actualizarEstadoGalpon(idGalpon, estado) {
  const activo = Boolean(estado);
  const respuesta = await apiServer(`${RUTA}/${idGalpon}/estado?estado=${activo}`, {
    method: "PATCH",
  });

  return extraerData(respuesta);
}

export async function eliminarGalpon(idGalpon) {
  const respuesta = await apiServer(`${RUTA}/${idGalpon}`, {
    method: "DELETE",
  });

  return extraerData(respuesta);
}
