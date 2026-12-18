/**
 * Cliente HTTP único de la aplicación.
 *
 * La URL base se toma de `VITE_API_URL` (ver `.env.development` y
 * `.env.production`). En desarrollo Vite hace proxy de `/api` hacia
 * `http://localhost:8080` (ver `vite.config.js`), así que no hace falta
 * hardcodear el host.
 */
const API_BASE_URL = ("https://sistemamonitoreobackend.onrender.com/api/v1").replace(/\/+$/, "");

/**
 * Ejecuta una petición contra la API y devuelve el JSON (o texto) de respuesta.
 *
 * @param {string} endpoint Ruta relativa, p. ej. `"lotes/5"` o `"/lotes"`.
 * @param {object} [options]
 * @param {string} [options.method="GET"] Verbo HTTP.
 * @param {any} [options.body] Cuerpo; si es objeto se serializa a JSON.
 * @param {string|null} [options.token] Token opcional para `Authorization: Bearer`.
 * @param {object} [options.headers] Cabeceras adicionales.
 * @returns {Promise<any>} Respuesta parseada.
 * @throws {Error} Si el servidor responde con un estado no exitoso.
 */
export async function apiServer(
  endpoint,
  { method = "GET", body = null, token = null, headers = {} } = {}
) {
  const cleanEndpoint = endpoint.replace(/^\/+/, "");
  const upperMethod = method.toUpperCase();
  const hasBody =
    body !== null && body !== undefined && upperMethod !== "GET" && upperMethod !== "HEAD";

  const config = {
    method: upperMethod,
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  };

  if (hasBody) {
    config.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  const respuesta = await fetch(`${API_BASE_URL}/${cleanEndpoint}`, config);
  const tipoContenido = respuesta.headers.get("content-type") || "";

  const data = tipoContenido.includes("application/json")
    ? await respuesta.json()
    : await respuesta.text();

  if (!respuesta.ok) {
    throw new Error(data?.message || `Error HTTP ${respuesta.status}`);
  }

  return data;
}
