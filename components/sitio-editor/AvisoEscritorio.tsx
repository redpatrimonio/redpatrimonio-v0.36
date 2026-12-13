'use client'

import { useEffect, useState } from 'react'

const CLAVE = 'aviso_escritorio_editor_v1'

export function AvisoEscritorio() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(CLAVE)) setVisible(true)
    } catch {
      setVisible(true)
    }
  }, [])

  function cerrar() {
    setVisible(false)
    try {
      localStorage.setItem(CLAVE, '1')
    } catch {
      // sin almacenamiento disponible: el aviso solo se oculta en esta visita
    }
  }

  if (!visible) return null

  return (
    <div className="lg:hidden">
      <div
        role="note"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '12px 14px',
          borderRadius: 12,
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderLeft: '3px solid var(--accent)',
        }}
      >
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--muted)' }}>
          Versión de escritorio disponible para editar reportes de forma eficiente.
        </p>
        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar aviso"
          style={{
            background: 'none',
            border: 'none',
            padding: 4,
            cursor: 'pointer',
            fontSize: 14,
            color: 'var(--faint)',
            flex: 'none',
          }}
        >
          ✕
        </button>
      </div>
    </div>
  )
}

export default AvisoEscritorio
