'use client'

/**
 * StepWrapper
 * Contenedor visual para cada paso de formulario.
 *
 * Incluye:
 *  - Barra de progreso con el nombre de cada paso (completados vs total)
 *  - Eyebrow con número y nombre del paso
 *  - Título en Cormorant Garamond
 *  - Subtítulo en DM Sans
 *  - Slot para el contenido del paso (children)
 *
 * La lógica de datos y navegación queda en el Step, no aquí.
 */

import * as S from '@/lib/ui/stepStyles'

export interface PasoInfo {
  /** Nombre corto que se muestra en la barra y en el eyebrow */
  nombre: string
  opcional?: boolean
  /** Título grande del paso (si se define, reemplaza al title que pasa el Step) */
  titulo?: string
  /** stepLabel que el Step usa hoy; sirve para confirmar que es el flujo de reporte */
  etiquetaActual?: string
}

/**
 * Pasos del flujo de reporte de hallazgos (5 pasos).
 * Fuente única de los nombres y títulos del flujo.
 */
export const PASOS_REPORTE: readonly PasoInfo[] = [
  { nombre: 'Ubicación', titulo: 'Registra el lugar', etiquetaActual: 'Ubicación' },
  { nombre: 'Datos', titulo: 'Describe qué encontraste', etiquetaActual: 'Identificación' },
  { nombre: 'Lugar', titulo: 'Estado actual del lugar', etiquetaActual: 'Condición y Acceso' },
  { nombre: 'Fuentes', opcional: true, etiquetaActual: 'Documentación' },
  { nombre: 'Fotos', etiquetaActual: 'Fotos y Videos' },
]

interface StepWrapperProps {
  /** Paso actual (1-based) */
  step: number
  /** Total de pasos del flujo */
  totalSteps: number
  /** Etiqueta corta del paso actual (ej: "Ubicación") */
  stepLabel: string
  /** Título principal del paso */
  title: string
  /** Subtítulo / instrucción breve */
  subtitle?: string
  /**
   * Nombres de todos los pasos para mostrar bajo la barra.
   * Si no se entrega y totalSteps coincide con el flujo de reporte (5),
   * se usa PASOS_REPORTE. En otro caso no se muestran nombres.
   */
  stepNames?: readonly PasoInfo[]
  children: React.ReactNode
}

export function StepWrapper({
  step,
  totalSteps,
  stepLabel,
  title,
  subtitle,
  stepNames,
  children,
}: StepWrapperProps) {
  const nombres =
    stepNames ?? (totalSteps === PASOS_REPORTE.length ? PASOS_REPORTE : undefined)

  // Solo el flujo de reporte reemplaza etiqueta y título: se verifica con el stepLabel original
  const pasoReporte =
    !stepNames && totalSteps === PASOS_REPORTE.length
      ? PASOS_REPORTE[step - 1]
      : undefined
  const esFlujoReporte = !!pasoReporte && pasoReporte.etiquetaActual === stepLabel
  const etiquetaFinal = esFlujoReporte ? pasoReporte!.nombre : stepLabel
  const tituloFinal = esFlujoReporte && pasoReporte!.titulo ? pasoReporte!.titulo : title

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '24px 20px 80px' }}>
      <div style={{ maxWidth: 520, margin: '0 auto' }}>

        {/* Barra de progreso */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 5, marginBottom: nombres ? 6 : 10 }}>
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 3,
                  borderRadius: 99,
                  background: i < step
                    ? 'var(--accent)'
                    : 'var(--surface-2)',
                  transition: 'background 300ms',
                }}
              />
            ))}
          </div>

          {/* Nombres de los pasos */}
          {nombres && (
            <div style={{ display: 'flex', gap: 5, marginBottom: 12 }}>
              {Array.from({ length: totalSteps }).map((_, i) => {
                const info = nombres[i]
                const n = i + 1
                const activo = n === step
                const hecho = n < step
                return (
                  <div
                    key={i}
                    aria-current={activo ? 'step' : undefined}
                    style={{ flex: 1, minWidth: 0 }}
                  >
                    <span
                      style={{
                        display: 'block',
                        fontSize: 8.5,
                        lineHeight: 1.25,
                        letterSpacing: '0.03em',
                        textTransform: 'uppercase',
                        fontWeight: activo ? 600 : 400,
                        color: activo
                          ? 'var(--accent)'
                          : hecho
                            ? 'var(--muted)'
                            : 'var(--faint)',
                      }}
                    >
                      {info?.nombre ?? ''}
                    </span>
                    {info?.opcional && (
                      <span
                        style={{
                          display: 'block',
                          fontSize: 7.5,
                          letterSpacing: '0.03em',
                          textTransform: 'uppercase',
                          color: 'var(--faint)',
                        }}
                      >
                        opcional
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* Eyebrow */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              display: 'block', width: 16, height: 1,
              background: 'var(--accent)', opacity: 0.6,
            }} />
            <span style={{
              fontSize: 10,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--accent)',
              opacity: 0.8,
            }}>
              Paso {step} de {totalSteps} — {etiquetaFinal}
            </span>
          </div>
        </div>

        {/* Título */}
        <h1 style={S.stepTitle}>{tituloFinal}</h1>

        {/* Subtítulo */}
        {subtitle && (
          <p style={S.stepSubtitle}>{subtitle}</p>
        )}

        {/* Contenido del paso */}
        <div style={S.stepCard}>
          {children}
        </div>

      </div>
    </div>
  )
}

export default StepWrapper
