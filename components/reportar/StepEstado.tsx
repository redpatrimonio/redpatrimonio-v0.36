'use client'

import { useState } from 'react'
import {
  ESTADO_CONSERVACION,
  CONDICION_EMPLAZAMIENTO,
  TIPO_PROPIEDAD,
  USOS_SUELO,
} from '@/lib/constants/tipologias'
import { StepWrapper } from '@/components/ui/StepWrapper'
import { StepButton } from '@/components/ui/StepButton'
import * as S from '@/lib/ui/stepStyles'

interface StepEstadoProps {
  onNext: (data: {
    tipoPropiedad: string
    contactoPropietarioPosible: boolean
    contactoPropietarioInfo?: string
    autorizaContacto: boolean
    telefonoUsuarioContacto?: string
    descripcion?: string
    nivelacceso?: string
    estadoconservacion?: string
    condicionEmplazamiento?: string
    usoSuelo?: string
    usoSueloOtro?: string
    amenazas?: string
  }) => void
  onBack: () => void
}

const OPCIONES_ACCESO = [
  {
    valor: 'Espacio Publico',
    etiqueta: 'Espacio público',
    descripcion: 'Se puede entrar libremente.',
  },
  {
    valor: 'Area Protegida',
    etiqueta: 'Área protegida',
    descripcion: 'Lo administra una institución, con horarios o guardaparques.',
  },
  {
    valor: 'Acceso Restringido',
    etiqueta: 'Acceso restringido',
    descripcion: 'Hay que pedir permiso al dueño o administrador.',
  },
  {
    valor: 'Prohibido',
    etiqueta: 'No admite público',
    descripcion: 'El acceso no está permitido.',
  },
] as const

const hintInline = {
  ...S.fieldHint,
  textTransform: 'none',
  letterSpacing: 0,
} as React.CSSProperties

