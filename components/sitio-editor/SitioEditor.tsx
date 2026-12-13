'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import { useSitioEditor } from '@/components/sitio-editor/useSitioEditor'
import { PestanaDatos } from '@/components/sitio-editor/PestanaDatos'
import { PestanaArchivos } from '@/components/sitio-editor/PestanaArchivos'
import { AvisoEscritorio } from '@/components/sitio-editor/AvisoEscritorio'
import { PanelVistaPrevia } from '@/components/sitio-editor/PanelVistaPrevia'
import { BloqueRevision } from '@/components/sitio-editor/BloqueRevision'
import { BloquePublicacion } from '@/components/sitio-editor/BloquePublicacion'
import { ESTADO_UI, esRiesgo, textoUltimoAvance } from '@/lib/sitio-editor/reglas'
import * as S from '@/lib/ui/stepStyles'

interface SitioEditorProps {
  idReporte: string
  rutaVolver: string
  etiquetaVolver: string
}

type Pestana = 'datos' | 'archivos'

export function SitioEditor({ idReporte, rutaVolver, etiquetaVolver }: SitioEditorProps) {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const {
    reporte,
    form,
    permisos,
    rol,
    cargando,
    guardando,
    error,
    exito,
    hayCambios,
    setCampo,
    descartar,
    guardar,
    pasarAAmarillo,
    devolverAReportante,
    devolverInterna,
    publicar,
    devolverDesdeVerde,
  } = useSitioEditor(idReporte)

  const [pestana, setPestana] = useState<Pestana>('datos')
  const [verPrevia, setVerPrevia] = useState(false)
  const [clavePrevia, setClavePrevia] = useState(0)

  useEffect(() => {
    if (!authLoading && !user) router.push('/login')
  }, [authLoading, user, router])

  function cambiarPestana(nueva: Pestana) {
    setPestana(nueva)
    if (verPrevia) setClavePrevia((n) => n + 1)
  }

  function alternarPrevia() {
    setVerPrevia((v) => {
      if (!v) setClavePrevia((n) => n + 1)
      return !v
    })
  }

  function volver() {
    if (hayCambios && !window.confirm('Tienes cambios sin guardar. ¿Salir igual?')) return
    router.push(rutaVolver)
  }

  if (cargando) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div className="flex items-center gap-3 text-sm" style={{ color: 'var(--muted)' }}>
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span>Cargando sitio...</span>
        </div>
      </div>
    )
  }

  if (!user) return null

  if (!reporte || !permisos) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div style={{ textAlign: 'center', maxWidth: 360 }}>
          <p style={{ fontSize: 14, color: 'var(--ladrillo)', marginBottom: 16 }}>
            {error || 'Reporte no encontrado o no tienes permisos'}
          </p>
          <button
            type="button"
            onClick={() => router.push(rutaVolver)}
            style={{ ...S.btnSecondary, flex: 'none' }}
          >
            {etiquetaVolver}
          </button>
        </div>
      </div>
    )
  }

  const estado = ESTADO_UI[reporte.estado_validacion] ?? ESTADO_UI.rojo
  const avance = permisos.modo === 'revisor' ? textoUltimoAvance(reporte) : null
  const esPublicador = rol === 'partner' || rol === 'founder'
  const creado = reporte.timestamp_creado
    ? new Date(reporte.timestamp_creado).toLocaleString('es-CL', {
        dateStyle: 'long',
        timeStyle: 'short',
      })
    : ''

  const acciones = permisos.puedeEditar ? (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      {hayCambios && (
        <span style={{ fontSize: 12, color: 'var(--cobre)' }}>Cambios sin guardar</span>
      )}
      {hayCambios && (
        <button
          type="button"
          onClick={descartar}
          disabled={guardando}
          style={{ ...S.btnSecondary, flex: 'none', padding: '10px 16px' }}
        >
          Descartar
        </button>
      )}
      <button
        type="button"
        onClick={guardar}
        disabled={!hayCambios || guardando}
        style={{
          ...(!hayCambios || guardando ? S.btnPrimaryDisabled : S.btnPrimary),
          flex: 'none',
          padding: '10px 20px',
        }}
      >
        {guardando ? 'Guardando...' : 'Guardar cambios'}
      </button>
    </div>
  ) : null

  const estiloPestana = (activa: boolean): React.CSSProperties => ({
    flex: 1,
    padding: '10px 14px',
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    backgroundColor: activa ? 'var(--surface-2)' : 'transparent',
    color: activa ? 'var(--text)' : 'var(--muted)',
    border: activa ? '1px solid var(--border-m)' : '1px solid transparent',
  })

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 pb-28" style={{ backgroundColor: 'var(--bg)' }}>
      <div className={`${verPrevia ? 'max-w-7xl' : 'max-w-6xl'} mx-auto space-y-5`}>
        {/* Encabezado */}
        <div
          className="rounded-xl p-5 sm:p-6 border flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div style={{ minWidth: 0 }}>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <button
                type="button"
                onClick={volver}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  fontSize: 12,
                  color: 'var(--accent)',
                }}
              >
                ← {etiquetaVolver}
              </button>
              <span style={{ color: 'var(--faint)' }}>•</span>
              <span className="text-xs font-mono" style={{ color: 'var(--faint)' }}>
                ID: {reporte.id_reporte.slice(0, 8)}
              </span>
            </div>
            <h1
              className="font-display font-light text-2xl sm:text-3xl"
              style={{ color: 'var(--text)', overflowWrap: 'anywhere' }}
            >
              {form.nombre_reporte || 'Sin título'}
            </h1>
            {creado && (
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                Enviado el {creado}
              </p>
            )}
            {avance && (
              <p className="text-xs mt-1" style={{ color: 'var(--accent)' }}>
                {avance}
              </p>
            )}
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {esRiesgo(reporte.categoria_general) && (
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '3px 10px',
                    borderRadius: 20,
                    background: 'rgba(168,80,64,0.14)',
                    color: 'var(--ladrillo)',
                  }}
                >
                  Arqueología en riesgo
                </span>
              )}
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: 20,
                  background: estado.fondo,
                  color: estado.color,
                }}
              >
                {estado.etiqueta}
              </span>
              <button
                type="button"
                onClick={alternarPrevia}
                style={{
                  padding: '5px 12px',
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: 'pointer',
                  border: `1px solid ${verPrevia ? 'var(--accent)' : 'var(--border-m)'}`,
                  background: verPrevia ? 'rgba(143,181,164,0.12)' : 'var(--surface-2)',
                  color: verPrevia ? 'var(--accent)' : 'var(--text)',
                }}
              >
                {verPrevia ? 'Ocultar vista previa' : 'Vista previa'}
              </button>
            </div>
            {acciones}
          </div>
        </div>

        <AvisoEscritorio />

        {/* Mensajes */}
        {permisos.motivoBloqueo && <div style={S.infoBox}>{permisos.motivoBloqueo}</div>}
        {error && <div style={S.errorBox}>{error}</div>}
        {exito && <div style={S.successBox}>{exito}</div>}

        {/* Contenido principal + vista previa desplegable */}
        <div className="flex items-start gap-6">
          <div className="flex-1 min-w-0 space-y-5">
            {/* Pestañas */}
            <div
              style={{
                display: 'flex',
                gap: 4,
                padding: 4,
                borderRadius: 12,
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
              }}
            >
              <button
                type="button"
                onClick={() => cambiarPestana('datos')}
                style={estiloPestana(pestana === 'datos')}
              >
                Datos del sitio
              </button>
              <button
                type="button"
                onClick={() => cambiarPestana('archivos')}
                style={estiloPestana(pestana === 'archivos')}
              >
                Archivos
              </button>
            </div>

            {pestana === 'datos' ? (
              <PestanaDatos form={form} setCampo={setCampo} permisos={permisos} />
            ) : (
              <PestanaArchivos idReporte={reporte.id_reporte} permisos={permisos} />
            )}

            {/* Acciones al final de la página */}
            {acciones && pestana === 'datos' && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>{acciones}</div>
            )}

            {/* Bloque de revisión (solo revisores) */}
            {permisos.modo === 'revisor' && (
              <BloqueRevision
                reporte={reporte}
                guardando={guardando}
                onPasarAAmarillo={pasarAAmarillo}
                onDevolverAReportante={devolverAReportante}
                onDevolverInterna={devolverInterna}
              />
            )}

            {/* Bloque de accesibilidad y publicación (partner y founder) */}
            {esPublicador && (
              <BloquePublicacion
                reporte={reporte}
                guardando={guardando}
                onPublicar={publicar}
                onDevolverDesdeVerde={devolverDesdeVerde}
              />
            )}
          </div>

          {verPrevia && (
            <PanelVistaPrevia
              idReporte={reporte.id_reporte}
              form={form}
              claveRefresco={clavePrevia}
              alCerrar={() => setVerPrevia(false)}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default SitioEditor
