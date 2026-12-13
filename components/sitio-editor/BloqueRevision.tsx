'use client'

import { useEffect, useState } from 'react'
import { esRiesgo, type ReporteEditable } from '@/lib/sitio-editor/reglas'
import * as S from '@/lib/ui/stepStyles'

type ReporteConExtras = ReporteEditable & {
  notas_revision?: string | null
  autor_reporte?: string | null
  correo_usuario_contacto?: string | null
  temporalidad_riesgo?: string | null
  nombre_proyecto?: string | null
  infractor_conocido?: boolean | null
  infractor_nombre?: string | null
  infractor_contacto?: string | null
  observaciones_denuncia?: string | null
}

interface BloqueRevisionProps {
  reporte: ReporteConExtras
  guardando: boolean
  onPasarAAmarillo: (notas: string) => Promise<boolean>
  onDevolverAReportante: (motivo: string, notas: string) => Promise<boolean>
  onDevolverInterna: (motivo: string, notas: string) => Promise<boolean>
}

const TEMPO_LABEL: Record<string, string> = {
  pasado: 'Ya ocurrió',
  activo: 'Está ocurriendo actualmente',
  inminente: 'Riesgo inminente',
}

export function BloqueRevision({
  reporte,
  guardando,
  onPasarAAmarillo,
  onDevolverAReportante,
  onDevolverInterna,
}: BloqueRevisionProps) {
  const [notas, setNotas] = useState(reporte.notas_revision ?? '')
  const [motivo, setMotivo] = useState('')
  const [modoDevolucion, setModoDevolucion] = useState<'reportante' | 'interna' | null>(null)

  useEffect(() => {
    setNotas(reporte.notas_revision ?? '')
  }, [reporte.notas_revision])

  const riesgo = esRiesgo(reporte.categoria_general)
  const esRojo = reporte.estado_validacion === 'rojo'
  const esAmarillo = reporte.estado_validacion === 'amarillo'
  const esVerde = reporte.estado_validacion === 'verde'

  async function confirmarAmarillo() {
    if (
      !window.confirm(
        '¿Confirmas pasar este reporte a estado Amarillo (listo para publicación)?'
      )
    ) {
      return
    }
    await onPasarAAmarillo(notas)
  }

  async function confirmarDevolucion() {
    if (!modoDevolucion) return
    const ok =
      modoDevolucion === 'reportante'
        ? await onDevolverAReportante(motivo, notas)
        : await onDevolverInterna(motivo, notas)
    if (ok) {
      setMotivo('')
      setModoDevolucion(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Bloque Denuncia (solo si el reporte es de Arqueología en riesgo) */}
      {riesgo && (
        <section
          style={{
            background: 'rgba(168,80,64,0.08)',
            border: '1px solid rgba(168,80,64,0.32)',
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
              marginBottom: 14,
              borderBottom: '1px solid rgba(168,80,64,0.22)',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--ladrillo)',
              }}
            >
              Denuncia · Arqueología en riesgo
            </h2>
            {reporte.temporalidad_riesgo && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '2px 10px',
                  borderRadius: 20,
                  background: 'rgba(168,80,64,0.18)',
                  color: 'var(--ladrillo)',
                }}
              >
                {TEMPO_LABEL[reporte.temporalidad_riesgo] ?? reporte.temporalidad_riesgo}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs" style={{ color: 'var(--text)' }}>
            {reporte.nombre_proyecto && (
              <div>
                <span style={{ color: 'var(--muted)' }}>Proyecto u obra: </span>
                {reporte.nombre_proyecto}
              </div>
            )}
            {reporte.infractor_nombre && (
              <div>
                <span style={{ color: 'var(--muted)' }}>Presunto infractor: </span>
                {reporte.infractor_nombre}
              </div>
            )}
            {reporte.infractor_contacto && (
              <div>
                <span style={{ color: 'var(--muted)' }}>Contacto infractor: </span>
                {reporte.infractor_contacto}
              </div>
            )}
            {reporte.observaciones_denuncia && (
              <div className="sm:col-span-2">
                <span style={{ color: 'var(--muted)' }}>Observaciones: </span>
                {reporte.observaciones_denuncia}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Bloque Revisión (solo revisores) */}
      <section
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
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
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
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
              Revisión técnica (interno)
            </h2>
          </div>

          {/* Accesos rápidos al informante si autorizó contacto */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: 12 }}>
            {reporte.autor_reporte && (
              <span style={{ color: 'var(--muted)' }}>Reportante: {reporte.autor_reporte}</span>
            )}
            {reporte.telefono_usuario_contacto && (
              <a
                href={`tel:${reporte.telefono_usuario_contacto.replace(/\s+/g, '')}`}
                style={{ color: 'var(--accent)' }}
              >
                {reporte.telefono_usuario_contacto}
              </a>
            )}
            {reporte.correo_usuario_contacto && (
              <a href={`mailto:${reporte.correo_usuario_contacto}`} style={{ color: 'var(--accent)' }}>
                {reporte.correo_usuario_contacto}
              </a>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={S.fieldLabel}>Notas internas de revisión</label>
            <textarea
              value={notas}
              disabled={guardando || esVerde}
              rows={3}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Observaciones internas entre revisores (no visibles para el reportante)..."
              style={S.textarea}
            />
          </div>

          {esVerde ? (
            <div style={S.infoBox}>
              Este reporte está publicado (Verde). Para modificarlo debe devolverse primero.
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              {esRojo && (
                <button
                  type="button"
                  disabled={guardando}
                  onClick={confirmarAmarillo}
                  style={{ ...S.btnPrimary, flex: 'none', padding: '10px 20px' }}
                >
                  {guardando ? 'Procesando...' : 'Pasar a Amarillo'}
                </button>
              )}

              {(esRojo || esAmarillo) && (
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() =>
                    setModoDevolucion((m) => (m === 'reportante' ? null : 'reportante'))
                  }
                  style={{ ...S.btnSecondary, flex: 'none', padding: '10px 16px' }}
                >
                  Devolver al reportante
                </button>
              )}

              {esAmarillo && (
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => setModoDevolucion((m) => (m === 'interna' ? null : 'interna'))}
                  style={{ ...S.btnSecondary, flex: 'none', padding: '10px 16px' }}
                >
                  Devolver a Rojo (interno)
                </button>
              )}
            </div>
          )}

          {modoDevolucion && (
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
                {modoDevolucion === 'reportante'
                  ? 'Devolver al reportante (vuelve a Rojo y se habilita su edición)'
                  : 'Devolución interna a Rojo (el reportante no puede editar)'}
              </p>
              <input
                type="text"
                value={motivo}
                disabled={guardando}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Motivo interno para el historial (opcional)"
                style={S.input}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  disabled={guardando}
                  onClick={confirmarDevolucion}
                  style={{ ...S.btnPrimary, flex: 'none', padding: '8px 16px' }}
                >
                  Confirmar devolución
                </button>
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => {
                    setModoDevolucion(null)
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
      </section>
    </div>
  )
}

export default BloqueRevision
