'use client'

import { useState } from 'react'
import { CATEGORIAS, CULTURAS, PERIODOS } from '@/lib/constants/tipologias'
import {
  OPCIONES_TIPOLOGIA,
  buscarTipologias,
  TIPOS_REGISTRO,
  PROTECCION_OFICIAL,
} from '@/lib/constants/tipologiasBusqueda'
import type { OpcionTipologia } from '@/lib/constants/tipologiasBusqueda'
import { StepWrapper } from '@/components/ui/StepWrapper'
import { StepButton } from '@/components/ui/StepButton'
import * as S from '@/lib/ui/stepStyles'

interface StepCaracterizacionProps {
  onNext: (data: {
    nombre: string
    descripcionBreve: string
    clasificacionCMN: string
    categoria: string
    tipologia: string[]
    cultura?: string
    periodo?: string
    nivelproteccion?: string
  }) => void
  onBack: () => void
}

function chip(active: boolean): React.CSSProperties {
  return {
    padding: '6px 12px',
    borderRadius: 20,
    border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border-m)'}`,
    background: active ? 'rgba(143,181,164,0.1)' : 'var(--surface-2)',
    color: active ? 'var(--accent)' : 'var(--muted)',
    fontSize: 12,
    fontWeight: 500,
    cursor: 'pointer',
  }
}

const hintInline = {
  ...S.fieldHint,
  textTransform: 'none',
  letterSpacing: 0,
} as React.CSSProperties

