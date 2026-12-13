'use client'

import { useState } from 'react'

export interface FichaFoto {
  url: string
  descripcion?: string | null
}

export interface FichaLink {
  url: string
  titulo: string
}

export interface FichaPublicacion {
  titulo: string
  autor?: string | null
  anio?: number | null
  url_pdf?: string | null
}

export interface FichaSitioDatos {
  titulo: string
  descripcion_breve?: string | null
  region?: string | null
  comuna?: string | null
  categoria_sitio?: string | null
  categoria_general?: string | null
  tipologia_especifica?: string[] | null
  cultura_asociada?: string | null
  periodo_cronologico?: string | null
  nivel_proteccion?: string | null
  nivel_acceso?: string | null
  estado_conservacion?: string | null
  condicion_emplazamiento?: string | null
  uso_suelo_actual?: string | null
  uso_suelo_otro?: string | null
  descripcion_ubicacion?: string | null
  amenazas?: string | null
}

interface FichaSitioProps {
  datos: FichaSitioDatos
  fotos: FichaFoto[]
  links?: FichaLink[]
  publicaciones?: FichaPublicacion[]
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor?: string | null }) {
  if (!valor) return null
  return (
    <div
      style={{
        padding: '10px 12px',
        borderRadius: 10,
        background: 'var(--surface-2)',
        border: '1px solid var(--border)',
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--faint)',
        }}
      >
        {etiqueta}
      </p>
      <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text)', lineHeight: 1.4 }}>
        {valor}
      </p>
    </div>
  )
}

