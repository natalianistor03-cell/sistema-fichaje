// src/components/ContadorFlap.tsx
// Muestra un texto de tiempo (ej: "02:14:37") como un panel mecánico de
// solapas, al estilo de los tableros de salidas de estaciones y aeropuertos.
// Cada dígito es una "solapa" independiente: cuando su valor cambia, React
// la vuelve a montar (gracias a la key) y la animación CSS `girar-solapa`
// simula el golpe de la ficha al voltear.

interface ContadorFlapProps {
  texto: string; // ej: "02:14:37"
  colorClase?: string; // clase de color de tinta a aplicar (opcional)
}

export function ContadorFlap({ texto, colorClase = "" }: ContadorFlapProps) {
  return (
    <div className={`contador-flap ${colorClase}`} role="timer" aria-label={texto}>
      {texto.split("").map((caracter, indice) =>
        caracter === ":" ? (
          <span key={`separador-${indice}`} className="contador-flap__separador">
            :
          </span>
        ) : (
          // La key combina posición + valor: al cambiar el valor, la key
          // cambia, React desmonta y vuelve a montar el nodo, y la
          // animación de "volteo" se dispara de nuevo en cada tick.
          <span key={`${indice}-${caracter}`} className="contador-flap__solapa">
            {caracter}
          </span>
        )
      )}
    </div>
  );
}