export function StepCaracterizacion({ onNext, onBack }: StepCaracterizacionProps) {
  const [nombre, setNombre] = useState('')
  const [descripcionBreve, setDescripcionBreve] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [seleccion, setSeleccion] = useState<OpcionTipologia[]>([])
  const [verTodas, setVerTodas] = useState(false)
  const [masInfo, setMasInfo] = useState(false)
  const [clasificacion, setClasificacion] = useState<string>('Hallazgo Aislado')
  const [categoriaManual, setCategoriaManual] = useState<string | null>(null)
  const [cultura, setCultura] = useState('')
  const [periodo, setPeriodo] = useState('')
  const [proteccion, setProteccion] = useState('')
  const [error, setError] = useState('')
  const [focusField, setFocusField] = useState<string | null>(null)

  const categoria = categoriaManual ?? seleccion[0]?.categoria ?? ''
  const resultados = buscarTipologias(busqueda)
  const focusStyle = (field: string) => (focusField === field ? S.inputFocus : S.inputBlur)
  const registroActual = TIPOS_REGISTRO.find((t) => t.valor === clasificacion)

  function estaSeleccionada(op: OpcionTipologia) {
    return seleccion.some((s) => s.clave === op.clave)
  }

  function alternarTipologia(op: OpcionTipologia) {
    setSeleccion((prev) =>
      prev.some((s) => s.clave === op.clave)
        ? prev.filter((s) => s.clave !== op.clave)
        : [...prev, op]
    )
    setBusqueda('')
  }

  const canAdvance = nombre.trim().length > 0 && descripcionBreve.trim().length > 0

  function handleNext() {
    if (!canAdvance) {
      setError('Completa el título y la descripción breve')
      return
    }
    const tipologia =
      seleccion.length > 0
        ? Array.from(new Set(seleccion.map((s) => s.tipologia)))
        : ['No determinado']
    onNext({
      nombre: nombre.trim(),
      descripcionBreve: descripcionBreve.trim(),
      clasificacionCMN: clasificacion,
      categoria,
      tipologia,
      ...(cultura ? { cultura } : {}),
      ...(periodo ? { periodo } : {}),
      ...(proteccion ? { nivelproteccion: proteccion } : {}),
    })
  }

  return (
    <StepWrapper
      step={2}
      totalSteps={5}
      stepLabel="Identificación"
      title="Describe qué encontraste"
      subtitle="Cuéntanos con tus palabras qué viste. No necesitas saber de arqueología."
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Título */}
        <div>
          <label style={S.fieldLabel}>
            Título o nombre de referencia <span style={S.required}>*</span>
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Piedra con cavidades junto al río"
            style={{ ...S.input, ...focusStyle('nombre') }}
            onFocus={() => setFocusField('nombre')}
            onBlur={() => setFocusField(null)}
          />
        </div>

        {/* Descripción breve */}
        <div>
          <label style={S.fieldLabel}>
            Descripción breve <span style={S.required}>*</span>
          </label>
          <textarea
            value={descripcionBreve}
            onChange={(e) => setDescripcionBreve(e.target.value)}
            rows={3}
            placeholder="Qué es, cómo se ve, qué tamaño tiene, qué hay alrededor..."
            style={{ ...S.textarea, ...focusStyle('desc') }}
            onFocus={() => setFocusField('desc')}
            onBlur={() => setFocusField(null)}
          />
        </div>

        {/* Tipología (opcional) */}
        <div>
          <label style={S.fieldLabel}>
            Tipo de hallazgo <span style={hintInline}>(opcional)</span>
          </label>

          {seleccion.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {seleccion.map((op) => (
                <button
                  key={op.clave}
                  type="button"
                  onClick={() => alternarTipologia(op)}
                  style={chip(true)}
                  title="Quitar"
                >
                  {op.tipologia} ✕
                </button>
              ))}
            </div>
          )}

          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Escribe para buscar, ej: piedra tacita, petroglifo, cerámica"
            style={{ ...S.input, ...focusStyle('busq') }}
            onFocus={() => setFocusField('busq')}
            onBlur={() => setFocusField(null)}
          />

          {busqueda.trim().length >= 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
              {resultados.length > 0 ? (
                resultados.map((op) => (
                  <button
                    key={op.clave}
                    type="button"
                    onClick={() => alternarTipologia(op)}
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
                      {estaSeleccionada(op) ? '✓ ' : ''}{op.categoria}
                    </span>
                  </button>
                ))
              ) : (
                <p style={S.fieldHint}>
                  No encontramos esa palabra. No pasa nada: puedes dejarlo vacío y contarlo en la descripción.
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setVerTodas((v) => !v)}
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
            aria-expanded={verTodas}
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
                        onClick={() => alternarTipologia(op)}
                        style={chip(estaSeleccionada(op))}
                      >
                        {op.tipologia}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Agregar más información */}
        <div>
          <button
            type="button"
            onClick={() => setMasInfo((v) => !v)}
            aria-expanded={masInfo}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              padding: '12px 14px',
              border: '1.5px dashed var(--border-m)',
              borderRadius: 10,
              background: 'transparent',
              color: 'var(--accent)',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <span>Agregar más información</span>
            <span>{masInfo ? '▴' : '▾'}</span>
          </button>

          {masInfo && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 16 }}>

              {/* Tipo de registro */}
              <div>
                <label style={S.fieldLabel}>Tipo de registro</label>
                <select
                  value={clasificacion}
                  onChange={(e) => setClasificacion(e.target.value)}
                  style={{ ...S.select, ...focusStyle('clasif') }}
                  onFocus={() => setFocusField('clasif')}
                  onBlur={() => setFocusField(null)}
                >
                  {TIPOS_REGISTRO.map((t) => (
                    <option key={t.valor} value={t.valor}>{t.etiqueta}</option>
                  ))}
                </select>
                {registroActual && <p style={{ ...S.fieldHint, marginTop: 6 }}>{registroActual.ayuda}</p>}
              </div>

              {/* Categoría */}
              <div>
                <label style={S.fieldLabel}>Categoría</label>
                <select
                  value={categoria}
                  onChange={(e) => setCategoriaManual(e.target.value === '' ? null : e.target.value)}
                  style={{ ...S.select, ...focusStyle('cat') }}
                  onFocus={() => setFocusField('cat')}
                  onBlur={() => setFocusField(null)}
                >
                  <option value="">Sin especificar</option>
                  {CATEGORIAS.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <p style={{ ...S.fieldHint, marginTop: 6 }}>Se completa sola al elegir un tipo de hallazgo.</p>
              </div>

              {/* Cultura */}
              <div>
                <label style={S.fieldLabel}>Cultura asociada</label>
                <select
                  value={cultura}
                  onChange={(e) => setCultura(e.target.value)}
                  style={{ ...S.select, ...focusStyle('cultura') }}
                  onFocus={() => setFocusField('cultura')}
                  onBlur={() => setFocusField(null)}
                >
                  <option value="">Sin especificar</option>
                  {CULTURAS.map((cul) => <option key={cul} value={cul}>{cul}</option>)}
                </select>
              </div>

              {/* Periodo */}
              <div>
                <label style={S.fieldLabel}>Periodo cultural</label>
                <select
                  value={periodo}
                  onChange={(e) => setPeriodo(e.target.value)}
                  style={{ ...S.select, ...focusStyle('periodo') }}
                  onFocus={() => setFocusField('periodo')}
                  onBlur={() => setFocusField(null)}
                >
                  <option value="">Sin especificar</option>
                  {PERIODOS.map((per) => <option key={per} value={per}>{per}</option>)}
                </select>
              </div>

              {/* Protección oficial */}
              <div>
                <label style={S.fieldLabel}>¿Tiene protección oficial?</label>
                <select
                  value={proteccion}
                  onChange={(e) => setProteccion(e.target.value)}
                  style={{ ...S.select, ...focusStyle('prot') }}
                  onFocus={() => setFocusField('prot')}
                  onBlur={() => setFocusField(null)}
                >
                  {PROTECCION_OFICIAL.map((p) => (
                    <option key={p.etiqueta} value={p.valor}>{p.etiqueta}</option>
                  ))}
                </select>
                <p style={{ ...S.fieldHint, marginTop: 6 }}>Si no lo sabes, déjalo en "No sé": un revisor lo completará.</p>
              </div>

            </div>
          )}
        </div>

        {/* Error */}
        {error && <div style={S.errorBox}>{error}</div>}

        {/* Botones */}
        <div style={{ display: 'flex', gap: 10 }}>
          <StepButton onClick={onBack} variant="secondary">Atrás</StepButton>
          <StepButton onClick={handleNext} disabled={!canAdvance}>Siguiente</StepButton>
        </div>

      </div>
    </StepWrapper>
  )
}

export default StepCaracterizacion
