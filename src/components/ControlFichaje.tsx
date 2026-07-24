// src/components/ControlFichaje.tsx
// Tarjeta principal: simula la ficha de cartulina de un reloj checador.
// El estado se muestra como un sello de tinta (negro para "trabajando",
// gris para "fuera", azul pizarra para "pausa"), siguiendo la convención
// real de estos relojes: tinta negra para entrada, tinta roja para salida.

import { ContadorFlap } from "./ContadorFlap";
import { useReloj } from "../hooks/useReloj";
import type { EstadoJornada, Jornada } from "../types";
import { calcularMsTrabajados, formatearDuracion, formatearHora } from "../utils/time";

interface ControlFichajeProps {
  estado: EstadoJornada;
  jornadaAbierta: Jornada | null;
  onEntrar: () => void;
  onPausar: () => void;
  onReanudar: () => void;
  onSalir: () => void;
}

const INFO_ESTADO: Record<EstadoJornada, { texto: string; claseModificador: string }> = {
  fuera: { texto: "Fuera de turno", claseModificador: "control-fichaje--fuera" },
  trabajando: { texto: "En turno", claseModificador: "control-fichaje--trabajando" },
  pausa: { texto: "En pausa", claseModificador: "control-fichaje--pausa" },
};

export function ControlFichaje({
  estado,
  jornadaAbierta,
  onEntrar,
  onPausar,
  onReanudar,
  onSalir,
}: ControlFichajeProps) {
  const ahora = useReloj();
  const { texto, claseModificador } = INFO_ESTADO[estado];
  const msSesion = jornadaAbierta ? calcularMsTrabajados(jornadaAbierta, ahora) : 0;

  return (
    <section className={`control-fichaje ${claseModificador}`}>
      <div className="control-fichaje__cuerpo">
        <div className="control-fichaje__cabecera">
          <span className="control-fichaje__eyebrow">Ficha de hoy</span>
          <span className="control-fichaje__sello">{texto}</span>
        </div>

        <ContadorFlap texto={formatearDuracion(msSesion, true)} />

        <p className="control-fichaje__detalle">
          {jornadaAbierta
            ? `Entrada sellada a las ${formatearHora(jornadaAbierta.entrada)}`
            : "Sin fichar todavía"}
        </p>

        <div className="control-fichaje__botones">
          {estado === "fuera" && (
            <button className="boton boton--entrada" onClick={onEntrar}>
              Fichar entrada
            </button>
          )}

          {estado === "trabajando" && (
            <>
              <button className="boton boton--pausa" onClick={onPausar}>
                Iniciar pausa
              </button>
              <button className="boton boton--salida" onClick={onSalir}>
                Fichar salida
              </button>
            </>
          )}

          {estado === "pausa" && (
            <>
              <button className="boton boton--entrada" onClick={onReanudar}>
                Reanudar
              </button>
              <button className="boton boton--salida" onClick={onSalir}>
                Fichar salida
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