export function StepEstado({ onNext, onBack }: StepEstadoProps) {
  const [tipoPropiedad, setTipoPropiedad] = useState('')
  const [contactoPropietarioPosible, setContactoPropietarioPosible] = useState<boolean | undefined>(undefined)
  const [contactoPropietarioInfo, setContactoPropietarioInfo] = useState('')
  const [autorizaContacto, setAutorizaContacto] = useState<boolean | undefined>(undefined)
  const [telefonoUsuarioContacto, setTelefonoUsuarioContacto] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [nivelacceso, setNivelAcceso] = useState('')
  const [masInfo, setMasInfo] = useState(false)
  const [estadoconservacion, setEstadoConservacion] = useState('')
  const [condicionEmplazamiento, setCondicionEmplazamiento] = useState('')
  const [usoSuelo, setUsoSuelo] = useState('')
  const [usoSueloOtro, setUsoSueloOtro] = useState('')
  const [amenazas, setAmenazas] = useState('')
  const [error, setError] = useState('')
  const [focusField, setFocusField] = useState<string | null>(null)

  const focusStyle = (field: string) => (focusField === field ? S.inputFocus : S.inputBlur)
  const accesoSeleccionado = OPCIONES_ACCESO.find((o) => o.valor === nivelacceso)
  const canAdvance =
    tipoPropiedad !== '' &&
    contactoPropietarioPosible !== undefined &&
    autorizaContacto !== undefined

  function handleNext() {
    if (!canAdvance) {
      setError('Completa los campos obligatorios')
      return
    }
    onNext({
      tipoPropiedad,
      contactoPropietarioPosible,
      ...(contactoPropietarioPosible && contactoPropietarioInfo.trim()
        ? { contactoPropietarioInfo: contactoPropietarioInfo.trim() }
        : {}),
      autorizaContacto,
      ...(autorizaContacto && telefonoUsuarioContacto.trim()
        ? { telefonoUsuarioContacto: telefonoUsuarioContacto.trim() }
        : {}),
      ...(descripcion.trim() ? { descripcion: descripcion.trim() } : {}),
      ...(nivelacceso ? { nivelacceso } : {}),
      ...(estadoconservacion ? { estadoconservacion } : {}),
      ...(condicionEmplazamiento ? { condicionEmplazamiento } : {}),
      ...(usoSuelo ? { usoSuelo } : {}),
      ...(usoSuelo === 'Otro' && usoSueloOtro.trim() ? { usoSueloOtro: usoSueloOtro.trim() } : {}),
      ...(amenazas.trim() ? { amenazas: amenazas.trim() } : {}),
    })
  }

  return (
    <StepWrapper
      step={3}
      totalSteps={5}
      stepLabel="Lugar"
      title="Estado actual del lugar"
      subtitle="Cuéntanos de quién es el terreno y si podemos contactarlos."
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* 1. Tipo de propiedad (obligatorio) */}
        <div>
          <label style={S.fieldLabel}>
            Tipo de propiedad <span style={S.required}>*</span>
          </label>
          <select
            value={tipoPropiedad}
            onChange={(e) => setTipoPropiedad(e.target.value)}
            style={{ ...S.select, ...focusStyle('prop') }}
            onFocus={() => setFocusField('prop')}
            onBlur={() => setFocusField(null)}
          >
            <option value="">Selecciona</option>
            {TIPO_PROPIEDAD.map((p) => (
              <option key={p} value={p}>
                {p === 'No determinado' ? 'No sé' : p}
              </option>
            ))}
          </select>
          <p style={{ ...S.fieldHint, marginTop: 6 }}>
            Si no tienes información, elige &quot;No sé&quot;.
          </p>
        </div>

        {/* 2. Contactar propietario (obligatorio Sí/No) */}
        <div style={{ ...S.divider, paddingTop: 16 }}>
          <label style={S.fieldLabel}>
            ¿Es posible contactar al propietario? <span style={S.required}>*</span>
          </label>
          <div style={{ display: 'flex', gap: 20, marginTop: 8 }}>
            {[{ label: 'Sí', val: true }, { label: 'No', val: false }].map(({ label, val }) => (
              <label key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="contactoPropietario"
                  checked={contactoPropietarioPosible === val}
                  onChange={() => setContactoPropietarioPosible(val)}
                  style={{ width: 15, height: 15, accentColor: 'var(--accent)', cursor: 'pointer' }}
                />
                <span style={S.checkboxLabel}>{label}</span>
              </label>
            ))}
          </div>

          {contactoPropietarioPosible === true && (
            <div style={{ marginTop: 12 }}>
              <label style={S.fieldLabel}>
                ¿Cómo lo contactamos? <span style={hintInline}>(opcional)</span>
              </label>
              <textarea
                value={contactoPropietarioInfo}
                onChange={(e) => setContactoPropietarioInfo(e.target.value)}
                rows={2}
                placeholder="Ej: teléfono, correo o referencia"
                style={{ ...S.textarea, ...focusStyle('propInfo') }}
                onFocus={() => setFocusField('propInfo')}
                onBlur={() => setFocusField(null)}
              />
            </div>
          )}
        </div>

        {/* 3. Contactar al usuario (obligatorio Sí/No) */}
        <div style={{ ...S.divider, paddingTop: 16 }}>
          <label style={S.fieldLabel}>
            ¿Podemos contactarte a ti para saber más del hallazgo? <span style={S.required}>*</span>
          </label>
          <div style={{ display: 'flex', gap: 20, marginTop: 8 }}>
            {[{ label: 'Sí', val: true }, { label: 'No', val: false }].map(({ label, val }) => (
              <label key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="autorizaContacto"
                  checked={autorizaContacto === val}
                  onChange={() => setAutorizaContacto(val)}
                  style={{ width: 15, height: 15, accentColor: 'var(--accent)', cursor: 'pointer' }}
                />
                <span style={S.checkboxLabel}>{label}</span>
              </label>
            ))}
          </div>

          {autorizaContacto === true && (
            <div style={{ marginTop: 12 }}>
              <label style={S.fieldLabel}>
                ¿Cómo te contactamos? <span style={hintInline}>(opcional)</span>
              </label>
              <input
                type="text"
                value={telefonoUsuarioContacto}
                onChange={(e) => setTelefonoUsuarioContacto(e.target.value)}
                placeholder="Ej: +56 9 1234 5678 o correo"
                style={{ ...S.input, ...focusStyle('tel') }}
                onFocus={() => setFocusField('tel')}
                onBlur={() => setFocusField(null)}
              />
            </div>
          )}
        </div>

        {/* Descripción del lugar y acceso (opcional) */}
        <div style={{ ...S.divider, paddingTop: 16 }}>
          <label style={S.fieldLabel}>
            Descripción del lugar y acceso <span style={hintInline}>(opcional)</span>
          </label>
          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows={3}
            placeholder="Cómo llegar, referencias del entorno, dificultades de acceso..."
            style={{ ...S.textarea, ...focusStyle('desc') }}
            onFocus={() => setFocusField('desc')}
            onBlur={() => setFocusField(null)}
          />
        </div>

        {/* Nivel de acceso (opcional, sin preselección) */}
        <div>
          <label style={S.fieldLabel}>
            Nivel de acceso <span style={hintInline}>(opcional)</span>
          </label>
          <select
            value={nivelacceso}
            onChange={(e) => setNivelAcceso(e.target.value)}
            style={{ ...S.select, ...focusStyle('acceso') }}
            onFocus={() => setFocusField('acceso')}
            onBlur={() => setFocusField(null)}
          >
            <option value="">Sin especificar</option>
            {OPCIONES_ACCESO.map((n) => (
              <option key={n.valor} value={n.valor}>{n.etiqueta}</option>
            ))}
          </select>
          {accesoSeleccionado && (
            <p style={{ ...S.fieldHint, marginTop: 6 }}>{accesoSeleccionado.descripcion}</p>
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

              {/* Estado de conservación */}
              <div>
                <label style={S.fieldLabel}>Estado de conservación</label>
                <select
                  value={estadoconservacion}
                  onChange={(e) => setEstadoConservacion(e.target.value)}
                  style={{ ...S.select, ...focusStyle('estado') }}
                  onFocus={() => setFocusField('estado')}
                  onBlur={() => setFocusField(null)}
                >
                  <option value="">Sin especificar</option>
                  {ESTADO_CONSERVACION.map((est) => <option key={est} value={est}>{est}</option>)}
                </select>
              </div>

              {/* Condición de emplazamiento */}
              <div>
                <label style={S.fieldLabel}>Condición de emplazamiento</label>
                <select
                  value={condicionEmplazamiento}
                  onChange={(e) => setCondicionEmplazamiento(e.target.value)}
                  style={{ ...S.select, ...focusStyle('cond') }}
                  onFocus={() => setFocusField('cond')}
                  onBlur={() => setFocusField(null)}
                >
                  <option value="">Sin especificar</option>
                  {CONDICION_EMPLAZAMIENTO.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Uso de suelo */}
              <div>
                <label style={S.fieldLabel}>Uso de suelo actual</label>
                <select
                  value={usoSuelo}
                  onChange={(e) => setUsoSuelo(e.target.value)}
                  style={{ ...S.select, ...focusStyle('uso') }}
                  onFocus={() => setFocusField('uso')}
                  onBlur={() => setFocusField(null)}
                >
                  <option value="">Sin especificar</option>
                  {USOS_SUELO.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>

              {usoSuelo === 'Otro' && (
                <div>
                  <label style={S.fieldLabel}>Especifica el uso de suelo</label>
                  <input
                    type="text"
                    value={usoSueloOtro}
                    onChange={(e) => setUsoSueloOtro(e.target.value)}
                    placeholder="Ej: Mixto agrícola-industrial"
                    style={{ ...S.input, ...focusStyle('usoOtro') }}
                    onFocus={() => setFocusField('usoOtro')}
                    onBlur={() => setFocusField(null)}
                  />
                </div>
              )}

              {/* Amenazas */}
              <div>
                <label style={S.fieldLabel}>Amenazas o riesgos</label>
                <textarea
                  value={amenazas}
                  onChange={(e) => setAmenazas(e.target.value)}
                  rows={2}
                  placeholder="Ej: Erosión, construcción cercana, vandalismo..."
                  style={{ ...S.textarea, ...focusStyle('amenazas') }}
                  onFocus={() => setFocusField('amenazas')}
                  onBlur={() => setFocusField(null)}
                />
              </div>

            </div>
          )}
        </div>

        {error && <div style={S.errorBox}>{error}</div>}

        <div style={{ display: 'flex', gap: 10 }}>
          <StepButton onClick={onBack} variant="secondary">Atrás</StepButton>
          <StepButton onClick={handleNext} disabled={!canAdvance}>Siguiente</StepButton>
        </div>

      </div>
    </StepWrapper>
  )
}

export default StepEstado