export function FichaSitio({ datos, fotos, links = [], publicaciones = [] }: FichaSitioProps) {
  const [indiceFoto, setIndiceFoto] = useState(0)

  const totalFotos = fotos.length
  const fotoActual = totalFotos > 0 ? fotos[Math.min(indiceFoto, totalFotos - 1)] : null
  const ubicacion = [datos.comuna, datos.region].filter(Boolean).join(', ')
  const tipologias = (datos.tipologia_especifica ?? []).filter((t) => t && t !== 'No determinado')
  const usoSuelo =
    datos.uso_suelo_actual === 'Otro' && datos.uso_suelo_otro
      ? `Otro: ${datos.uso_suelo_otro}`
      : datos.uso_suelo_actual

  return (
    <article
      style={{
        background: 'var(--bg)',
        color: 'var(--text)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      {/* Portada / Galería */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '4 / 3',
          background: 'var(--surface-2)',
          overflow: 'hidden',
          borderBottom: '1px solid var(--border)',
        }}
      >
        {fotoActual ? (
          <>
            <img
              src={fotoActual.url}
              alt={fotoActual.descripcion || datos.titulo || 'Sitio arqueológico'}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            {totalFotos > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setIndiceFoto((i) => (i - 1 + totalFotos) % totalFotos)}
                  aria-label="Foto anterior"
                  style={{
                    position: 'absolute',
                    left: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    border: '1px solid var(--border-m)',
                    background: 'rgba(23,22,20,0.75)',
                    color: 'var(--text)',
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => setIndiceFoto((i) => (i + 1) % totalFotos)}
                  aria-label="Foto siguiente"
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    border: '1px solid var(--border-m)',
                    background: 'rgba(23,22,20,0.75)',
                    color: 'var(--text)',
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  ›
                </button>
                <span
                  style={{
                    position: 'absolute',
                    bottom: 8,
                    right: 8,
                    fontSize: 11,
                    padding: '2px 8px',
                    borderRadius: 20,
                    background: 'rgba(23,22,20,0.78)',
                    color: 'var(--text)',
                  }}
                >
                  {Math.min(indiceFoto, totalFotos - 1) + 1} / {totalFotos}
                </span>
              </>
            )}
          </>
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--faint)',
              fontSize: 12,
            }}
          >
            Sin fotografía de portada
          </div>
        )}
      </div>

      {/* Cuerpo */}
      <div style={{ padding: '0 16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Título y ubicación */}
        <div>
          {datos.categoria_general && (
            <p
              style={{
                margin: '0 0 4px',
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--accent)',
              }}
            >
              {datos.categoria_general === 'arqueologia_en_riesgo'
                ? 'Arqueología en riesgo'
                : datos.categoria_general}
            </p>
          )}
          <h2
            className="font-display font-light"
            style={{
              margin: 0,
              fontSize: 26,
              lineHeight: 1.15,
              color: 'var(--text)',
              overflowWrap: 'anywhere',
            }}
          >
            {datos.titulo || 'Sin título'}
          </h2>
          {ubicacion && (
            <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--muted)' }}>{ubicacion}</p>
          )}
        </div>

        {/* Tipologías */}
        {tipologias.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {tipologias.map((t) => (
              <span
                key={t}
                style={{
                  fontSize: 11,
                  padding: '4px 10px',
                  borderRadius: 20,
                  background: 'rgba(143,181,164,0.12)',
                  color: 'var(--accent)',
                  border: '1px solid rgba(143,181,164,0.3)',
                }}
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Descripción breve */}
        {datos.descripcion_breve && (
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: 'var(--text)' }}>
            {datos.descripcion_breve}
          </p>
        )}

        {/* Ficha técnica */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Dato etiqueta="Tipo de registro" valor={datos.categoria_sitio} />
          <Dato etiqueta="Cultura" valor={datos.cultura_asociada} />
          <Dato etiqueta="Periodo" valor={datos.periodo_cronologico} />
          <Dato etiqueta="Protección" valor={datos.nivel_proteccion} />
          <Dato etiqueta="Acceso" valor={datos.nivel_acceso} />
          <Dato etiqueta="Conservación" valor={datos.estado_conservacion} />
          <Dato etiqueta="Emplazamiento" valor={datos.condicion_emplazamiento} />
          <Dato etiqueta="Uso de suelo" valor={usoSuelo} />
        </div>

        {/* Lugar y acceso */}
        {datos.descripcion_ubicacion && (
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <p
              style={{
                margin: '0 0 6px',
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              Lugar y acceso
            </p>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--text)' }}>
              {datos.descripcion_ubicacion}
            </p>
          </div>
        )}

        {/* Amenazas */}
        {datos.amenazas && (
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: 'rgba(168,80,64,0.08)',
              border: '1px solid rgba(168,80,64,0.28)',
            }}
          >
            <p
              style={{
                margin: '0 0 6px',
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--ladrillo)',
              }}
            >
              Amenazas o riesgos
            </p>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--text)' }}>
              {datos.amenazas}
            </p>
          </div>
        )}

        {/* Links */}
        {links.length > 0 && (
          <div>
            <p
              style={{
                margin: '0 0 8px',
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              Recursos externos
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {links.map((l, idx) => (
                <a
                  key={`${l.url}-${idx}`}
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: 12, color: 'var(--accent)', overflowWrap: 'anywhere' }}
                >
                  {l.titulo} →
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Publicaciones */}
        {publicaciones.length > 0 && (
          <div>
            <p
              style={{
                margin: '0 0 8px',
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              Publicaciones ({publicaciones.length})
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {publicaciones.map((p, idx) => (
                <div key={`${p.titulo}-${idx}`} style={{ fontSize: 12 }}>
                  {p.url_pdf ? (
                    <a
                      href={p.url_pdf}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: 'var(--accent)' }}
                    >
                      {p.titulo}
                    </a>
                  ) : (
                    <span style={{ color: 'var(--text)' }}>{p.titulo}</span>
                  )}
                  {(p.autor || p.anio) && (
                    <span style={{ color: 'var(--muted)' }}>
                      {' '}
                      · {[p.autor, p.anio].filter(Boolean).join(', ')}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

export default FichaSitio
