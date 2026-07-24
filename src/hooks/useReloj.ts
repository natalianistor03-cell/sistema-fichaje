// src/hooks/useReloj.ts
// Hook simple que devuelve la hora actual y se re-renderiza cada segundo.
// Se usa para que los contadores en pantalla avancen en vivo.

import { useEffect, useState } from "react";

export function useReloj(intervaloMs = 1000): Date {
  const [ahora, setAhora] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), intervaloMs);
    return () => clearInterval(id);
  }, [intervaloMs]);

  return ahora;
}
