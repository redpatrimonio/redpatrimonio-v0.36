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
  nombre: string
  opcional?: boolean
}

/** Pasos del flujo de reporte de hallazgos (5 pasos). */
export const PASOS_REPORTE: readonly PasoInfo[] = [
  { nombre: 'Ubicación' },
  { nombre: 'Caracterización' },
  { nombre: 'Condición y acceso' },
  { nombre: 'Documentación', opcional: true },
  { nombre: 'Fotos' },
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
                        fontSize: 9.5,
                        lineHeight: 1.25,
                        fontWeight: activo ? 600 : 400,
                        color: activo
                          ? 'var(--accent)'
                          : hecho
                            ? 'var(--muted)'
                            : 'var(--faint)',
                        wordBreak: 'break-word',
                      }}
                    >
                      {info?.nombre ?? ''}
                    </span>
                    {info?.opcional && (
                      <span style={{ display: 'block', fontSize: 8.5, color: 'var(--faint)' }}>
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
              Paso {step} de {totalSteps} — {stepLabel}
            </span>
          </div>
        </div>

        {/* Título */}
        <h1 style={S.stepTitle}>{title}</h1>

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
