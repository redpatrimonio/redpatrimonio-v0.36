'use client'

import { useEffect, useState } from 'react'
import {
  CATEGORIAS,
  CULTURAS,
  PERIODOS,
  ESTADO_CONSERVACION,
  CONDICION_EMPLAZAMIENTO,
  TIPO_PROPIEDAD,
  USOS_SUELO,
  REGIONES,
  COMUNAS,
} from '@/lib/constants/tipologias'
import {
  OPCIONES_TIPOLOGIA,
  buscarTipologias,
  TIPOS_REGISTRO,
  PROTECCION_OFICIAL,
} from '@/lib/constants/tipologiasBusqueda'
import { OPCIONES_ACCESO, esRiesgo } from '@/lib/sitio-editor/reglas'
import type { Permisos, ReporteEditable } from '@/lib/sitio-editor/reglas'
import * as S from '@/lib/ui/stepStyles'

interface PestanaDatosProps {
  form: Partial<ReporteEditable>
  setCampo: <K extends keyof ReporteEditable>(campo: K, valor: ReporteEditable[K]) => void
  permisos: Permisos
}

type Opcion = { valor: string; etiqueta: string }

type CampoNullable =
  | 'descripcion_breve'
  | 'descripcion_ubicacion'
  | 'categoria_sitio'
  | 'categoria_general'
  | 'cultura_asociada'
  | 'periodo_cronologico'
  | 'nivel_proteccion'
  | 'tipo_propiedad'
  | 'contacto_propietario_info'
  | 'telefono_usuario_contacto'
  | 'nivel_acceso'
  | 'estado_conservacion'
  | 'condicion_emplazamiento'
  | 'uso_suelo_actual'
  | 'uso_suelo_otro'
  | 'amenazas'
  | 'region'
  | 'comuna'

function lista(valores: readonly string[]): Opcion[] {
  return valores.map((v) => ({ valor: v, etiqueta: v }))
}

/** Agrega el valor actual si no está en la lista (datos antiguos), para no perderlo al editar. */
function conActual(opciones: Opcion[], actual: string | null | undefined): Opcion[] {
  if (!actual || opciones.some((o) => o.valor === actual)) return opciones
  return [...opciones, { valor: actual, etiqueta: actual }]
}

function chip(activo: boolean, bloqueado: boolean): React.CSSProperties {
  return {
    padding: '6px 12px',
    borderRadius: 20,
    border: `1.5px solid ${activo ? 'var(--accent)' : 'var(--border-m)'}`,
    background: activo ? 'rgba(143,181,164,0.1)' : 'var(--surface-2)',
    color: activo ? 'var(--accent)' : 'var(--muted)',
    fontSize: 12,
    fontWeight: 500,
    cursor: bloqueado ? 'not-allowed' : 'pointer',
    opacity: bloqueado ? 0.65 : 1,
  }
}

function Bloque({ titulo, children }: { titulo: string; children: React.ReactNode }) {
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>{children}</div>
    </section>
  )
}

function Campo({
  etiqueta,
  requerido,
  ayuda,
  children,
}: {
  etiqueta: string
  requerido?: boolean
  ayuda?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label style={S.fieldLabel}>
        {etiqueta} {requerido && <span style={S.required}>*</span>}
      </label>
      {children}
      {ayuda && <p style={{ ...S.fieldHint, marginTop: 6 }}>{ayuda}</p>}
    </div>
  )
}

