'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  FichaSitio,
  type FichaFoto,
  type FichaLink,
  type FichaPublicacion,
} from '@/components/sitio/FichaSitio'
import type { ReporteEditable } from '@/lib/sitio-editor/reglas'

const supabase = createClient()

interface PanelVistaPreviaProps {
  idReporte: string
  form: Partial<ReporteEditable>
  claveRefresco: number
  alCerrar: () => void
}

const ETIQUETA_LINK: Record<string, string> = {
  link_360: 'Tour 360°',
  link_video: 'Video externo',
  link_3d: 'Modelo 3D',
}

export function PanelVistaPrevia({
  idReporte,
  form,
  claveRefresco,
  alCerrar,
}: PanelVistaPreviaProps) {
  const [fotos, setFotos] = useState<FichaFoto[]>([])
  const [links, setLinks] = useState<FichaLink[]>([])
  const [publicaciones, setPublicaciones] = useState<FichaPublicacion[]>([])

  useEffect(() => {
    let activo = true
    async function cargar() {
      const [{ data: mediosData }, { data: pubData }] = await Promise.all([
        supabase
          .from('reportes_medios')
          .select('url_publica, descripcion_imagen, tipo_medio, titulo, prioridad_visualizacion')
          .eq('id_reporte', idReporte)
          .order('prioridad_visualizacion', { ascending: false })
          .order('fecha_carga', { ascending: true }),
        supabase
          .from('sitios_publicaciones')
          .select('publicaciones(titulo, autor, año, url_pdf)')
          .eq('id_reporte', idReporte),
      ])

      if (!activo) return

      const medios = (mediosData ?? []) as {
        url_publica: string
        descripcion_imagen: string | null
        tipo_medio: string | null
        titulo: string | null
      }[]

      setFotos(
        medios
          .filter((m) => m.tipo_medio === 'foto' || m.tipo_medio === null)
          .map((m) => ({ url: m.url_publica, descripcion: m.descripcion_imagen }))
      )

      setLinks(
        medios
          .filter((m) => m.tipo_medio !== null && m.tipo_medio.startsWith('link_'))
          .map((m) => ({
            url: m.url_publica,
            titulo: m.titulo || ETIQUETA_LINK[m.tipo_medio ?? ''] || 'Link externo',
          }))
      )

      const pubs: FichaPublicacion[] = ((pubData as unknown[] | null) ?? [])
        .map((row) => {
          const p = (
            row as {
              publicaciones: {
                titulo: string
                autor: string | null
                año: number | null
                url_pdf: string | null
              } | null
            }
          ).publicaciones
          if (!p) return null
          return {
            titulo: p.titulo,
            autor: p.autor,
            anio: p.año,
            url_pdf: p.url_pdf,
          }
        })
        .filter((x): x is FichaPublicacion => x !== null)

      setPublicaciones(pubs)
    }
    cargar()
    return () => {
      activo = false
    }
  }, [idReporte, claveRefresco])

  const ficha = (
    <FichaSitio
      datos={{
        titulo: form.nombre_reporte || '',
        descripcion_breve: form.descripcion_breve,
        region: form.region,
        comuna: form.comuna,
        categoria_sitio: form.categoria_sitio,
        categoria_general: form.categoria_general,
        tipologia_especifica: form.tipologia_especifica,
        cultura_asociada: form.cultura_asociada,
        periodo_cronologico: form.periodo_cronologico,
        nivel_proteccion: form.nivel_proteccion,
        nivel_acceso: form.nivel_acceso,
        estado_conservacion: form.estado_conservacion,
        condicion_emplazamiento: form.condicion_emplazamiento,
        uso_suelo_actual: form.uso_suelo_actual,
        uso_suelo_otro: form.uso_suelo_otro,
        descripcion_ubicacion: form.descripcion_ubicacion,
        amenazas: form.amenazas,
      }}
      fotos={fotos}
      links={links}
      publicaciones={publicaciones}
    />
  )

  const barraSuperior = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 14px',
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--muted)',
        }}
      >
        Vista previa móvil
      </span>
      <button
        type="button"
        onClick={alCerrar}
        aria-label="Cerrar vista previa"
        style={{
          background: 'none',
          border: 'none',
          padding: '2px 6px',
          cursor: 'pointer',
          fontSize: 14,
          color: 'var(--muted)',
        }}
      >
        ✕
      </button>
    </div>
  )

  return (
    <>
      {/* Escritorio: marco móvil fijo a la derecha (~375 px) */}
      <aside className="hidden lg:block lg:sticky lg:top-6" style={{ width: 375, flexShrink: 0 }}>
        <div
          style={{
            borderRadius: 20,
            overflow: 'hidden',
            border: '1px solid var(--border-m)',
            background: 'var(--bg)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
          }}
        >
          {barraSuperior}
          <div style={{ maxHeight: 'calc(100vh - 110px)', overflowY: 'auto' }}>{ficha}</div>
        </div>
      </aside>

      {/* Móvil: pantalla completa */}
      <div
        className="lg:hidden fixed inset-0 z-50 flex flex-col"
        style={{ background: 'var(--bg)' }}
      >
        {barraSuperior}
        <div style={{ flex: 1, overflowY: 'auto' }}>{ficha}</div>
      </div>
    </>
  )
}

export default PanelVistaPrevia
