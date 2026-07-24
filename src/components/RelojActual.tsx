// src/components/RelojActual.tsx
// Cabecera con la fecha de hoy y la hora actual, actualizándose cada segundo.

import { useReloj } from "../hooks/useReloj";
import { formatearFechaLegible, obtenerFechaHoy } from "../utils/time";

export function RelojActual() {
  const ahora = useReloj();
  const horaActual = ahora.toLocaleTimeString("es-ES", { hour12: false });

  return (
    <header className="reloj-actual">
      <span className="reloj-actual__eyebrow">Estación de fichaje</span>
      <p className="reloj-actual__fecha">{formatearFechaLegible(obtenerFechaHoy(ahora))}</p>
      <p className="reloj-actual__hora">{horaActual}</p>
    </header>
  );
}
