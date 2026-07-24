// src/utils/time.ts
// Funciones puras para trabajar con fechas, horas y duraciones.
// No dependen de React: se pueden testear de forma aislada.

import type { Jornada } from "../types";

// Genera un id único. crypto.randomUUID existe en navegadores modernos;
// si no estuviera disponible, caemos a un id basado en timestamp + random.
export function generarId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// Devuelve la fecha de hoy en formato 'YYYY-MM-DD' (hora local).
export function obtenerFechaHoy(fecha: Date = new Date()): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

// Formatea una hora ISO como 'HH:MM:SS'.
export function formatearHora(iso: string): string {
  const fecha = new Date(iso);
  return fecha.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

// Formatea una fecha 'YYYY-MM-DD' de forma legible, ej: "jueves, 24 de julio".
export function formatearFechaLegible(fechaISO: string): string {
  const [anio, mes, dia] = fechaISO.split("-").map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  const texto = fecha.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  // Capitaliza la primera letra ("jueves" -> "Jueves").
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Convierte milisegundos a formato 'Hh Mm' (ej: "2h 35m") para resúmenes,
// o 'HH:MM:SS' para el contador en vivo si se pide con `conSegundos`.
export function formatearDuracion(ms: number, conSegundos = false): string {
  const totalSegundos = Math.max(0, Math.floor(ms / 1000));
  const horas = Math.floor(totalSegundos / 3600);
  const minutos = Math.floor((totalSegundos % 3600) / 60);
  const segundos = totalSegundos % 60;

  if (conSegundos) {
    const hh = String(horas).padStart(2, "0");
    const mm = String(minutos).padStart(2, "0");
    const ss = String(segundos).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }

  if (horas === 0) return `${minutos}m`;
  return `${horas}h ${minutos}m`;
}

// Calcula los milisegundos netos trabajados en una jornada, restando pausas.
// Si la jornada o alguna pausa sigue abierta, usa `ahora` como referencia,
// de forma que el contador pueda actualizarse en vivo mientras se trabaja.
export function calcularMsTrabajados(jornada: Jornada, ahora: Date = new Date()): number {
  const inicioJornada = new Date(jornada.entrada).getTime();
  const finJornada = jornada.salida ? new Date(jornada.salida).getTime() : ahora.getTime();

  const msBrutos = Math.max(0, finJornada - inicioJornada);

  const msPausas = jornada.pausas.reduce((total, pausa) => {
    const inicioPausa = new Date(pausa.inicio).getTime();
    const finPausa = pausa.fin ? new Date(pausa.fin).getTime() : ahora.getTime();
    return total + Math.max(0, finPausa - inicioPausa);
  }, 0);

  return Math.max(0, msBrutos - msPausas);
}

// Devuelve el lunes (00:00) y el domingo (23:59:59) de la semana de `fecha`.
export function obtenerRangoSemana(fecha: Date = new Date()): { lunes: Date; domingo: Date } {
  const dia = fecha.getDay(); // 0 = domingo, 1 = lunes, ..., 6 = sábado
  const diffHastaLunes = dia === 0 ? -6 : 1 - dia; // si es domingo, retrocede 6 días

  const lunes = new Date(fecha);
  lunes.setHours(0, 0, 0, 0);
  lunes.setDate(lunes.getDate() + diffHastaLunes);

  const domingo = new Date(lunes);
  domingo.setDate(domingo.getDate() + 6);
  domingo.setHours(23, 59, 59, 999);

  return { lunes, domingo };
}

// Nombres cortos de los días de la semana, empezando en lunes.
export const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

// Genera las 42 celdas (6 semanas x 7 días) de un calendario mensual tipo
// grid, empezando siempre en lunes e incluyendo días del mes anterior o
// siguiente para rellenar la cuadrícula.
export interface CeldaCalendario {
  fecha: Date;
  esDelMes: boolean;
}

export function obtenerCeldasDelMes(fechaReferencia: Date = new Date()): CeldaCalendario[] {
  const anio = fechaReferencia.getFullYear();
  const mes = fechaReferencia.getMonth();
  const primerDiaMes = new Date(anio, mes, 1);

  // getDay() devuelve 0 para domingo; lo convertimos a "días a retroceder
  // para llegar al lunes anterior (o el mismo día si ya es lunes)".
  const diaSemanaPrimero = primerDiaMes.getDay();
  const offsetHastaLunes = diaSemanaPrimero === 0 ? 6 : diaSemanaPrimero - 1;

  const inicioGrid = new Date(primerDiaMes);
  inicioGrid.setDate(inicioGrid.getDate() - offsetHastaLunes);

  return Array.from({ length: 42 }, (_, indice) => {
    const fecha = new Date(inicioGrid);
    fecha.setDate(fecha.getDate() + indice);
    return { fecha, esDelMes: fecha.getMonth() === mes };
  });
}

// Formatea "julio de 2026" a partir de una fecha, con mayúscula inicial.
export function formatearMesYAnio(fecha: Date): string {
  const texto = fecha.toLocaleDateString("es-ES", { month: "long", year: "numeric" });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
