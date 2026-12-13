'use client'

import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/auth/AuthProvider'

const supabase = createClient()

export interface MedioItem {
  id_medio: string
  url_publica: string
  descripcion_imagen: string | null
  tipo_medio: string | null
  titulo: string | null
  prioridad_visualizacion: number | null
}

export interface PublicacionItem {
  id_relacion: string
  id_publicacion: string
  titulo: string
  autor: string | null
  año: number | null
  referencia: string | null
  url_pdf: string | null
}

export type TipoLink = 'link_360' | 'link_video' | 'link_3d'

export interface NuevaPublicacion {
  file: File
  titulo: string
  autor: string
  anio: string
  referencia: string
}

const MAX_FOTOS = 10
const MAX_VIDEOS = 3
const MAX_FOTO_BYTES = 10 * 1024 * 1024
const MAX_VIDEO_BYTES = 50 * 1024 * 1024
const MAX_PDF_BYTES = 20 * 1024 * 1024

export const ETIQUETA_LINK: Record<TipoLink, string> = {
  link_360: 'Tour 360°',
  link_video: 'Video externo',
  link_3d: 'Modelo 3D',
}

function mensajeError(err: unknown): string {
  if (err instanceof Error) return err.message
  if (typeof err === 'object' && err !== null && 'message' in err) {
    return String((err as { message: unknown }).message)
  }
  return 'Error inesperado al procesar el archivo'
}

