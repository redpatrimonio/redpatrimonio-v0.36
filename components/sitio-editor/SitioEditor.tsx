'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { useSitioEditor } from '@/components/sitio-editor/useSitioEditor'
import { PestanaDatos } from '@/components/sitio-editor/PestanaDatos'
import { AvisoEscritorio } from '@/components/sitio-editor/AvisoEscritorio'
import { ESTADO_UI, esRiesgo, textoUltimoAvance } from '@/lib/sitio-editor/reglas'
import * as S from '@/lib/ui/stepStyles'

const supabase = createClient()

interface SitioEditorProps {
  idReporte: string
  rutaVolver: string
  etiquetaVolver: string
}

type Pestana = 'datos' | 'archivos'

interface Medio {
  id_medio: string
  url_publica: string
  descripcion_imagen: string | null
  tipo_medio: string | null
  titulo: string | null
}

const ETIQUETA_LINK: Record<string, string> = {
  link_360: 'Tour 360°',
  link_video: 'Video externo',
  link_3d: 'Modelo 3D',
}

/** Vista de archivos solo lectura (E1). En el Sprint E2 se reemplaza por la pestaña editable. */
function ArchivosSoloLectura({ idReporte }: { idReporte: string }) {
  const [medios, setMedios] = useState<Medio[]>([])
  const [cargando, setCargando] = useState(true)
  const [ampliada, setAmpliada] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    async function cargar() {
      const { data } = await supabase
        .from('reportes_medios')
        .select('id_medio, url_publica, descripcion_imagen, tipo_medio, titulo, prioridad_visualizacion')
        .eq('id_reporte', idReporte)
        .order('prioridad_visualizacion', { ascending: false })
      if (activo) {
        setMedios((data as Medio[] | null) ?? [])
        setCargando(false)
      }
    }
    cargar()
    return () => {
      activo = false
    }
  }, [idReporte])

  const fotos = medios.filter((m) => m.tipo_medio === 'foto' || m.tipo_medio === null)
  const videos = medios.filter((m) => m.tipo_medio === 'video')
  const links = medios.filter((m) => m.tipo_medio !== null && m.tipo_medio.startsWith('link_'))

  const tarjeta: React.CSSProperties = {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 14,
    padding: 20,
  }
  const titulo: React.CSSProperties = {
    margin: '0 0 14px',
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: 'var(--muted)',
  }

  if (cargando) {
    return <p style={{ fontSize: 13, color: 'var(--muted)' }}>Cargando archivos...</p>
  }

  return (
    <div className="space-y-5">
      <section style={tarjeta}>
        <h2 style={titulo}>Fotos ({fotos.length})</h2>
        {fotos.length === 0 ? (
          <p style={S.fieldHint}>Este reporte no tiene fotografías.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {fotos.map((foto) => (
              <button
                key={foto.id_medio}
                type="button"
                onClick={() => setAmpliada(foto.url_publica)}
                style={{
                  padding: 0,
                  border: '1px solid var(--border-m)',
                  borderRadius: 12,
                  overflow: 'hidden',
                  background: 'var(--surface-2)',
                  cursor: 'pointer',
                  aspectRatio: '1 / 1',
                }}
              >
                <img
                  src={foto.url_publica}
                  alt={foto.descripcion_imagen || 'Foto del sitio'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </button>
            ))}
          </div>
        )}
      </section>

      {videos.length > 0 && (
        <section style={tarjeta}>
          <h2 style={titulo}>Videos ({videos.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {videos.map((v) => (
              <a
                key={v.id_medio}
                href={v.url_publica}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 13, color: 'var(--accent)' }}
              >
                {v.descripcion_imagen || 'Ver video'}
              </a>
            ))}
          </div>
        </section>
      )}

      {links.length > 0 && (
        <section style={tarjeta}>
          <h2 style={titulo}>Links externos</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {links.map((l) => (
              <a
                key={l.id_medio}
                href={l.url_publica}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 13, color: 'var(--accent)', overflowWrap: 'anywhere' }}
              >
                {l.titulo || ETIQUETA_LINK[l.tipo_medio ?? ''] || 'Link'}: {l.url_publica}
              </a>
            ))}
          </div>
        </section>
      )}

      <div style={S.infoBox}>
        Pronto podrás agregar, quitar y ordenar fotos, videos, PDFs y links desde esta pestaña.
      </div>

      {ampliada && (
        <div
          onClick={() => setAmpliada(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <img
            src={ampliada}
            alt="Foto ampliada"
            style={{ maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: 12 }}
          />
        </div>
      )}
    </div>
  )
}

export function SitioEditor({ idReporte, rutaVolver, etiquetaVolver }: SitioEditorProps) {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const {
    reporte,
    form,
    permisos,
    cargando,
    guardando,
    error,
    exito,
    hayCambios,
    setCampo,
    descartar,
    guardar,
  } = useSitioEditor(idReporte)

  const [pestana, setPestana] = useState<Pestana>('datos')

  useEffect(() => {
    if (!authLoading && !user) router.push('/login')
  }, [authLoading, user, router])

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
      <div className="max-w-6xl mx-auto space-y-5">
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
            </div>
            {acciones}
          </div>
        </div>

        <AvisoEscritorio />

        {/* Mensajes */}
        {permisos.motivoBloqueo && <div style={S.infoBox}>{permisos.motivoBloqueo}</div>}
        {error && <div style={S.errorBox}>{error}</div>}
        {exito && <div style={S.successBox}>{exito}</div>}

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
          <button type="button" onClick={() => setPestana('datos')} style={estiloPestana(pestana === 'datos')}>
            Datos del sitio
          </button>
          <button
            type="button"
            onClick={() => setPestana('archivos')}
            style={estiloPestana(pestana === 'archivos')}
          >
            Archivos
          </button>
        </div>

        {pestana === 'datos' ? (
          <PestanaDatos form={form} setCampo={setCampo} permisos={permisos} />
        ) : (
          <ArchivosSoloLectura idReporte={reporte.id_reporte} />
        )}

        {/* Acciones al final de la página */}
        {acciones && pestana === 'datos' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>{acciones}</div>
        )}
      </div>
    </div>
  )
}

export default SitioEditor
