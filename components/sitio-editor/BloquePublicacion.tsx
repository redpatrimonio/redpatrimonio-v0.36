'use client'

import { useEffect, useState } from 'react'
import { ORIGEN_ACCESO, NIVEL_ACCESIBILIDAD } from '@/lib/constants/accesibilidad'
import { calcularCodigoAccesibilidad } from '@/lib/utils/accesibilidad'
import type { ReporteEditable } from '@/lib/sitio-editor/reglas'
import * as S from '@/lib/ui/stepStyles'

type OrigenAcceso = 'publico' | 'privado'
type NivelAccesibilidad = 'abierto' | 'controlado' | 'protegido' | 'restringido'

type ReporteConAccesibilidad = ReporteEditable & {
  origen_acceso?: string | null
  nivel_accesibilidad?: string | null
  codigo_accesibilidad?: string | null
}

interface BloquePublicacionProps {
  reporte: ReporteConAccesibilidad
  guardando: boolean
  onPublicar: (origen: OrigenAcceso, nivel: NivelAccesibilidad) => Promise<boolean>
  onDevolverDesdeVerde: (destino: 'amarillo' | 'rojo', motivo: string) => Promise<boolean>
}

export function BloquePublicacion({
  reporte,
  guardando,
  onPublicar,
  onDevolverDesdeVerde,
}: BloquePublicacionProps) {
  const [origen, setOrigen] = useState<OrigenAcceso>(
    (reporte.origen_acceso as OrigenAcceso) || 'publico'
  )
  const [nivel, setNivel] = useState<NivelAccesibilidad>(
    (reporte.nivel_accesibilidad as NivelAccesibilidad) || 'abierto'
  )
  const [devolverDestino, setDevolverDestino] = useState<'amarillo' | 'rojo' | null>(null)
  const [motivo, setMotivo] = useState('')

  useEffect(() => {
    if (reporte.origen_acceso) setOrigen(reporte.origen_acceso as OrigenAcceso)
    if (reporte.nivel_accesibilidad) setNivel(reporte.nivel_accesibilidad as NivelAccesibilidad)
  }, [reporte.origen_acceso, reporte.nivel_accesibilidad])

  const codigo = calcularCodigoAccesibilidad(origen, nivel)
  const esVerde = reporte.estado_validacion === 'verde'
  const esAmarillo = reporte.estado_validacion === 'amarillo'

  async function confirmarPublicacion() {
    if (
      !window.confirm(
        `¿Publicar este sitio en estado Verde (Código ${codigo})? Quedará visible en el mapa público.`
      )
    ) {
      return
    }
    await onPublicar(origen, nivel)
  }

  async function confirmarDevolucionVerde() {
    if (!devolverDestino) return
    const ok = await onDevolverDesdeVerde(devolverDestino, motivo)
    if (ok) {
      setDevolverDestino(null)
      setMotivo('')
    }
  }

  return (
    <section
      style={{
        background: 'var(--surface)',
        border: '1px solid rgba(143,181,164,0.35)',
        borderRadius: 14,
        padding: 20,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap',
          paddingBottom: 12,
          marginBottom: 16,
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--musgo)' }} />
          <h2
            style={{
              margin: 0,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--muted)',
            }}
          >
            Accesibilidad y publicación (Partner / Founder)
          </h2>
        </div>

        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            padding: '3px 10px',
            borderRadius: 20,
            background: 'rgba(143,181,164,0.14)',
            color: 'var(--accent)',
            border: '1px solid rgba(143,181,164,0.35)',
          }}
        >
          Código {codigo}
        </span>
      </div>

      {esVerde ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', lineHeight: 1.55 }}>
            Sitio publicado en el mapa con origen <strong>{origen}</strong> y nivel{' '}
            <strong>{nivel}</strong> (Código <strong>{reporte.codigo_accesibilidad || codigo}</strong>).
            Para corregirlo, devuélvelo primero: saldrá temporalmente del mapa hasta volver a publicarse.
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={guardando}
              onClick={() =>
                setDevolverDestino((d) => (d === 'amarillo' ? null : 'amarillo'))
              }
              style={{ ...S.btnSecondary, flex: 'none', padding: '10px 16px' }}
            >
              Devolver a Amarillo
            </button>
            <button
              type="button"
              disabled={guardando}
              onClick={() => setDevolverDestino((d) => (d === 'rojo' ? null : 'rojo'))}
              style={{ ...S.btnSecondary, flex: 'none', padding: '10px 16px' }}
            >
              Devolver a Rojo
            </button>
          </div>

          {devolverDestino && (
            <div
              style={{
                padding: 14,
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--border-m)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <p style={{ margin: 0, fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>
                El sitio saldrá del mapa público y pasará a estado{' '}
                {devolverDestino === 'amarillo' ? 'Amarillo' : 'Rojo'}.
              </p>
              <input
                type="text"
                value={motivo}
                disabled={guardando}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Motivo para el historial (opcional)"
                style={S.input}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  disabled={guardando}
                  onClick={confirmarDevolucionVerde}
                  style={{ ...S.btnPrimary, flex: 'none', padding: '8px 16px' }}
                >
                  Confirmar devolución
                </button>
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => {
                    setDevolverDestino(null)
                    setMotivo('')
                  }}
                  style={{ ...S.btnSecondary, flex: 'none', padding: '8px 16px' }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label style={S.fieldLabel}>
                Origen de acceso <span style={S.required}>*</span>
              </label>
              <select
                value={origen}
                disabled={guardando}
                onChange={(e) => setOrigen(e.target.value as OrigenAcceso)}
                style={S.select}
              >
                {ORIGEN_ACCESO.map((o) => (
                  <option key={o} value={o}>
                    {o === 'publico' ? 'Público' : 'Privado'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={S.fieldLabel}>
                Nivel de accesibilidad <span style={S.required}>*</span>
              </label>
              <select
                value={nivel}
                disabled={guardando}
                onChange={(e) => setNivel(e.target.value as NivelAccesibilidad)}
                style={S.select}
              >
                {NIVEL_ACCESIBILIDAD.map((n) => (
                  <option key={n} value={n}>
                    {n.charAt(0).toUpperCase() + n.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p style={{ ...S.fieldHint, margin: 0 }}>
            A: visible para todos · B: área difusa para público, preciso para expertos · C: solo expertos.
          </p>

          <div>
            <button
              type="button"
              disabled={guardando || !esAmarillo}
              onClick={confirmarPublicacion}
              style={{
                ...(guardando || !esAmarillo ? S.btnPrimaryDisabled : S.btnPrimary),
                flex: 'none',
                padding: '10px 22px',
              }}
            >
              {guardando
                ? 'Publicando...'
                : esAmarillo
                  ? `Publicar → Verde (Código ${codigo})`
                  : 'Pasa primero a Amarillo para publicar'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default BloquePublicacion