export function useArchivosSitio(idReporte: string) {
  const { user } = useAuth()
  const [medios, setMedios] = useState<MedioItem[]>([])
  const [publicaciones, setPublicaciones] = useState<PublicacionItem[]>([])
  const [cargando, setCargando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  const fotos = medios.filter((m) => m.tipo_medio === 'foto' || m.tipo_medio === null)
  const videos = medios.filter((m) => m.tipo_medio === 'video')
  const links = medios.filter((m) => m.tipo_medio !== null && m.tipo_medio.startsWith('link_'))

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const [{ data: mediosData, error: mErr }, { data: pubData, error: pErr }] = await Promise.all([
        supabase
          .from('reportes_medios')
          .select('id_medio, url_publica, descripcion_imagen, tipo_medio, titulo, prioridad_visualizacion')
          .eq('id_reporte', idReporte)
          .order('prioridad_visualizacion', { ascending: false })
          .order('fecha_carga', { ascending: true }),
        supabase
          .from('sitios_publicaciones')
          .select('id_relacion, id_publicacion, publicaciones(titulo, autor, año, referencia, url_pdf)')
          .eq('id_reporte', idReporte),
      ])

      if (mErr) throw mErr
      if (pErr) throw pErr

      setMedios((mediosData as MedioItem[] | null) ?? [])

      const pubs: PublicacionItem[] = ((pubData as unknown[] | null) ?? [])
        .map((row) => {
          const r = row as {
            id_relacion: string
            id_publicacion: string
            publicaciones: {
              titulo: string
              autor: string | null
              año: number | null
              referencia: string | null
              url_pdf: string | null
            } | null
          }
          if (!r.publicaciones) return null
          return {
            id_relacion: r.id_relacion,
            id_publicacion: r.id_publicacion,
            ...r.publicaciones,
          }
        })
        .filter((x): x is PublicacionItem => x !== null)

      setPublicaciones(pubs)
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setCargando(false)
    }
  }, [idReporte])

  useEffect(() => {
    cargar()
  }, [cargar])

  async function sincronizarPortada(listaFotos: MedioItem[]) {
    const portada = listaFotos[0]?.url_publica ?? null
    await supabase
      .from('reportes_nuevos')
      .update({ imagen_url: portada })
      .eq('id_reporte', idReporte)
  }

  async function subirFotos(files: File[]) {
    if (!files.length) return
    if (fotos.length + files.length > MAX_FOTOS) {
      setError(`Máximo ${MAX_FOTOS} fotos por reporte`)
      return
    }
    if (files.some((f) => f.size > MAX_FOTO_BYTES)) {
      setError('Cada foto debe pesar máximo 10 MB')
      return
    }

    setOcupado(true)
    setError('')
    setExito('')
    try {
      const basePrioridad = fotos.length === 0 ? files.length : 0
      const nuevas: MedioItem[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const ruta = `reportes/${idReporte}/${Date.now()}-${i}-${file.name}`
        const { error: upErr } = await supabase.storage.from('fotos').upload(ruta, file)
        if (upErr) throw upErr
        const { data: urlData } = supabase.storage.from('fotos').getPublicUrl(ruta)
        const prioridad = fotos.length === 0 ? basePrioridad - i : 0
        const { data: ins, error: insErr } = await supabase
          .from('reportes_medios')
          .insert({
            id_reporte: idReporte,
            url_publica: urlData.publicUrl,
            tipo_medio: 'foto',
            descripcion_imagen: `Foto ${fotos.length + i + 1}`,
            prioridad_visualizacion: prioridad,
          })
          .select('id_medio, url_publica, descripcion_imagen, tipo_medio, titulo, prioridad_visualizacion')
          .single()
        if (insErr) throw insErr
        if (ins) nuevas.push(ins as MedioItem)
      }

      const listaActualizada = [...fotos, ...nuevas]
      if (fotos.length === 0 && listaActualizada.length > 0) {
        await sincronizarPortada(listaActualizada)
      }
      await cargar()
      setExito(files.length === 1 ? 'Foto agregada' : `${files.length} fotos agregadas`)
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setOcupado(false)
    }
  }

  async function moverFoto(indice: number, delta: -1 | 1) {
    const destino = indice + delta
    if (destino < 0 || destino >= fotos.length) return

    setOcupado(true)
    setError('')
    setExito('')
    try {
      const reordenadas = [...fotos]
      const [movida] = reordenadas.splice(indice, 1)
      reordenadas.splice(destino, 0, movida)

      // Mayor prioridad_visualizacion = aparece primero (índice 0 es portada)
      await Promise.all(
        reordenadas.map((foto, i) =>
          supabase
            .from('reportes_medios')
            .update({ prioridad_visualizacion: reordenadas.length - i })
            .eq('id_medio', foto.id_medio)
        )
      )

      if (indice === 0 || destino === 0) {
        await sincronizarPortada(reordenadas)
      }
      await cargar()
      setExito('Orden de fotos actualizado')
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setOcupado(false)
    }
  }

  async function eliminarMedio(medio: MedioItem) {
    setOcupado(true)
    setError('')
    setExito('')
    try {
      // Solo se borra el registro en reportes_medios; el archivo queda en Storage
      const { error: delErr } = await supabase
        .from('reportes_medios')
        .delete()
        .eq('id_medio', medio.id_medio)
      if (delErr) throw delErr

      const esFoto = medio.tipo_medio === 'foto' || medio.tipo_medio === null
      if (esFoto && fotos[0]?.id_medio === medio.id_medio) {
        const restantes = fotos.filter((f) => f.id_medio !== medio.id_medio)
        await sincronizarPortada(restantes)
      }
      await cargar()
      setExito('Archivo eliminado del reporte')
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setOcupado(false)
    }
  }

  async function subirVideos(files: File[]) {
    if (!files.length) return
    if (videos.length + files.length > MAX_VIDEOS) {
      setError(`Máximo ${MAX_VIDEOS} videos por reporte`)
      return
    }
    if (files.some((f) => f.size > MAX_VIDEO_BYTES)) {
      setError('Cada video debe pesar máximo 50 MB')
      return
    }

    setOcupado(true)
    setError('')
    setExito('')
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const ruta = `reportes/${idReporte}/${Date.now()}-${i}-${file.name}`
        const { error: upErr } = await supabase.storage.from('videos').upload(ruta, file)
        if (upErr) throw upErr
        const { data: urlData } = supabase.storage.from('videos').getPublicUrl(ruta)
        const { error: insErr } = await supabase.from('reportes_medios').insert({
          id_reporte: idReporte,
          url_publica: urlData.publicUrl,
          tipo_medio: 'video',
          descripcion_imagen: file.name,
          prioridad_visualizacion: 0,
        })
        if (insErr) throw insErr
      }
      await cargar()
      setExito(files.length === 1 ? 'Video agregado' : `${files.length} videos agregados`)
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setOcupado(false)
    }
  }

  async function agregarLink(tipo: TipoLink, url: string, titulo: string) {
    const limpio = url.trim()
    if (!limpio) {
      setError('Ingresa una URL válida')
      return false
    }
    setOcupado(true)
    setError('')
    setExito('')
    try {
      const { error: insErr } = await supabase.from('reportes_medios').insert({
        id_reporte: idReporte,
        url_publica: limpio,
        tipo_medio: tipo,
        titulo: titulo.trim() || ETIQUETA_LINK[tipo],
        prioridad_visualizacion: 0,
      })
      if (insErr) throw insErr
      await cargar()
      setExito('Link agregado')
      return true
    } catch (err) {
      setError(mensajeError(err))
      return false
    } finally {
      setOcupado(false)
    }
  }

  async function subirPublicacion(pub: NuevaPublicacion) {
    if (!user) {
      setError('Debes iniciar sesión para subir publicaciones')
      return false
    }
    if (!pub.titulo.trim()) {
      setError('El título de la publicación es obligatorio')
      return false
    }
    if (pub.file.size > MAX_PDF_BYTES) {
      setError('El PDF debe pesar máximo 20 MB')
      return false
    }

    setOcupado(true)
    setError('')
    setExito('')
    try {
      const ruta = `${user.id}/${Date.now()}-${pub.file.name}`
      const { error: upErr } = await supabase.storage.from('publicaciones-pdf').upload(ruta, pub.file)
      if (upErr) throw upErr
      const { data: urlData } = supabase.storage.from('publicaciones-pdf').getPublicUrl(ruta)

      const anioNum = pub.anio.trim() ? parseInt(pub.anio.trim(), 10) : null
      const { data: pubData, error: pubErr } = await supabase
        .from('publicaciones')
        .insert({
          titulo: pub.titulo.trim(),
          autor: pub.autor.trim() || null,
          año: Number.isFinite(anioNum) ? anioNum : null,
          referencia: pub.referencia.trim() || null,
          url_pdf: urlData.publicUrl,
          id_usuario_subida: user.id,
        })
        .select('id_publicacion')
        .single()
      if (pubErr) throw pubErr

      const { error: relErr } = await supabase.from('sitios_publicaciones').insert({
        id_publicacion: pubData.id_publicacion,
        id_reporte: idReporte,
      })
      if (relErr) throw relErr

      await cargar()
      setExito('Publicación PDF agregada')
      return true
    } catch (err) {
      setError(mensajeError(err))
      return false
    } finally {
      setOcupado(false)
    }
  }

  async function desvincularPublicacion(idRelacion: string) {
    setOcupado(true)
    setError('')
    setExito('')
    try {
      const { error: delErr } = await supabase
        .from('sitios_publicaciones')
        .delete()
        .eq('id_relacion', idRelacion)
      if (delErr) throw delErr
      await cargar()
      setExito('Publicación desvinculada del reporte')
    } catch (err) {
      setError(mensajeError(err))
    } finally {
      setOcupado(false)
    }
  }

  return {
    fotos,
    videos,
    links,
    publicaciones,
    cargando,
    ocupado,
    error,
    exito,
    subirFotos,
    moverFoto,
    eliminarMedio,
    subirVideos,
    agregarLink,
    subirPublicacion,
    desvincularPublicacion,
  }
}
