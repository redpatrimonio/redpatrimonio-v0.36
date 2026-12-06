'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/components/auth/AuthProvider'
import { iconoArqueologico, iconoArqueologicoPunteado } from '@/components/map/IconosCapas'

const supabase = createClient()

interface ReportePropio {
  id_reporte: string
  nombre_reporte: string
  latitud: number
  longitud: number
  region: string | null
  comuna: string | null
  estado_validacion: string
  categoria_general: string | null
  tipologia_especifica: string[] | null
  imagen_url: string | null
}

function getEstadoConfig(estado: string) {
  switch (estado) {
    case 'verde':
      return { label: 'Publicado', color: '#4E8A60', bg: 'rgba(78,138,96,0.14)' }
    case 'amarillo':
      return { label: 'En Revisión', color: '#C27840', bg: 'rgba(194,120,64,0.14)' }
    case 'rojo':
    default:
      return { label: 'Pendiente', color: '#A85040', bg: 'rgba(168,80,64,0.14)' }
  }
}

function ControladorVista({ reportes }: { reportes: ReportePropio[] }) {
  const map = useMap()
  const centradoRef = useRef(false)
  const [localizando, setLocalizando] = useState(false)

  useEffect(() => {
    if (centradoRef.current) return
    centradoRef.current = true

    const fallback = () => {
      if (reportes.length > 0) {
        map.setView([reportes[0].latitud, reportes[0].longitud], 11)
      }
    }

    if (!navigator.geolocation) {
      fallback()
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        map.setView([pos.coords.latitude, pos.coords.longitude], 11)
      },
      () => fallback(),
      { timeout: 6000 }
    )
  }, [map, reportes])

  function irAMiUbicacion() {
    if (!navigator.geolocation) {
      alert('Tu navegador no soporta geolocalización')
      return
    }
    setLocalizando(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        map.flyTo([pos.coords.latitude, pos.coords.longitude], 13, { duration: 1.2 })
        setLocalizando(false)
      },
      () => {
        alert('No se pudo obtener tu ubicación')
        setLocalizando(false)
      }
    )
  }

  function verTodosMisSitios() {
    if (reportes.length === 0) return
    if (reportes.length === 1) {
      map.flyTo([reportes[0].latitud, reportes[0].longitud], 13, { duration: 1.0 })
      return
    }
    const bounds = L.latLngBounds(reportes.map((r) => [r.latitud, r.longitud] as [number, number]))
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 })
  }

  const btn = {
    width: '36px',
    height: '36px',
    backgroundColor: 'white',
    border: '1px solid rgba(0,0,0,0.25)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#333',
    fontSize: '20px',
    fontWeight: 'bold',
  } as const

  return (
    <div className="leaflet-bottom leaflet-right" style={{ marginBottom: '74px', marginRight: '10px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
        {reportes.length > 0 && (
          <button
            type="button"
            onClick={verTodosMisSitios}
            className="leaflet-control"
            style={{
              backgroundColor: '#1D1B19',
              color: '#DDE6E0',
              border: '1px solid rgba(210,220,215,0.2)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
              whiteSpace: 'nowrap',
            }}
          >
            Ver todos mis sitios
          </button>
        )}

        <div
          className="leaflet-control"
          style={{
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 1px 5px rgba(0,0,0,0.2)',
            borderRadius: '4px',
            overflow: 'hidden',
          }}
        >
          <button type="button" onClick={() => map.zoomIn()} style={btn} aria-label="Acercar">+</button>
          <div style={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.15)' }} />
          <button type="button" onClick={() => map.zoomOut()} style={btn} aria-label="Alejar">−</button>
          <div style={{ height: '5px', backgroundColor: 'rgba(0,0,0,0.06)' }} />
          <button type="button" onClick={irAMiUbicacion} title="Ir a mi ubicación" style={btn} aria-label="Ir a mi ubicación">
            {localizando ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2.5">
                <circle cx="12" cy="12" r="9" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="#333">
                <path d="M12 2L2 22l10-6 10 6L12 2z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export function MapaMisReportes() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [reportes, setReportes] = useState<ReportePropio[]>([])
  const [fotos, setFotos] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (!user) return

    async function cargarMisReportes() {
      try {
        setLoading(true)
        const { data, error: err } = await supabase
          .from('reportes_nuevos')
          .select('id_reporte, nombre_reporte, latitud, longitud, region, comuna, estado_validacion, categoria_general, tipologia_especifica, imagen_url')
          .eq('id_usuario', user!.id)
          .order('timestamp_creado', { ascending: false })

        if (err) throw err

        const validos: ReportePropio[] = (data || [])
          .map((r) => ({
            ...r,
            latitud: Number(r.latitud),
            longitud: Number(r.longitud),
          }))
          .filter((r) => Number.isFinite(r.latitud) && Number.isFinite(r.longitud))

        setReportes(validos)

        if (validos.length > 0) {
          const ids = validos.map((r) => r.id_reporte)
          const { data: mediosData } = await supabase
            .from('reportes_medios')
            .select('id_reporte, url_publica, prioridad_visualizacion')
            .in('id_reporte', ids)
            .order('prioridad_visualizacion', { ascending: false })

          const fotosMap: Record<string, string> = {}
          for (const m of mediosData || []) {
            if (!fotosMap[m.id_reporte] && m.url_publica) {
              fotosMap[m.id_reporte] = m.url_publica
            }
          }
          setFotos(fotosMap)
        }
      } catch (e) {
        console.error('Error cargando mapa de mis reportes:', e)
        setError('No se pudieron cargar tus reportes.')
      } finally {
        setLoading(false)
      }
    }

    cargarMisReportes()
  }, [user])

  if (authLoading || loading) {
    return (
      <div
        className="h-screen w-full flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--muted)' }}
      >
        <span className="text-sm">Cargando tu mapa...</span>
      </div>
    )
  }

  if (!user) return null

  const maptilerKey = process.env.NEXT_PUBLIC_MAPTILER_KEY

  return (
    <>
      <style>{`
        .leaflet-popup-content-wrapper {
          padding: 0 !important;
          border-radius: 14px !important;
          box-shadow: 0 8px 28px rgba(0,0,0,0.18) !important;
          border: none !important;
          overflow: hidden;
        }
        .leaflet-popup-content { margin: 0 !important; width: auto !important; }
        .leaflet-popup-tip-container { margin-top: -1px; }
        .leaflet-popup-tip { box-shadow: none !important; background: white !important; }
        .leaflet-popup-close-button {
          top: 6px !important; right: 8px !important;
          color: #9ca3af !important; font-size: 18px !important; z-index: 10;
        }
        .leaflet-popup-close-button:hover { color: #374151 !important; }
      `}</style>

      <div className="relative h-screen w-full">
        {/* Barra superior flotante */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 12px',
            borderRadius: 10,
            backgroundColor: 'rgba(29,27,25,0.92)',
            border: '1px solid rgba(210,220,215,0.14)',
            backdropFilter: 'blur(6px)',
          }}
        >
          <Link
            href="/perfil"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 12,
              color: 'var(--accent)',
              textDecoration: 'none',
              fontWeight: 500,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Mi Panel
          </Link>
          <span style={{ color: 'var(--faint)', fontSize: 12 }}>|</span>
          <span style={{ fontSize: 12, color: 'var(--text)', fontWeight: 500 }}>
            Mis reportes ({reportes.length})
          </span>
        </div>

        {error && (
          <div
            style={{
              position: 'absolute',
              top: 60,
              left: 12,
              zIndex: 600,
              padding: '8px 12px',
              borderRadius: 8,
              backgroundColor: 'rgba(168,80,64,0.92)',
              color: '#fff',
              fontSize: 12,
            }}
          >
            {error}
          </div>
        )}

        {reportes.length === 0 && !error && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 600,
              backgroundColor: 'rgba(29,27,25,0.94)',
              border: '1px solid rgba(210,220,215,0.16)',
              borderRadius: 14,
              padding: '20px 24px',
              textAlign: 'center',
              maxWidth: 300,
            }}
          >
            <p style={{ fontSize: 13, color: 'var(--text)', marginBottom: 12 }}>
              Todavía no tienes reportes con ubicación en tu mapa.
            </p>
            <Link
              href="/reportar-inicio"
              style={{
                display: 'inline-block',
                padding: '8px 14px',
                borderRadius: 8,
                backgroundColor: 'var(--btn-light)',
                color: '#111110',
                fontSize: 12,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Crear mi primer reporte
            </Link>
          </div>
        )}

        <MapContainer
          center={[-33.4489, -70.6693]}
          zoom={5}
          zoomControl={false}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='<a href="https://www.maptiler.com/copyright/" target="_blank">&copy; MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">&copy; OpenStreetMap</a>'
            url={`https://api.maptiler.com/maps/outdoor-v2/{z}/{x}/{y}.png?key=${maptilerKey}`}
            tileSize={512}
            zoomOffset={-1}
            minZoom={1}
          />

          <ControladorVista reportes={reportes} />

          {reportes.map((reporte) => {
            const icono =
              reporte.estado_validacion === 'verde'
                ? iconoArqueologico
                : iconoArqueologicoPunteado
            const estado = getEstadoConfig(reporte.estado_validacion)
            const fotoUrl = fotos[reporte.id_reporte] || reporte.imagen_url

            return (
              <Marker
                key={reporte.id_reporte}
                position={[reporte.latitud, reporte.longitud]}
                icon={icono}
              >
                <Popup>
                  <div style={{ width: '264px', fontFamily: 'inherit' }}>
                    <div style={{ display: 'flex', gap: '10px', padding: '14px 14px 10px 14px', alignItems: 'flex-start' }}>
                      {fotoUrl ? (
                        <img
                          src={fotoUrl}
                          alt={reporte.nombre_reporte}
                          style={{
                            width: '66px',
                            height: '66px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            flexShrink: 0,
                            backgroundColor: '#e5e7eb',
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '66px',
                            height: '66px',
                            borderRadius: '8px',
                            backgroundColor: '#f3f4f6',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#9ca3af',
                          }}
                        >
                          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <path d="M21 15l-5-5L5 21" />
                          </svg>
                        </div>
                      )}

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span
                          style={{
                            display: 'inline-block',
                            fontSize: '10px',
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: '999px',
                            backgroundColor: estado.bg,
                            color: estado.color,
                            marginBottom: '4px',
                          }}
                        >
                          {estado.label}
                        </span>
                        <p
                          style={{
                            fontWeight: 700,
                            fontSize: '14px',
                            color: '#111827',
                            lineHeight: '1.3',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            margin: 0,
                          }}
                        >
                          {reporte.nombre_reporte}
                        </p>
                        {(reporte.comuna || reporte.region) && (
                          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '3px', marginBottom: 0 }}>
                            {reporte.comuna || reporte.region}
                          </p>
                        )}
                      </div>
                    </div>

                    <div style={{ height: '1px', backgroundColor: '#f3f4f6', margin: '0 0 10px 0' }} />

                    <div style={{ padding: '0 14px 14px 14px' }}>
                      <button
                        type="button"
                        onClick={() => router.push(`/mis-reportes/${reporte.id_reporte}`)}
                        style={{
                          width: '100%',
                          padding: '8px 0',
                          backgroundColor: '#10454B',
                          color: '#B6875D',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Ver detalle
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            )
          })}
        </MapContainer>
      </div>
    </>
  )
}