export function PestanaDatos({ form, setCampo, permisos }: PestanaDatosProps) {
  const bloqueado = !permisos.puedeEditar
  const riesgo = esRiesgo(form.categoria_general)

  const [foco, setFoco] = useState<string | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [verTodas, setVerTodas] = useState(false)
  const [latTxt, setLatTxt] = useState(form.latitud === undefined ? '' : String(form.latitud))
  const [lngTxt, setLngTxt] = useState(form.longitud === undefined ? '' : String(form.longitud))

  // Si las coordenadas cambian desde fuera (descartar, recargar), se actualizan los textos
  useEffect(() => {
    if (parseFloat(latTxt) !== form.latitud) {
      setLatTxt(form.latitud === undefined ? '' : String(form.latitud))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.latitud])
  useEffect(() => {
    if (parseFloat(lngTxt) !== form.longitud) {
      setLngTxt(form.longitud === undefined ? '' : String(form.longitud))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.longitud])

  const estiloBloqueo: React.CSSProperties = bloqueado ? { opacity: 0.65, cursor: 'not-allowed' } : {}
  const estiloFoco = (id: string): React.CSSProperties =>
    foco === id ? S.inputFocus : S.inputBlur

  const propsFoco = (id: string) => ({
    onFocus: () => setFoco(id),
    onBlur: () => setFoco(null),
  })

  function cambiarTexto(campo: CampoNullable, valor: string) {
    setCampo(campo, valor === '' ? null : valor)
  }

  function selector(
    id: string,
    valor: string | null | undefined,
    opciones: Opcion[],
    alCambiar: (v: string) => void,
    vacio = 'Sin especificar'
  ) {
    return (
      <select
        value={valor ?? ''}
        disabled={bloqueado}
        onChange={(e) => alCambiar(e.target.value)}
        style={{ ...S.select, ...estiloFoco(id), ...estiloBloqueo }}
        {...propsFoco(id)}
      >
        <option value="">{vacio}</option>
        {conActual(opciones, valor).map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.etiqueta}
          </option>
        ))}
      </select>
    )
  }

  function siNo(nombre: string, valor: boolean | null | undefined, alCambiar: (v: boolean) => void) {
    return (
      <div style={{ display: 'flex', gap: 20, marginTop: 4 }}>
        {[
          { etiqueta: 'Sí', val: true },
          { etiqueta: 'No', val: false },
        ].map(({ etiqueta, val }) => (
          <label
            key={etiqueta}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: bloqueado ? 'not-allowed' : 'pointer',
              opacity: bloqueado ? 0.65 : 1,
            }}
          >
            <input
              type="radio"
              name={nombre}
              checked={valor === val}
              disabled={bloqueado}
              onChange={() => alCambiar(val)}
              style={{ width: 15, height: 15, accentColor: 'var(--accent)' }}
            />
            <span style={S.checkboxLabel}>{etiqueta}</span>
          </label>
        ))}
      </div>
    )
  }

  // ── Tipologías ──
  const seleccionadas = (form.tipologia_especifica ?? []).filter((t) => t !== 'No determinado')
  const resultados = buscarTipologias(busqueda)

  function alternarTipologia(nombre: string, categoria?: string) {
    if (bloqueado) return
    const yaEstaba = seleccionadas.includes(nombre)
    const nuevas = yaEstaba ? seleccionadas.filter((t) => t !== nombre) : [...seleccionadas, nombre]
    setCampo('tipologia_especifica', nuevas)
    if (!yaEstaba && categoria && !form.categoria_general) {
      setCampo('categoria_general', categoria)
    }
    setBusqueda('')
  }

  // ── Coordenadas ──
  function cambiarLatitud(texto: string) {
    setLatTxt(texto)
    const n = parseFloat(texto)
    if (Number.isFinite(n)) setCampo('latitud', n)
  }
  function cambiarLongitud(texto: string) {
    setLngTxt(texto)
    const n = parseFloat(texto)
    if (Number.isFinite(n)) setCampo('longitud', n)
  }

  const comunas = form.region ? COMUNAS[form.region] : undefined
  const tipoRegistro = TIPOS_REGISTRO.find((t) => t.valor === form.categoria_sitio)
  const accesoActual = OPCIONES_ACCESO.find((o) => o.valor === form.nivel_acceso)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      {/* ── Columna izquierda ── */}
      <div className="space-y-5">
        <Bloque titulo="Identificación">
          <Campo etiqueta="Título o nombre de referencia" requerido>
            <input
              type="text"
              value={form.nombre_reporte ?? ''}
              disabled={bloqueado}
              onChange={(e) => setCampo('nombre_reporte', e.target.value)}
              style={{ ...S.input, ...estiloFoco('titulo'), ...estiloBloqueo }}
              {...propsFoco('titulo')}
            />
          </Campo>

          <Campo etiqueta="Descripción breve">
            <textarea
              value={form.descripcion_breve ?? ''}
              disabled={bloqueado}
              rows={3}
              onChange={(e) => cambiarTexto('descripcion_breve', e.target.value)}
              placeholder="Qué es, cómo se ve, qué tamaño tiene, qué hay alrededor..."
              style={{ ...S.textarea, ...estiloFoco('breve'), ...estiloBloqueo }}
              {...propsFoco('breve')}
            />
          </Campo>

          <Campo etiqueta="Tipo de registro" ayuda={tipoRegistro?.ayuda}>
            {selector(
              'registro',
              form.categoria_sitio,
              TIPOS_REGISTRO.map((t) => ({ valor: t.valor, etiqueta: t.etiqueta })),
              (v) => cambiarTexto('categoria_sitio', v)
            )}
          </Campo>

          {riesgo ? (
            <div style={S.infoBox}>
              Este reporte es de <strong>Arqueología en riesgo</strong>. Su categoría y tipología no se
              editan en este panel.
            </div>
          ) : (
            <>
              <Campo etiqueta="Categoría" ayuda="Se completa sola al elegir un tipo de hallazgo.">
                {selector(
                  'categoria',
                  form.categoria_general,
                  lista(CATEGORIAS),
                  (v) => cambiarTexto('categoria_general', v)
                )}
              </Campo>

              <Campo etiqueta="Tipo de hallazgo (tipología)">
                {seleccionadas.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                    {seleccionadas.map((t) => (
                      <button
                        key={t}
                        type="button"
                        disabled={bloqueado}
                        onClick={() => alternarTipologia(t)}
                        style={chip(true, bloqueado)}
                        title="Quitar"
                      >
                        {t} ✕
                      </button>
                    ))}
                  </div>
                )}

                <input
                  type="text"
                  value={busqueda}
                  disabled={bloqueado}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Escribe para buscar, ej: piedra tacita, petroglifo"
                  style={{ ...S.input, ...estiloFoco('busqueda'), ...estiloBloqueo }}
                  {...propsFoco('busqueda')}
                />

                {busqueda.trim().length >= 2 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                    {resultados.length > 0 ? (
                      resultados.map((op) => (
                        <button
                          key={op.clave}
                          type="button"
                          disabled={bloqueado}
                          onClick={() => alternarTipologia(op.tipologia, op.categoria)}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 8,
                            width: '100%',
                            textAlign: 'left',
                            padding: '10px 12px',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            background: 'var(--surface-2)',
                            color: 'var(--text)',
                            fontSize: 13,
                            cursor: 'pointer',
                          }}
                        >
                          <span>{op.tipologia}</span>
                          <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                            {seleccionadas.includes(op.tipologia) ? '✓ ' : ''}
                            {op.categoria}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p style={S.fieldHint}>No encontramos esa palabra.</p>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setVerTodas((v) => !v)}
                  aria-expanded={verTodas}
                  style={{
                    marginTop: 10,
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'var(--accent)',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {verTodas ? 'Ocultar opciones' : 'Ver todas las opciones'}
                </button>

                {verTodas && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 10 }}>
                    {CATEGORIAS.filter((c) => c !== 'Otro').map((cat) => (
                      <div key={cat}>
                        <p style={{ ...S.fieldHint, marginBottom: 6 }}>{cat}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {OPCIONES_TIPOLOGIA.filter((op) => op.categoria === cat).map((op) => (
                            <button
                              key={op.clave}
                              type="button"
                              disabled={bloqueado}
                              onClick={() => alternarTipologia(op.tipologia, op.categoria)}
                              style={chip(seleccionadas.includes(op.tipologia), bloqueado)}
                            >
                              {op.tipologia}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Campo>
            </>
          )}

          <Campo etiqueta="Cultura asociada">
            {selector('cultura', form.cultura_asociada, lista(CULTURAS), (v) =>
              cambiarTexto('cultura_asociada', v)
            )}
          </Campo>

          <Campo etiqueta="Periodo cultural">
            {selector('periodo', form.periodo_cronologico, lista(PERIODOS), (v) =>
              cambiarTexto('periodo_cronologico', v)
            )}
          </Campo>

          <Campo etiqueta="¿Tiene protección oficial?">
            {selector(
              'proteccion',
              form.nivel_proteccion,
              PROTECCION_OFICIAL.filter((p) => p.valor !== '').map((p) => ({
                valor: p.valor,
                etiqueta: p.etiqueta,
              })),
              (v) => cambiarTexto('nivel_proteccion', v),
              'No sé'
            )}
          </Campo>
        </Bloque>

        <Bloque titulo="Propiedad y contacto">
          <Campo etiqueta="Tipo de propiedad">
            {selector(
              'propiedad',
              form.tipo_propiedad,
              TIPO_PROPIEDAD.map((p) => ({
                valor: p,
                etiqueta: p === 'No determinado' ? 'No sé' : p,
              })),
              (v) => cambiarTexto('tipo_propiedad', v)
            )}
          </Campo>

          <Campo etiqueta="¿Es posible contactar al propietario?">
            {siNo('contactoPropietario', form.contacto_propietario_posible, (v) =>
              setCampo('contacto_propietario_posible', v)
            )}
            {form.contacto_propietario_posible === true && (
              <div style={{ marginTop: 10 }}>
                <textarea
                  value={form.contacto_propietario_info ?? ''}
                  disabled={bloqueado}
                  rows={2}
                  onChange={(e) => cambiarTexto('contacto_propietario_info', e.target.value)}
                  placeholder="¿Cómo lo contactamos? Teléfono, correo o referencia"
                  style={{ ...S.textarea, ...estiloFoco('propInfo'), ...estiloBloqueo }}
                  {...propsFoco('propInfo')}
                />
              </div>
            )}
          </Campo>

          <Campo etiqueta="¿Podemos contactar a quien reportó?">
            {siNo('autorizaContacto', form.autoriza_contacto, (v) => setCampo('autoriza_contacto', v))}
            {form.autoriza_contacto === true && (
              <div style={{ marginTop: 10 }}>
                <input
                  type="text"
                  value={form.telefono_usuario_contacto ?? ''}
                  disabled={bloqueado}
                  onChange={(e) => cambiarTexto('telefono_usuario_contacto', e.target.value)}
                  placeholder="¿Cómo lo contactamos? Teléfono o correo"
                  style={{ ...S.input, ...estiloFoco('tel'), ...estiloBloqueo }}
                  {...propsFoco('tel')}
                />
              </div>
            )}
          </Campo>
        </Bloque>
      </div>

      {/* ── Columna derecha ── */}
      <div className="space-y-5">
        <Bloque titulo="Ubicación">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Campo etiqueta="Región">
              {selector('region', form.region, lista(REGIONES), (v) => {
                cambiarTexto('region', v)
                setCampo('comuna', null)
              })}
            </Campo>

            <Campo etiqueta="Comuna">
              {comunas ? (
                selector('comuna', form.comuna, lista(comunas), (v) => cambiarTexto('comuna', v))
              ) : (
                <input
                  type="text"
                  value={form.comuna ?? ''}
                  disabled={bloqueado}
                  onChange={(e) => cambiarTexto('comuna', e.target.value)}
                  style={{ ...S.input, ...estiloFoco('comunaTxt'), ...estiloBloqueo }}
                  {...propsFoco('comunaTxt')}
                />
              )}
            </Campo>
          </div>

          {permisos.puedeEditarCoordenadas ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Campo etiqueta="Latitud (WGS84)">
                <input
                  type="text"
                  inputMode="decimal"
                  value={latTxt}
                  onChange={(e) => cambiarLatitud(e.target.value)}
                  style={{ ...S.input, ...estiloFoco('lat') }}
                  {...propsFoco('lat')}
                />
              </Campo>
              <Campo etiqueta="Longitud (WGS84)">
                <input
                  type="text"
                  inputMode="decimal"
                  value={lngTxt}
                  onChange={(e) => cambiarLongitud(e.target.value)}
                  style={{ ...S.input, ...estiloFoco('lng') }}
                  {...propsFoco('lng')}
                />
              </Campo>
            </div>
          ) : (
            <Campo
              etiqueta="Coordenadas"
              ayuda="Las coordenadas las ajusta el equipo revisor."
            >
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text)' }}>
                {typeof form.latitud === 'number' && typeof form.longitud === 'number'
                  ? `${form.latitud.toFixed(6)}, ${form.longitud.toFixed(6)}`
                  : '-'}
              </p>
            </Campo>
          )}
        </Bloque>

        <Bloque titulo="Lugar y acceso">
          <Campo etiqueta="Descripción del lugar y acceso">
            <textarea
              value={form.descripcion_ubicacion ?? ''}
              disabled={bloqueado}
              rows={3}
              onChange={(e) => cambiarTexto('descripcion_ubicacion', e.target.value)}
              placeholder="Cómo llegar, referencias del entorno, dificultades de acceso..."
              style={{ ...S.textarea, ...estiloFoco('lugar'), ...estiloBloqueo }}
              {...propsFoco('lugar')}
            />
          </Campo>

          <Campo etiqueta="Nivel de acceso" ayuda={accesoActual?.descripcion}>
            {selector(
              'acceso',
              form.nivel_acceso,
              OPCIONES_ACCESO.map((o) => ({ valor: o.valor, etiqueta: o.etiqueta })),
              (v) => cambiarTexto('nivel_acceso', v)
            )}
          </Campo>

          <Campo etiqueta="Estado de conservación">
            {selector('estado', form.estado_conservacion, lista(ESTADO_CONSERVACION), (v) =>
              cambiarTexto('estado_conservacion', v)
            )}
          </Campo>

          <Campo etiqueta="Condición de emplazamiento">
            {selector('emplazamiento', form.condicion_emplazamiento, lista(CONDICION_EMPLAZAMIENTO), (v) =>
              cambiarTexto('condicion_emplazamiento', v)
            )}
          </Campo>

          <Campo etiqueta="Uso de suelo actual">
            {selector('uso', form.uso_suelo_actual, lista(USOS_SUELO), (v) =>
              cambiarTexto('uso_suelo_actual', v)
            )}
          </Campo>

          {form.uso_suelo_actual === 'Otro' && (
            <Campo etiqueta="Especifica el uso de suelo">
              <input
                type="text"
                value={form.uso_suelo_otro ?? ''}
                disabled={bloqueado}
                onChange={(e) => cambiarTexto('uso_suelo_otro', e.target.value)}
                placeholder="Ej: Mixto agrícola-industrial"
                style={{ ...S.input, ...estiloFoco('usoOtro'), ...estiloBloqueo }}
                {...propsFoco('usoOtro')}
              />
            </Campo>
          )}

          <Campo etiqueta="Amenazas o riesgos">
            <textarea
              value={form.amenazas ?? ''}
              disabled={bloqueado}
              rows={2}
              onChange={(e) => cambiarTexto('amenazas', e.target.value)}
              placeholder="Ej: Erosión, construcción cercana, vandalismo..."
              style={{ ...S.textarea, ...estiloFoco('amenazas'), ...estiloBloqueo }}
              {...propsFoco('amenazas')}
            />
          </Campo>
        </Bloque>
      </div>
    </div>
  )
}

export default PestanaDatos
