import { CATEGORIAS, TIPOLOGIAS } from '@/lib/constants/tipologias'

/**
 * Ayudas para el buscador de tipología del paso 2 del reporte.
 * No modifica lib/constants/tipologias.ts: solo lo lee y lo aplana.
 */

export interface OpcionTipologia {
  /** Clave única: categoría::tipología (Tambo, Pukará y Minas existen en dos categorías) */
  clave: string
  tipologia: string
  categoria: string
}

/** Todas las tipologías con su categoría (se omite la categoría "Otro"). */
export const OPCIONES_TIPOLOGIA: OpcionTipologia[] = CATEGORIAS
  .filter((cat) => cat !== 'Otro')
  .flatMap((cat) =>
    (TIPOLOGIAS[cat] ?? []).map((tipologia) => ({
      clave: `${cat}::${tipologia}`,
      tipologia,
      categoria: cat as string,
    }))
  )

/** Quita tildes y mayúsculas para comparar texto. */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function puntajeCoincidencia(op: OpcionTipologia, palabras: string[]): number {
  const tip = normalizarTexto(op.tipologia)
  const palabrasTip = tip.split(/[\s/()-]+/).filter(Boolean)
  const cat = normalizarTexto(op.categoria)

  let puntaje = 0
  for (const p of palabras) {
    if (tip.startsWith(p)) {
      puntaje += 100
    } else if (palabrasTip.some((w) => w.startsWith(p))) {
      puntaje += 60
    } else if (tip.includes(p)) {
      puntaje += 30
    } else if (cat.includes(p)) {
      puntaje += 5
    }
  }
  return puntaje
}

/**
 * Busca tipologías por texto libre y las ordena por relevancia:
 * primero coincidencias al inicio de la tipología o de una de sus palabras
 * ("tac" → "Piedras tacitas"), y al final coincidencias solo en la categoría.
 */
export function buscarTipologias(texto: string, limite = 8): OpcionTipologia[] {
  const q = normalizarTexto(texto)
  if (q.length < 2) return []
  const palabras = q
    .split(/\s+/)
    .map((p) => p.replace(/s$/, ''))
    .filter((p) => p.length > 0)
  if (palabras.length === 0) return []

  return OPCIONES_TIPOLOGIA
    .filter((op) => {
      const combinado = normalizarTexto(`${op.tipologia} ${op.categoria}`)
      return palabras.every((p) => combinado.includes(p))
    })
    .sort((a, b) => puntajeCoincidencia(b, palabras) - puntajeCoincidencia(a, palabras))
    .slice(0, limite)
}

/** Tipo de registro: el valor se guarda en categoria_sitio (mismos valores de CLASIFICACION_CMN). */
export const TIPOS_REGISTRO = [
  { valor: 'Hallazgo Aislado', etiqueta: 'Hallazgo aislado', ayuda: 'Un objeto o un rasgo suelto.' },
  { valor: 'Sitio Arqueológico', etiqueta: 'Sitio arqueológico', ayuda: 'Varios restos o estructuras en un mismo lugar.' },
] as const

/** Protección oficial: el valor se guarda en nivel_proteccion (vacío = No sé). */
export const PROTECCION_OFICIAL = [
  { valor: '', etiqueta: 'No sé' },
  { valor: 'Sin Protección', etiqueta: 'Sin protección oficial' },
  { valor: 'Monumento Nacional', etiqueta: 'Monumento Nacional' },
  { valor: 'Zona Típica', etiqueta: 'Zona Típica' },
] as const
