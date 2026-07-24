// src/types.ts
// Tipos centrales del sistema de fichajes.

// Estado en el que puede estar el usuario en un momento dado.
export type EstadoJornada = "fuera" | "trabajando" | "pausa";

// Una pausa dentro de una jornada (ej: comida, descanso).
export interface Pausa {
  id: string;
  inicio: string; // fecha/hora ISO en la que empieza la pausa
  fin: string | null; // null mientras la pausa sigue activa
}

// Una jornada = un fichaje de entrada hasta su salida, con sus pausas.
export interface Jornada {
  id: string;
  fecha: string; // formato 'YYYY-MM-DD', para agrupar por día
  entrada: string; // fecha/hora ISO de la entrada
  salida: string | null; // null mientras la jornada sigue abierta
  pausas: Pausa[];
}

// Resumen de un día concreto (usado en el histórico y el resumen semanal).
export interface ResumenDia {
  fecha: string; // 'YYYY-MM-DD'
  msTrabajados: number; // milisegundos netos trabajados (sin pausas)
  jornadas: Jornada[];
}
