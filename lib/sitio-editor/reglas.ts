/**
 * reglas.ts
 * Reglas del editor único de sitios (CP_016): tipos, permisos por rol y estado,
 * preparación de los cambios antes de guardar y textos del aviso de último avance.
 * No toca la base ni la interfaz: solo lógica pura.
 */

import type { Rol, EstadoValidacion } from '@/types'

// ─── Tipos ──────────────────────────────────────────────────────────────────────────────────

/** Fila de reportes_nuevos con los campos que usa el editor. */
export interface ReporteEditable {
  id_reporte: string
  id_usuario: string | null
  autor_reporte: string | null
  estado_validacion: EstadoValidacion
  timestamp_creado: string | null

  nombre_sitio: string | null
  nombre_reporte: string
  descripcion_breve: string | null

  latitud: number
  longitud: number
  region: string | null
  comuna: string | null
  descripcion_ubicacion: string | null

  categoria_sitio: string | null
  categoria_general: string | null
  tipologia_especifica: string[] | null
  cultura_asociada: string | null
  periodo_cronologico: string | null
  nivel_proteccion: string | null

  tipo_propiedad: string | null
  contacto_propietario_posible: boolean | null
  contacto_propietario_info: string | null
  autoriza_contacto: boolean | null
  telefono_usuario_contacto: string | null

  nivel_acceso: string | null
  estado_conservacion: string | null
  condicion_emplazamiento: string | null
  uso_suelo_actual: string | null
  uso_suelo_otro: string | null
  amenazas: string | null

  imagen_url: string | null

  editable_por_reportante: boolean
  ultimo_editor_id: string | null
  ultimo_editor_nombre: string | null
  ultimo_editor_rol: string | null
  timestamp_ultima_edicion: string | null
  notas_revision: string | null
}

/** Usuario que abre el editor (id de usuarios_autorizados y su rol). */
export interface UsuarioEditor {
  id: string
  rol: Rol | string
}

export type ModoEditor = 'reportante' | 'revisor' | 'ninguno'

export interface Permisos {
  modo: ModoEditor
  puedeEditar: boolean
  puedeEditarCoordenadas: boolean
  puedeVerNotasInternas: boolean
  /** Texto para mostrar cuando el reporte está en solo lectura. */
  motivoBloqueo: string | null
}

// ─── Constantes visuales y de datos ────────────────────────────────────────

export const ROLES_REVISOR: string[] = ['experto', 'partner', 'founder']

/** Los valores guardados respetan la restricción de la base (nivel_acceso). */
export const OPCIONES_ACCESO = [
  { valor: 'Espacio Publico', etiqueta: 'Espacio público', descripcion: 'Se puede entrar libremente.' },
  { valor: 'Area Protegida', etiqueta: 'Área protegida', descripcion: 'Lo administra una institución, con horarios o guardaparques.' },
  { valor: 'Acceso Restringido', etiqueta: 'Acceso restringido', descripcion: 'Hay que pedir permiso al dueño o administrador.' },
  { valor: 'Prohibido', etiqueta: 'No admite público', descripcion: 'El acceso no está permitido.' },
] as const

export const ESTADO_UI: Record<
  EstadoValidacion,
  { etiqueta: string; color: string; fondo: string; descripcion: string }
> = {
  rojo: {
    etiqueta: 'Pendiente',
    color: 'var(--ladrillo)',
    fondo: 'rgba(168,80,64,0.14)',
    descripcion: 'En espera de evaluación',
  },
  amarillo: {
    etiqueta: 'En revisión',
    color: 'var(--cobre)',
    fondo: 'rgba(194,120,64,0.14)',
    descripcion: 'En catalogación técnica',
  },
  verde: {
    etiqueta: 'Publicado',
    color: 'var(--musgo)',
    fondo: 'rgba(78,138,96,0.14)',
    descripcion: 'Validado y visible en el mapa',
  },
}

