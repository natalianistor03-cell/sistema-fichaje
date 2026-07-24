// src/hooks/useFichajes.ts
// Hook central: guarda las jornadas, calcula el estado actual y expone
// las acciones (entrar, pausar, reanudar, salir). Persiste todo en localStorage.

import { useCallback, useEffect, useMemo, useState } from "react";
import type { EstadoJornada, Jornada, Pausa } from "../types";
import { generarId, obtenerFechaHoy, obtenerRangoSemana } from "../utils/time";

const CLAVE_STORAGE = "fichajes-jornadas";

// Lee las jornadas guardadas en localStorage. Si no hay nada o el JSON
// está corrupto, devuelve un array vacío en lugar de romper la app.
function cargarJornadas(): Jornada[] {
  try {
    const guardado = localStorage.getItem(CLAVE_STORAGE);
    if (!guardado) return [];
    const datos = JSON.parse(guardado);
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

export function useFichajes() {
  const [jornadas, setJornadas] = useState<Jornada[]>(() => cargarJornadas());

  // Cada vez que cambian las jornadas, se guardan en localStorage.
  useEffect(() => {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(jornadas));
  }, [jornadas]);

  // La jornada abierta es la que aún no tiene hora de salida (como mucho hay una).
  const jornadaAbierta = useMemo(
    () => jornadas.find((jornada) => jornada.salida === null) ?? null,
    [jornadas]
  );

  // La pausa abierta (si existe) es la última pausa de la jornada abierta sin `fin`.
  const pausaAbierta = useMemo<Pausa | null>(() => {
    if (!jornadaAbierta) return null;
    const ultima = jornadaAbierta.pausas[jornadaAbierta.pausas.length - 1];
    return ultima && ultima.fin === null ? ultima : null;
  }, [jornadaAbierta]);

  // El estado se deriva siempre de los datos, nunca se guarda por separado,
  // así evitamos que estado y datos se desincronicen.
  const estado: EstadoJornada = !jornadaAbierta ? "fuera" : pausaAbierta ? "pausa" : "trabajando";

  // --- Acciones ---

  const entrar = useCallback(() => {
    setJornadas((actuales) => {
      // Guard: si ya hay una jornada abierta, no se crea otra.
      if (actuales.some((j) => j.salida === null)) return actuales;
      const ahora = new Date();
      const nueva: Jornada = {
        id: generarId(),
        fecha: obtenerFechaHoy(ahora),
        entrada: ahora.toISOString(),
        salida: null,
        pausas: [],
      };
      return [...actuales, nueva];
    });
  }, []);

  const pausar = useCallback(() => {
    setJornadas((actuales) =>
      actuales.map((jornada) => {
        if (jornada.salida !== null) return jornada; // no es la jornada abierta
        const ultima = jornada.pausas[jornada.pausas.length - 1];
        if (ultima && ultima.fin === null) return jornada; // ya está en pausa
        const nuevaPausa: Pausa = { id: generarId(), inicio: new Date().toISOString(), fin: null };
        return { ...jornada, pausas: [...jornada.pausas, nuevaPausa] };
      })
    );
  }, []);

  const reanudar = useCallback(() => {
    setJornadas((actuales) =>
      actuales.map((jornada) => {
        if (jornada.salida !== null) return jornada;
        const ultima = jornada.pausas[jornada.pausas.length - 1];
        if (!ultima || ultima.fin !== null) return jornada; // no hay pausa activa
        const pausasActualizadas = jornada.pausas.map((p, i) =>
          i === jornada.pausas.length - 1 ? { ...p, fin: new Date().toISOString() } : p
        );
        return { ...jornada, pausas: pausasActualizadas };
      })
    );
  }, []);

  const salir = useCallback(() => {
    setJornadas((actuales) =>
      actuales.map((jornada) => {
        if (jornada.salida !== null) return jornada;
        const ahora = new Date().toISOString();
        // Por seguridad, si quedaba una pausa abierta, se cierra también al salir.
        const pausasCerradas = jornada.pausas.map((p) => (p.fin === null ? { ...p, fin: ahora } : p));
        return { ...jornada, salida: ahora, pausas: pausasCerradas };
      })
    );
  }, []);

  // Jornadas de hoy (puede haber más de una si se entra/sale varias veces).
  const jornadasHoy = useMemo(() => {
    const hoy = obtenerFechaHoy();
    return jornadas.filter((j) => j.fecha === hoy);
  }, [jornadas]);

  // Jornadas de la semana actual (lunes a domingo), para el resumen semanal.
  const jornadasSemana = useMemo(() => {
    const { lunes, domingo } = obtenerRangoSemana();
    return jornadas.filter((j) => {
      const fechaJornada = new Date(j.entrada);
      return fechaJornada >= lunes && fechaJornada <= domingo;
    });
  }, [jornadas]);

  return {
    jornadas,
    jornadaAbierta,
    pausaAbierta,
    estado,
    jornadasHoy,
    jornadasSemana,
    entrar,
    pausar,
    reanudar,
    salir,
  };
}
