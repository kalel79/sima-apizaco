// ── Escala tipográfica del Informe (puntos) ──────────────────────────────────
// Una sola escala para todo el documento. Ningún texto baja de 7 pt.
// Texto: ocho tamaños, del título de página a la nota.
export const T = {
  PAGINA: 30,     // título de página (apertura de sección, nombre del integrante)
  DESTACADO: 20,  // título del logro destacado
  SECCION: 15,    // título de sección o de bloque; citas y frases en itálica
  LOGRO: 11.5,    // título de logro; entradillas y frases de enlace
  CUERPO: 9,      // texto corrido
  TABLA: 8,       // tablas, listas compactas y datos de apoyo
  PIE: 7.5,       // pie de foto y línea de datos del logro (área · fecha · lugar)
  ROTULO: 7,      // rótulos en versalitas, encabezado y pie de página
  NOTA: 7,        // notas al pie
}
// Exhibición: portadas, numerales y cifras protagonistas.
export const D = {
  NUMERAL: 136,     // numeral de la portadilla de eje
  MARCA: 96,        // año de la agenda y marca de agua del borrador
  PORTADA: 62,      // título de la portada
  PORTADILLA: 36,   // nombre del eje en su portadilla y título de la agenda
  CIFRA: 24,        // cifra protagonista de una franja o tarjeta
  CIFRA_MENOR: 18,  // cifra de un logro o de un rubro
}
export const MINIMO = T.NOTA
// Todos los tamaños, de mayor a menor: un texto que no cabe baja al siguiente.
export const ESCALA = [...new Set([...Object.values(D), ...Object.values(T)])].sort((a, b) => b - a)
export const escalones = (max, min = MINIMO) => ESCALA.filter(s => s <= max && s >= Math.max(min, MINIMO))
// Espaciado entre letras de las versalitas (mm), proporcional al cuerpo.
export const espaciado = tam => +(tam * 0.036).toFixed(3)