export function esRiesgo(categoria: string | null | undefined): boolean {
  return categoria === 'arqueologia_en_riesgo'
}

// ─── Permisos ───────────────────────────────────────────────────────────────────────────

const SIN_ACCESO: Permisos = {
  modo: 'ninguno',
  puedeEditar: false,
  puedeEditarCoordenadas: false,
  puedeVerNotasInternas: false,
  motivoBloqueo: 'No tienes acceso a este reporte',
}

/**
 * Reglas de CP_016:
 * - Reportante (autor): edita solo si el reporte está en Rojo y sigue abierto para él.
 * - Revisor (experto, partner, founder): edita reportes en Rojo o Amarillo, incluidas coordenadas.
 * - Un reporte en Verde no se edita directamente: se devuelve primero.
 */
export function calcularPermisos(
  reporte: ReporteEditable,
  usuario: UsuarioEditor | null
): Permisos {
  if (!usuario) return SIN_ACCESO

  const esRevisor = ROLES_REVISOR.includes(usuario.rol)
  const esAutor = reporte.id_usuario !== null && reporte.id_usuario === usuario.id
  const estado = reporte.estado_validacion

  if (esRevisor) {
    const editable = estado === 'rojo' || estado === 'amarillo'
    return {
      modo: 'revisor',
      puedeEditar: editable,
      puedeEditarCoordenadas: editable,
      puedeVerNotasInternas: true,
      motivoBloqueo: editable
        ? null
        : 'Un reporte publicado no se edita directamente. Devuélvelo primero para corregirlo.',
    }
  }

  if (esAutor) {
    if (estado === 'verde') {
      return {
        modo: 'reportante',
        puedeEditar: false,
        puedeEditarCoordenadas: false,
        puedeVerNotasInternas: false,
        motivoBloqueo: 'Tu reporte está publicado en el mapa.',
      }
    }
    if (estado === 'amarillo') {
      return {
        modo: 'reportante',
        puedeEditar: false,
        puedeEditarCoordenadas: false,
        puedeVerNotasInternas: false,
        motivoBloqueo: 'Tu reporte está en revisión y ya no puede editarse.',
      }
    }
    if (!reporte.editable_por_reportante) {
      return {
        modo: 'reportante',
        puedeEditar: false,
        puedeEditarCoordenadas: false,
        puedeVerNotasInternas: false,
        motivoBloqueo: 'El equipo revisor ya está trabajando en tu reporte.',
      }
    }
    return {
      modo: 'reportante',
      puedeEditar: true,
      puedeEditarCoordenadas: false,
      puedeVerNotasInternas: false,
      motivoBloqueo: null,
    }
  }

  return SIN_ACCESO
}

// ─── Preparación de cambios para guardar ─────────────────────────────────

export type Cambios = Record<string, string | number | boolean | string[] | null>

const CAMPOS_TEXTO = [
  'descripcion_breve',
  'descripcion_ubicacion',
  'categoria_sitio',
  'cultura_asociada',
  'periodo_cronologico',
  'nivel_proteccion',
  'tipo_propiedad',
  'estado_conservacion',
  'condicion_emplazamiento',
  'uso_suelo_actual',
  'amenazas',
  'region',
  'comuna',
] as const

function textoONull(valor: string | null | undefined): string | null {
  const limpio = (valor ?? '').trim()
  return limpio === '' ? null : limpio
}

/**
 * Convierte el formulario en el objeto exacto que se envía a la base:
 * lista explícita de campos, textos vacíos como null (la base tiene restricciones),
 * y el título escrito en nombre_reporte y nombre_sitio.
 */
