// src/components/CalendarioMensual.tsx
// Calendario del mes actual: cada celda muestra el día y, si hubo
// actividad, las horas netas trabajadas ese día — como pequeñas anotaciones
// a mano sobre una hoja de plano técnico.

import { useReloj } from "../hooks/useReloj";
import type { Jornada } from "../types";
import {
  DIAS_SEMANA,
  calcularMsTrabajados,
  formatearDuracion,
  formatearMesYAnio,
  obtenerCeldasDelMes,
  obtenerFechaHoy,
} from "../utils/time";

interface CalendarioMensualProps {
  jornadas: Jornada[];
}

export function CalendarioMensual({ jornadas }: CalendarioMensualProps) {
  const ahora = useReloj(5000);
  const hoyISO = obtenerFechaHoy(ahora);
  const celdas = obtenerCeldasDelMes(ahora);

  // Milisegundos trabajados por fecha 'YYYY-MM-DD', sumando todas las
  // jornadas de ese día (puede haber más de una si se fichó varias veces).
  const msPorFecha = new Map<string, number>();
  for (const jornada of jornadas) {
    const acumulado = msPorFecha.get(jornada.fecha) ?? 0;
    msPorFecha.set(jornada.fecha, acumulado + calcularMsTrabajados(jornada, ahora));
  }

  const msTotalMes = celdas
    .filter((celda) => celda.esDelMes)
    .reduce((total, celda) => total + (msPorFecha.get(obtenerFechaHoy(celda.fecha)) ?? 0), 0);

  return (
    <section className="calendario">
      <div className="calendario__cabecera">
        <span className="calendario__eyebrow">{formatearMesYAnio(ahora)}</span>
        <span className="calendario__total">{formatearDuracion(msTotalMes)}</span>
      </div>

      <div className="calendario__grid">
        {DIAS_SEMANA.map((dia) => (
          <span key={dia} className="calendario__dia-semana">
            {dia}
          </span>
        ))}

        {celdas.map((celda) => {
          const fechaISO = obtenerFechaHoy(celda.fecha);
          const msDelDia = msPorFecha.get(fechaISO) ?? 0;
          const esHoy = fechaISO === hoyISO;
          const esFinDeSemana = celda.fecha.getDay() === 0 || celda.fecha.getDay() === 6;

          const clases = [
            "calendario__celda",
            !celda.esDelMes && "calendario__celda--fuera-de-mes",
            esHoy && "calendario__celda--hoy",
            esFinDeSemana && "calendario__celda--fin-de-semana",
            msDelDia > 0 && "calendario__celda--con-registro",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div key={fechaISO} className={clases}>
              <span className="calendario__numero">{celda.fecha.getDate()}</span>
              {msDelDia > 0 && (
                <span className="calendario__horas">{formatearDuracion(msDelDia)}</span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
