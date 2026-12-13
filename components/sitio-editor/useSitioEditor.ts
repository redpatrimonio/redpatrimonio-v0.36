'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/components/auth/AuthProvider'
import { createClient } from '@/lib/supabase/client'
import { calcularPermisos, prepararCambios, validarReporte } from '@/lib/sitio-editor/reglas'
import type { Permisos, ReporteEditable } from '@/lib/sitio-editor/reglas'
import { calcularCodigoAccesibilidad } from '@/lib/utils/accesibilidad'

const supabase = createClient()

export type AccionHistorial =
  | 'devolver_reportante'
  | 'devolver_interna'
  | 'pasar_amarillo'
  | 'publicar'

/**
 * Carga un reporte, lleva el formulario en memoria (compartido entre pestañas),
 * detecta cambios sin guardar, guarda con aviso de último avance y gestiona
 * transiciones de estado con registro en reportes_historial.
 */
export function useSitioEditor(idReporte: string) {
  const { user, usuario, loading: authLoading } = useAuth()

  const idUsuario = usuario?.id_usuario ?? user?.id ?? null
  const rol = usuario?.rol ?? 'publico'

  const [reporte, setReporte] = useState<ReporteEditable | null>(null)
  const [form, setForm] = useState<Partial<ReporteEditable>>({})
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  const cargar = useCallback(
    async (silencioso = false) => {
      if (!idReporte) return
      if (!silencioso) setCargando(true)
      try {
        const { data, error: errorCarga } = await supabase
          .from('reportes_nuevos')
          .select('*')
          .eq('id_reporte', idReporte)
          .maybeSingle()

        if (errorCarga) throw errorCarga
        if (!data) {
          setReporte(null)
          setError('Reporte no encontrado o no tienes permisos')
          return
        }
        setReporte(data as ReporteEditable)
        setForm(data as ReporteEditable)
        setError('')
      } catch (err) {
        console.error('Error cargando reporte:', err)
        setReporte(null)
        setError('No se pudo cargar el reporte')
      } finally {
        setCargando(false)
      }
    },
    [idReporte]
  )

  useEffect(() => {
    if (!authLoading && idUsuario) cargar()
    if (!authLoading && !idUsuario) setCargando(false)
  }, [authLoading, idUsuario, cargar])

  const permisos: Permisos | null = useMemo(() => {
    if (!reporte) return null
    return calcularPermisos(reporte, idUsuario ? { id: idUsuario, rol } : null)
  }, [reporte, idUsuario, rol])

  const hayCambios = useMemo(() => {
    if (!reporte || !permisos || !permisos.puedeEditar) return false
    return (
      JSON.stringify(prepararCambios(form, permisos)) !==
      JSON.stringify(prepararCambios(reporte, permisos))
    )
  }, [form, reporte, permisos])

  // Aviso del navegador si se intenta salir con cambios sin guardar
  useEffect(() => {
    if (!hayCambios) return
    const avisar = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [hayCambios])

  function setCampo<K extends keyof ReporteEditable>(campo: K, valor: ReporteEditable[K]) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
    setExito('')
  }

  function descartar() {
    if (reporte) setForm(reporte)
    setError('')
    setExito('')
  }

  function metaEdicion(esRevisor: boolean) {
    return {
      ultimo_editor_id: idUsuario,
      ultimo_editor_nombre: usuario?.nombre_completo ?? user?.email ?? null,
      ultimo_editor_rol: esRevisor ? rol : 'reportante',
      timestamp_ultima_edicion: new Date().toISOString(),
    }
  }

  async function registrarHistorial(
    accion: AccionHistorial,
    estadoDesde: string,
    estadoHasta: string,
    motivo?: string
  ) {
    if (!reporte || !idUsuario) return
    const { error: histErr } = await supabase.from('reportes_historial').insert({
      id_reporte: reporte.id_reporte,
      accion,
      estado_desde: estadoDesde,
      estado_hasta: estadoHasta,
      motivo: motivo?.trim() || null,
      id_usuario: idUsuario,
    })
    if (histErr) {
      console.error('Error registrando historial:', histErr)
    }
  }

  async function guardar(): Promise<boolean> {
    if (!reporte || !permisos || !permisos.puedeEditar || !idUsuario) return false

    const mensaje = validarReporte(form, permisos)
    if (mensaje) {
      setError(mensaje)
      return false
    }

    setGuardando(true)
    setError('')
    setExito('')

    try {
      const esRevisor = permisos.modo === 'revisor'
      const cambios = prepararCambios(form, permisos)

      const { data, error: errorGuardado } = await supabase
        .from('reportes_nuevos')
        .update({
          ...cambios,
          ...metaEdicion(esRevisor),
          // Cuando un revisor guarda su primer avance, el reporte queda "tomado"
          ...(esRevisor ? { editable_por_reportante: false } : {}),
        })
        .eq('id_reporte', reporte.id_reporte)
        .select('id_reporte')

      if (errorGuardado) throw errorGuardado
      if (!data || data.length === 0) {
        setError('No se pudieron guardar los cambios (sin permisos para este reporte)')
        return false
      }

      await cargar(true)
      setExito('Cambios guardados')
      setTimeout(() => setExito(''), 3500)
      return true
    } catch (err) {
      console.error('Error guardando reporte:', err)
      setError('Error al guardar los cambios')
      return false
    } finally {
      setGuardando(false)
    }
  }

  async function pasarAAmarillo(notasRevision?: string): Promise<boolean> {
    if (!reporte || !permisos || permisos.modo !== 'revisor' || !idUsuario) return false
    const mensaje = validarReporte(form, permisos)
    if (mensaje) {
      setError(mensaje)
      return false
    }

    setGuardando(true)
    setError('')
    setExito('')
    try {
      const cambios = prepararCambios(form, permisos)
      const { error: upErr } = await supabase
        .from('reportes_nuevos')
        .update({
          ...cambios,
          ...metaEdicion(true),
          estado_validacion: 'amarillo',
          editable_por_reportante: false,
          id_usuario_reviso: idUsuario,
          timestamp_revision: new Date().toISOString(),
          ...(notasRevision !== undefined ? { notas_revision: notasRevision.trim() || null } : {}),
        })
        .eq('id_reporte', reporte.id_reporte)

      if (upErr) throw upErr
      await registrarHistorial('pasar_amarillo', reporte.estado_validacion, 'amarillo', notasRevision)
      await cargar(true)
      setExito('Reporte pasado a Amarillo (listo para publicación)')
      return true
    } catch (err) {
      console.error('Error pasando a amarillo:', err)
      setError('Error al pasar el reporte a Amarillo')
      return false
    } finally {
      setGuardando(false)
    }
  }

  async function devolverAReportante(motivo: string, notasRevision?: string): Promise<boolean> {
    if (!reporte || !permisos || permisos.modo !== 'revisor' || !idUsuario) return false

    setGuardando(true)
    setError('')
    setExito('')
    try {
      const { error: upErr } = await supabase
        .from('reportes_nuevos')
        .update({
          ...metaEdicion(true),
          estado_validacion: 'rojo',
          editable_por_reportante: true,
          ...(notasRevision !== undefined ? { notas_revision: notasRevision.trim() || null } : {}),
        })
        .eq('id_reporte', reporte.id_reporte)

      if (upErr) throw upErr
      await registrarHistorial('devolver_reportante', reporte.estado_validacion, 'rojo', motivo)
      await cargar(true)
      setExito('Reporte devuelto al reportante para completar')
      return true
    } catch (err) {
      console.error('Error devolviendo al reportante:', err)
      setError('Error al devolver el reporte al reportante')
      return false
    } finally {
      setGuardando(false)
    }
  }

  async function devolverInterna(motivo: string, notasRevision?: string): Promise<boolean> {
    if (!reporte || !permisos || permisos.modo !== 'revisor' || !idUsuario) return false

    setGuardando(true)
    setError('')
    setExito('')
    try {
      const { error: upErr } = await supabase
        .from('reportes_nuevos')
        .update({
          ...metaEdicion(true),
          estado_validacion: 'rojo',
          editable_por_reportante: false,
          ...(notasRevision !== undefined ? { notas_revision: notasRevision.trim() || null } : {}),
        })
        .eq('id_reporte', reporte.id_reporte)

      if (upErr) throw upErr
      await registrarHistorial('devolver_interna', reporte.estado_validacion, 'rojo', motivo)
      await cargar(true)
      setExito('Reporte devuelto a Rojo (revisión interna)')
      return true
    } catch (err) {
      console.error('Error en devolución interna:', err)
      setError('Error al devolver el reporte a Rojo')
      return false
    } finally {
      setGuardando(false)
    }
  }

  async function publicar(
    origenAcceso: 'publico' | 'privado',
    nivelAccesibilidad: 'abierto' | 'controlado' | 'protegido' | 'restringido'
  ): Promise<boolean> {
    if (!reporte || !permisos || !idUsuario || !['partner', 'founder'].includes(rol)) return false

    if (!form.nombre_reporte?.trim() || !form.region || !form.categoria_general) {
      setError('Faltan campos obligatorios para publicar: Título, Región y Categoría')
      return false
    }

    setGuardando(true)
    setError('')
    setExito('')
    try {
      const cambios = prepararCambios(form, permisos)
      const codigo = calcularCodigoAccesibilidad(origenAcceso, nivelAccesibilidad)

      let imagenUrl = (reporte as ReporteEditable & { imagen_url?: string | null }).imagen_url ?? null
      if (!imagenUrl) {
        const { data: primeraFoto } = await supabase
          .from('reportes_medios')
          .select('url_publica')
          .eq('id_reporte', reporte.id_reporte)
          .or('tipo_medio.eq.foto,tipo_medio.is.null')
          .order('prioridad_visualizacion', { ascending: false })
          .limit(1)
          .maybeSingle()
        if (primeraFoto?.url_publica) imagenUrl = primeraFoto.url_publica
      }

      const { error: upErr } = await supabase
        .from('reportes_nuevos')
        .update({
          ...cambios,
          ...metaEdicion(true),
          estado_validacion: 'verde',
          editable_por_reportante: false,
          origen_acceso: origenAcceso,
          nivel_accesibilidad: nivelAccesibilidad,
          codigo_accesibilidad: codigo,
          id_usuario_publico: idUsuario,
          timestamp_publicacion: new Date().toISOString(),
          imagen_url: imagenUrl,
        })
        .eq('id_reporte', reporte.id_reporte)

      if (upErr) throw upErr
      await registrarHistorial('publicar', reporte.estado_validacion, 'verde', `Código ${codigo}`)
      await cargar(true)
      setExito(`Reporte publicado → Verde (Código ${codigo})`)
      return true
    } catch (err) {
      console.error('Error publicando reporte:', err)
      setError('Error al publicar el reporte')
      return false
    } finally {
      setGuardando(false)
    }
  }

  async function devolverDesdeVerde(
    destino: 'amarillo' | 'rojo',
    motivo: string
  ): Promise<boolean> {
    if (!reporte || !idUsuario || !['partner', 'founder'].includes(rol)) return false

    setGuardando(true)
    setError('')
    setExito('')
    try {
      const { error: upErr } = await supabase
        .from('reportes_nuevos')
        .update({
          ...metaEdicion(true),
          estado_validacion: destino,
          editable_por_reportante: false,
        })
        .eq('id_reporte', reporte.id_reporte)

      if (upErr) throw upErr
      await registrarHistorial('devolver_interna', 'verde', destino, motivo)
      await cargar(true)
      setExito(
        destino === 'amarillo'
          ? 'Reporte devuelto a Amarillo (salió del mapa público)'
          : 'Reporte devuelto a Rojo (salió del mapa público)'
      )
      return true
    } catch (err) {
      console.error('Error devolviendo desde verde:', err)
      setError('Error al devolver el reporte desde Verde')
      return false
    } finally {
      setGuardando(false)
    }
  }

  return {
    reporte,
    form,
    permisos,
    rol,
    cargando: cargando || authLoading,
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
    recargar: cargar,
  }
}