export function prepararCambios(form: Partial<ReporteEditable>, permisos: Permisos): Cambios {
  const cambios: Cambios = {}

  const titulo = textoONull(form.nombre_reporte) ?? textoONull(form.nombre_sitio) ?? 'Sin nombre'
  cambios.nombre_reporte = titulo
  cambios.nombre_sitio = titulo

  for (const campo of CAMPOS_TEXTO) {
    cambios[campo] = textoONull(form[campo])
  }
  cambios.cronologia_general = cambios.periodo_cronologico

  cambios.uso_suelo_otro =
    form.uso_suelo_actual === 'Otro' ? textoONull(form.uso_suelo_otro) : null

  const acceso = form.nivel_acceso ?? ''
  cambios.nivel_acceso = OPCIONES_ACCESO.some((o) => o.valor === acceso) ? acceso : null

  cambios.contacto_propietario_posible = form.contacto_propietario_posible ?? null
  cambios.contacto_propietario_info =
    form.contacto_propietario_posible === false ? null : textoONull(form.contacto_propietario_info)
  cambios.autoriza_contacto = form.autoriza_contacto ?? null
  cambios.telefono_usuario_contacto =
    form.autoriza_contacto === false ? null : textoONull(form.telefono_usuario_contacto)

  // Los reportes de riesgo conservan su categoría especial y su tipología
  if (!esRiesgo(form.categoria_general)) {
    cambios.categoria_general = textoONull(form.categoria_general)
    const tipologias = (form.tipologia_especifica ?? []).filter((t) => t.trim() !== '')
    cambios.tipologia_especifica = tipologias.length > 0 ? tipologias : ['No determinado']
  }

  if (
    permisos.puedeEditarCoordenadas &&
    typeof form.latitud === 'number' &&
    typeof form.longitud === 'number' &&
    Number.isFinite(form.latitud) &&
    Number.isFinite(form.longitud)
  ) {
    cambios.latitud = form.latitud
    cambios.longitud = form.longitud
  }

  return cambios
}

/** Devuelve un mensaje de error si el formulario no se puede guardar, o null si está bien. */
export function validarReporte(form: Partial<ReporteEditable>, permisos: Permisos): string | null {
  if (!textoONull(form.nombre_reporte)) return 'El título es obligatorio'

  if (permisos.puedeEditarCoordenadas) {
    const lat = form.latitud
    const lng = form.longitud
    if (typeof lat !== 'number' || !Number.isFinite(lat) || lat < -90 || lat > 90) {
      return 'La latitud debe estar entre -90 y 90'
    }
    if (typeof lng !== 'number' || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      return 'La longitud debe estar entre -180 y 180'
    }
  }
  return null
}

// ─── Aviso suave de último avance ───────────────────────────────────────────

export function tiempoRelativo(iso: string | null | undefined): string {
  if (!iso) return ''
  const diffMs = Date.now() - new Date(iso).getTime()
  if (!Number.isFinite(diffMs)) return ''
  const minutos = Math.round(diffMs / 60000)
  if (minutos < 1) return 'hace un momento'
  if (minutos < 60) return `hace ${minutos} min`
  const horas = Math.round(minutos / 60)
  if (horas < 24) return `hace ${horas} h`
  const dias = Math.round(horas / 24)
  return dias === 1 ? 'hace 1 día' : `hace ${dias} días`
}

const ETIQUETA_ROL: Record<string, string> = {
  reportante: 'reportante',
  experto: 'experto',
  partner: 'partner',
  founder: 'founder',
}

/** Ej: "Último avance: Ana Pérez (experto), hace 3 h". Devuelve null si nadie ha guardado. */
export function textoUltimoAvance(reporte: ReporteEditable): string | null {
  if (!reporte.ultimo_editor_id) return null
  const nombre = reporte.ultimo_editor_nombre || 'Alguien'
  const rol = reporte.ultimo_editor_rol ? ETIQUETA_ROL[reporte.ultimo_editor_rol] : null
  const cuando = tiempoRelativo(reporte.timestamp_ultima_edicion)
  return `Último avance: ${nombre}${rol ? ` (${rol})` : ''}${cuando ? `, ${cuando}` : ''}`
}
