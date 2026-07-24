// src/App.tsx
// Componente raíz: conecta el hook useFichajes con la interfaz.

import "./App.css";
import { CalendarioMensual } from "./components/CalendarioMensual";
import { ControlFichaje } from "./components/ControlFichaje";
import { HistorialDia } from "./components/HistorialDia";
import { RelojActual } from "./components/RelojActual";
import { useFichajes } from "./hooks/useFichajes";

function App() {
  const { estado, jornadaAbierta, jornadas, jornadasHoy, entrar, pausar, reanudar, salir } =
    useFichajes();

  return (
    <div className="app">
      <div className="app__contenedor">
        <span className="app__cinta" aria-hidden="true" />
        <RelojActual />

        <ControlFichaje
          estado={estado}
          jornadaAbierta={jornadaAbierta}
          onEntrar={entrar}
          onPausar={pausar}
          onReanudar={reanudar}
          onSalir={salir}
        />

        <div className="app__paneles">
          <HistorialDia jornadasHoy={jornadasHoy} />
          <CalendarioMensual jornadas={jornadas} />
        </div>
      </div>
    </div>
  );
}

export default App;
