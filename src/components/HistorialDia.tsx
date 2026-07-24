// src/components/HistorialDia.tsx
// Lista de hoy con estética de libro de registro: entradas numeradas sobre
// papel rayado, con la tinta de cada marca siguiendo el mismo código de
// color que un reloj checador real (negro = entrada, rojo = salida).

import { useReloj } from "../hooks/useReloj";
import type { Jornada } from "../types";
import { calcularMsTrabajados, formatearDuracion, formatearHora } from "../utils/time";

interface HistorialDiaProps {
  jornadasHoy: Jornada[];
}

export function HistorialDia({ jornadasHoy }: HistorialDiaProps) {
  const ahora = useReloj(5000);
  const msTotalHoy = jornadasHoy.reduce((total, j) => total + calcularMsTrabajados(j, ahora), 0);

  return (
    <section className="historial-dia">
      <div className="historial-dia__cabecera">
        <span className="historial-dia__eyebrow">Registro de hoy</span>
        <span className="historial-dia__total">{formatearDuracion(msTotalHoy)}</span>
      </div>

      {jornadasHoy.length === 0 ? (
        <p className="historial-dia__vacio">Sin marcas registradas todavía.</p>
      ) : (
        <ol className="historial-dia__lista">
          {jornadasHoy.map((jornada, indice) => (
            <li key={jornada.id} className="historial-dia__entrada">
              <span className="historial-dia__numero">N.º {String(indice + 1).padStart(2, "0")}</span>

              <div className="historial-dia__marcas">
                <span className="historial-dia__marca historial-dia__marca--entrada">
                  {formatearHora(jornada.entrada)}
                </span>
                <span className="historial-dia__union" />
                <span className="historial-dia__marca historial-dia__marca--salida">
                  {jornada.salida ? formatearHora(jornada.salida) : "en curso"}
                </span>
              </div>

              <span className="historial-dia__duracion">
                {formatearDuracion(calcularMsTrabajados(jornada, ahora))}
              </span>

              {jornada.pausas.length > 0 && (
                <ul className="historial-dia__pausas">
                  {jornada.pausas.map((pausa) => (
                    <li key={pausa.id}>
                      <span className="historial-dia__pausa-etiqueta">pausa</span>
                      {formatearHora(pausa.inicio)} – {pausa.fin ? formatearHora(pausa.fin) : "en curso"}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
