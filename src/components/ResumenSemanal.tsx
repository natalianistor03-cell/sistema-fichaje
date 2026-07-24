// src/components/ResumenSemanal.tsx
// Resumen de la semana actual (lunes a domingo): horas trabajadas por día
// como mini gráfico de barras, y el total semanal.

import { useReloj } from "../hooks/useReloj";
import type { Jornada } from "../types";
import { DIAS_SEMANA, calcularMsTrabajados, formatearDuracion, obtenerRangoSemana } from "../utils/time";

interface ResumenSemanalProps {
  jornadasSemana: Jornada[];
}

const MS_POR_HORA = 1000 * 60 * 60;
// Referencia de una jornada completa "típica", para escalar la altura de las barras.
const HORAS_JORNADA_COMPLETA = 8;

export function ResumenSemanal({ jornadasSemana }: ResumenSemanalProps) {
  const ahora = useReloj(5000);
  const { lunes } = obtenerRangoSemana(ahora);

  // ms trabajados por cada uno de los 7 días de la semana (índice 0 = lunes).
  const msPorDia = Array.from({ length: 7 }, (_, indice) => {
    const fechaDelDia = new Date(lunes);
    fechaDelDia.setDate(fechaDelDia.getDate() + indice);
    const fechaISO = fechaDelDia.toISOString().slice(0, 10);

    return jornadasSemana
      .filter((j) => j.fecha === fechaISO)
      .reduce((total, j) => total + calcularMsTrabajados(j, ahora), 0);
  });

  const msTotalSemana = msPorDia.reduce((total, ms) => total + ms, 0);
  const hoyISO = ahora.toISOString().slice(0, 10);

  return (
    <section className="resumen-semanal">
      <div className="resumen-semanal__cabecera">
        <span className="resumen-semanal__eyebrow">Esta semana</span>
        <span className="resumen-semanal__total">{formatearDuracion(msTotalSemana)}</span>
      </div>

      <div className="resumen-semanal__grafico">
        <div className="resumen-semanal__barras">
          {DIAS_SEMANA.map((nombreDia, indice) => {
            const fechaDelDia = new Date(lunes);
            fechaDelDia.setDate(fechaDelDia.getDate() + indice);
            const esHoy = fechaDelDia.toISOString().slice(0, 10) === hoyISO;

            const horas = msPorDia[indice] / MS_POR_HORA;
            const alturaPorcentaje = Math.min(100, (horas / HORAS_JORNADA_COMPLETA) * 100);

            return (
              <div key={nombreDia} className="resumen-semanal__columna">
                <div className="resumen-semanal__pista">
                  <div
                    className={`resumen-semanal__barra ${esHoy ? "resumen-semanal__barra--hoy" : ""}`}
                    style={{ height: `${alturaPorcentaje}%` }}
                    title={formatearDuracion(msPorDia[indice])}
                  />
                </div>
                <span className={`resumen-semanal__dia ${esHoy ? "resumen-semanal__dia--hoy" : ""}`}>
                  {nombreDia}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
