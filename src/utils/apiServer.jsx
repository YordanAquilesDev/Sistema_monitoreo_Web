const API_BASE_URL = import.meta.env.VITE_API_URL || "/api/v1";
const API_Local= "http://localhost:8080/api/v1"

export async function apiServer(endpoint, { method = "GET", body = null, token = null, headers = {} } = {}) {
    const cleanEndpoint = endpoint.replace(/^\/+/, "");
    const baseUrl = API_Local.replace(/\/+$/, "");
    const upperMethod = method.toUpperCase();
    const hasBody = body !== null && body !== undefined && upperMethod !== "GET" && upperMethod !== "HEAD";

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

    const respuesta = await fetch(`${baseUrl}/${cleanEndpoint}`, config);
    const tipoContenido = respuesta.headers.get("content-type") || "";

    const data = tipoContenido.includes("application/json")
        ? await respuesta.json()
        : await respuesta.text();

    if (!respuesta.ok) {
        throw new Error(data?.message || `Error HTTP ${respuesta.status}`);
    }

    return data;
}
