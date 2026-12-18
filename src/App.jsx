import { useState } from "react";
import Header from "./utils/Header";
import Home from "./Main/Home/Home";
import Galpones from "./Main/Galpones/Galpones";
import Lotes from "./Main/Lotes/Lotes";
import Dashboard from "./Main/Dashboard/Dashboard";

/**
 * Shell de la aplicación.
 * Navegación por secciones (sin router): Header cambia `seccion`
 * y aquí se renderiza el módulo correspondiente.
 */
export default function App() {
  const [seccion, setSeccion] = useState("home");

  return (
    <>
      <Header seccionActiva={seccion} onNavegar={setSeccion} />

      <main className="contenido">
        {seccion === "home" && <Home onNavegar={setSeccion} />}
        {seccion === "galpones" && <Galpones />}
        {seccion === "lotes" && <Lotes />}
        {seccion === "dashboard" && <Dashboard />}
      </main>
    </>
  );
}
