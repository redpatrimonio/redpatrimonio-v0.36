export interface ReporteData {
  // Ubicación
  latitud: number
  longitud: number
  region: string
  comuna: string

  // Identificación
  nombre: string
  descripcionBreve?: string
  clasificacionCMN: string
  categoria: string
  tipologia: string[]
  cultura?: string
  periodo?: string

  // Condición
  estadoconservacion: string
  condicionEmplazamiento: string
  descripcion: string
  tipoPropiedad: string
  nivelacceso: string
  usoSuelo?: string
  usoSueloOtro?: string
  amenazas?: string
  contactoPropietarioPosible?: boolean
  contactoPropietarioInfo?: string
  telefonoUsuarioContacto?: string
  autorizaContacto?: boolean

  // Protección oficial (columna nivel_proteccion): Monumento Nacional, Zona Típica, Sin Protección o vacío = No sé
  nivelproteccion?: string

  // Legado (opcional, mantener compatibilidad)
  recintoprivado?: boolean
  tiporiesgo?: string
}
