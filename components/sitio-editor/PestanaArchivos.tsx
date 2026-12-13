'use client'

import { useState } from 'react'
import {
  ETIQUETA_LINK,
  useArchivosSitio,
  type TipoLink,
} from '@/components/sitio-editor/useArchivosSitio'
import type { Permisos } from '@/lib/sitio-editor/reglas'
import * as S from '@/lib/ui/stepStyles'

interface PestanaArchivosProps {
  idReporte: string
  permisos: Permisos
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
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
          gap: 8,
          paddingBottom: 12,
          marginBottom: 16,
          borderBottom: '1px solid var(--border)',
        }}
      >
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
          {titulo}
        </h2>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </section>
  )
}

export function PestanaArchivos({ idReporte, permisos }: PestanaArchivosProps) {
  const {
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
  } = useArchivosSitio(idReporte)

  const editable = permisos.puedeEditar
  const [ampliada, setAmpliada] = useState<string | null>(null)

  // Estado formulario de link
  const [tipoLink, setTipoLink] = useState<TipoLink>('link_360')
  const [urlLink, setUrlLink] = useState('')
  const [tituloLink, setTituloLink] = useState('')

  // Estado formulario de PDF
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [pdfTitulo, setPdfTitulo] = useState('')
  const [pdfAutor, setPdfAutor] = useState('')
  const [pdfAnio, setPdfAnio] = useState('')
  const [pdfRef, setPdfRef] = useState('')

  async function handleAgregarLink(e: React.FormEvent) {
    e.preventDefault()
    const ok = await agregarLink(tipoLink, urlLink, tituloLink)
    if (ok) {
      setUrlLink('')
      setTituloLink('')
    }
  }

  async function handleSubirPdf(e: React.FormEvent) {
    e.preventDefault()
    if (!pdfFile) return
    const ok = await subirPublicacion({
      file: pdfFile,
      titulo: pdfTitulo,
      autor: pdfAutor,
      anio: pdfAnio,
      referencia: pdfRef,
    })
    if (ok) {
      setPdfFile(null)
      setPdfTitulo('')
      setPdfAutor('')
      setPdfAnio('')
      setPdfRef('')
    }
  }

  if (cargando) {
    return <p style={{ fontSize: 13, color: 'var(--muted)' }}>Cargando archivos...</p>
  }

  const btnOrden: React.CSSProperties = {
    padding: '4px 8px',
    borderRadius: 6,
    border: '1px solid var(--border-m)',
    background: 'var(--surface-2)',
    color: 'var(--text)',
    fontSize: 12,
    cursor: ocupado ? 'not-allowed' : 'pointer',
    opacity: ocupado ? 0.5 : 1,
  }

  return (
    <div className="space-y-5">
      {error && <div style={S.errorBox}>{error}</div>}
      {exito && <div style={S.successBox}>{exito}</div>}

      {/* ── Fotos ── */}
      <Seccion titulo={`Fotos (${fotos.length})`}>
        {fotos.length === 0 ? (
          <p style={S.fieldHint}>Este reporte aún no tiene fotografías.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {fotos.map((foto, i) => (
              <div
                key={foto.id_medio}
                style={{
                  border: `1px solid ${i === 0 ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 12,
                  overflow: 'hidden',
                  background: 'var(--surface-2)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <button
                  type="button"
                  onClick={() => setAmpliada(foto.url_publica)}
                  style={{
                    padding: 0,
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    aspectRatio: '4 / 3',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={foto.url_publica}
                    alt={foto.descripcion_imagen || `Foto ${i + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {i === 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        fontSize: 10,
                        fontWeight: 600,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        padding: '3px 8px',
                        borderRadius: 20,
                        background: 'rgba(23,22,20,0.82)',
                        color: 'var(--accent)',
                        border: '1px solid var(--accent)',
                      }}
                    >
                      Portada
                    </span>
                  )}
                </button>

                {editable && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '8px 10px',
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        disabled={ocupado || i === 0}
                        onClick={() => moverFoto(i, -1)}
                        style={{ ...btnOrden, opacity: ocupado || i === 0 ? 0.35 : 1 }}
                        title="Subir en el orden"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={ocupado || i === fotos.length - 1}
                        onClick={() => moverFoto(i, 1)}
                        style={{
                          ...btnOrden,
                          opacity: ocupado || i === fotos.length - 1 ? 0.35 : 1,
                        }}
                        title="Bajar en el orden"
                      >
                        ↓
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={ocupado}
                      onClick={() => {
                        if (window.confirm('¿Quitar esta foto del reporte?')) eliminarMedio(foto)
                      }}
                      style={S.btnRemove}
                      title="Quitar foto"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {editable && fotos.length < 10 && (
          <label style={{ ...S.dropZone, cursor: ocupado ? 'not-allowed' : 'pointer' }}>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--text)' }}>
              {ocupado ? 'Procesando...' : 'Haz clic para agregar fotos'}
            </p>
            <p style={{ ...S.fieldHint, marginTop: 4 }}>JPG, PNG · Máx. 10 fotos, 10 MB c/u</p>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={ocupado}
              onChange={(e) => {
                const list = Array.from(e.target.files ?? [])
                e.target.value = ''
                if (list.length) subirFotos(list)
              }}
              style={{ display: 'none' }}
            />
          </label>
        )}
      </Seccion>

      {/* ── Dos columnas en escritorio: Videos + Links | PDFs ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="space-y-5">
          {/* Videos */}
          <Seccion titulo={`Videos (${videos.length})`}>
            {videos.length === 0 ? (
              <p style={S.fieldHint}>Sin videos adjuntos.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {videos.map((v) => (
                  <div
                    key={v.id_medio}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                      background: 'var(--surface-2)',
                    }}
                  >
                    <a
                      href={v.url_publica}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontSize: 13, color: 'var(--accent)', overflowWrap: 'anywhere' }}
                    >
                      {v.descripcion_imagen || 'Ver video'}
                    </a>
                    {editable && (
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => {
                          if (window.confirm('¿Quitar este video del reporte?')) eliminarMedio(v)
                        }}
                        style={S.btnRemove}
                        title="Quitar video"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {editable && videos.length < 3 && (
              <label style={{ ...S.dropZone, cursor: ocupado ? 'not-allowed' : 'pointer' }}>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text)' }}>
                  {ocupado ? 'Procesando...' : 'Haz clic para agregar videos'}
                </p>
                <p style={{ ...S.fieldHint, marginTop: 4 }}>MP4, MOV · Máx. 3 videos, 50 MB c/u</p>
                <input
                  type="file"
                  accept="video/*"
                  multiple
                  disabled={ocupado}
                  onChange={(e) => {
                    const list = Array.from(e.target.files ?? [])
                    e.target.value = ''
                    if (list.length) subirVideos(list)
                  }}
                  style={{ display: 'none' }}
                />
              </label>
            )}
          </Seccion>

          {/* Links externos */}
          <Seccion titulo={`Links externos (${links.length})`}>
            {links.length === 0 ? (
              <p style={S.fieldHint}>Sin links externos.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {links.map((l) => (
                  <div
                    key={l.id_medio}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                      background: 'var(--surface-2)',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>
                        {l.titulo || ETIQUETA_LINK[(l.tipo_medio as TipoLink) ?? 'link_360'] || 'Link'}
                      </p>
                      <a
                        href={l.url_publica}
                        target="_blank"
                        rel="noreferrer"
                        style={{ fontSize: 13, color: 'var(--accent)', overflowWrap: 'anywhere' }}
                      >
                        {l.url_publica}
                      </a>
                    </div>
                    {editable && (
                      <button
                        type="button"
                        disabled={ocupado}
                        onClick={() => {
                          if (window.confirm('¿Quitar este link del reporte?')) eliminarMedio(l)
                        }}
                        style={S.btnRemove}
                        title="Quitar link"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {editable && (
              <form onSubmit={handleAgregarLink} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={tipoLink}
                    disabled={ocupado}
                    onChange={(e) => setTipoLink(e.target.value as TipoLink)}
                    style={S.select}
                  >
                    <option value="link_360">Tour 360°</option>
                    <option value="link_video">Video externo</option>
                    <option value="link_3d">Modelo 3D</option>
                  </select>
                  <input
                    type="text"
                    value={tituloLink}
                    disabled={ocupado}
                    onChange={(e) => setTituloLink(e.target.value)}
                    placeholder="Etiqueta (opcional)"
                    style={S.input}
                  />
                </div>
                <input
                  type="url"
                  required
                  value={urlLink}
                  disabled={ocupado}
                  onChange={(e) => setUrlLink(e.target.value)}
                  placeholder="https://..."
                  style={S.input}
                />
                <button
                  type="submit"
                  disabled={ocupado || !urlLink.trim()}
                  style={ocupado || !urlLink.trim() ? S.btnPrimaryDisabled : S.btnPrimary}
                >
                  Agregar link
                </button>
              </form>
            )}
          </Seccion>
        </div>

        {/* Publicaciones PDF */}
        <Seccion titulo={`Publicaciones PDF (${publicaciones.length})`}>
          {publicaciones.length === 0 ? (
            <p style={S.fieldHint}>Sin publicaciones PDF vinculadas.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {publicaciones.map((pub) => (
                <div
                  key={pub.id_relacion}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-2)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    {pub.url_pdf ? (
                      <a
                        href={pub.url_pdf}
                        target="_blank"
                        rel="noreferrer"
                        style={{ fontSize: 13, fontWeight: 500, color: 'var(--accent)' }}
                      >
                        {pub.titulo}
                      </a>
                    ) : (
                      <p style={{ margin: 0, fontSize: 13, color: 'var(--text)' }}>{pub.titulo}</p>
                    )}
                    {(pub.autor || pub.año) && (
                      <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--muted)' }}>
                        {[pub.autor, pub.año].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    {pub.referencia && (
                      <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--faint)' }}>
                        {pub.referencia}
                      </p>
                    )}
                  </div>
                  {editable && (
                    <button
                      type="button"
                      disabled={ocupado}
                      onClick={() => {
                        if (window.confirm('¿Desvincular esta publicación del reporte?')) {
                          desvincularPublicacion(pub.id_relacion)
                        }
                      }}
                      style={S.btnRemove}
                      title="Desvincular PDF"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {editable && (
            <form onSubmit={handleSubirPdf} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ ...S.dropZone, cursor: ocupado ? 'not-allowed' : 'pointer' }}>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text)' }}>
                  {pdfFile ? pdfFile.name : 'Seleccionar archivo PDF'}
                </p>
                <p style={{ ...S.fieldHint, marginTop: 4 }}>Máx. 20 MB</p>
                <input
                  type="file"
                  accept="application/pdf"
                  disabled={ocupado}
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null
                    setPdfFile(f)
                    if (f && !pdfTitulo) setPdfTitulo(f.name.replace(/\.pdf$/i, ''))
                  }}
                  style={{ display: 'none' }}
                />
              </label>

              <input
                type="text"
                required
                value={pdfTitulo}
                disabled={ocupado}
                onChange={(e) => setPdfTitulo(e.target.value)}
                placeholder="Título de la publicación *"
                style={S.input}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={pdfAutor}
                  disabled={ocupado}
                  onChange={(e) => setPdfAutor(e.target.value)}
                  placeholder="Autor (opcional)"
                  style={S.input}
                />
                <input
                  type="number"
                  value={pdfAnio}
                  disabled={ocupado}
                  onChange={(e) => setPdfAnio(e.target.value)}
                  placeholder="Año (opcional)"
                  style={S.input}
                />
              </div>
              <input
                type="text"
                value={pdfRef}
                disabled={ocupado}
                onChange={(e) => setPdfRef(e.target.value)}
                placeholder="Referencia bibliográfica (opcional)"
                style={S.input}
              />
              <button
                type="submit"
                disabled={ocupado || !pdfFile || !pdfTitulo.trim()}
                style={ocupado || !pdfFile || !pdfTitulo.trim() ? S.btnPrimaryDisabled : S.btnPrimary}
              >
                {ocupado ? 'Subiendo...' : 'Agregar publicación PDF'}
              </button>
            </form>
          )}
        </Seccion>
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

export default PestanaArchivos
