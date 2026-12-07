'use client'

import { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

const contenedor: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px 16px 96px',
  background: 'var(--bg)',
}

const tarjeta: React.CSSProperties = {
  maxWidth: 448,
  width: '100%',
  background: 'var(--surface)',
  borderRadius: 20,
  border: '1px solid var(--border-m)',
  boxShadow: '0 0 40px rgba(0,0,0,0.3)',
  padding: '40px 32px',
  textAlign: 'center',
}

const botonBase: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '13px 20px',
  borderRadius: 10,
  fontSize: 13,
  fontWeight: 500,
  textDecoration: 'none',
  textAlign: 'center',
}

function ConfirmacionContent() {
  const searchParams = useSearchParams()
  const reporteId = searchParams.get('id')

  return (
    <div style={contenedor}>
      <div style={tarjeta}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
          <Image src="/logo.png" alt="ArqueoPortal" width={72} height={72} style={{ objectFit: 'contain' }} />
        </div>

        <h1
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontWeight: 300,
            fontSize: 'clamp(22px, 5vw, 28px)',
            lineHeight: 1.15,
            color: 'var(--text)',
            marginBottom: 12,
          }}
        >
          Reporte enviado
        </h1>

        <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--muted)', marginBottom: 20 }}>
          Tu reporte fue enviado correctamente. El equipo de ArqueoPortal lo revisará antes de publicarlo en el mapa.
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            borderRadius: 10,
            padding: '10px 14px',
            marginBottom: 16,
            background: 'var(--surface-2)',
            border: '1px solid var(--border-m)',
          }}
        >
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--tierra)', flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: 'var(--text)' }}>Estado: pendiente de revisión</span>
        </div>

        {reporteId && (
          <div
            style={{
              borderRadius: 10,
              padding: '10px 14px',
              marginBottom: 28,
              textAlign: 'left',
              background: 'var(--surface-2)',
              border: '1px solid var(--border-m)',
            }}
          >
            <p
              style={{
                fontSize: 11,
                fontWeight: 500,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
                marginBottom: 4,
              }}
            >
              Código de seguimiento
            </p>
            <p style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--faint)', wordBreak: 'break-all' }}>
              {reporteId}
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: reporteId ? 0 : 12 }}>
          <Link href="/reportar-inicio" style={{ ...botonBase, background: 'var(--accent)', color: '#111110' }}>
            Reportar otro lugar
          </Link>
          <Link
            href="/mis-reportes/mapa"
            style={{ ...botonBase, background: 'transparent', color: 'var(--text)', border: '1px solid var(--border-m)' }}
          >
            Ver en mapa
          </Link>
          <Link
            href="/perfil"
            style={{ ...botonBase, background: 'transparent', color: 'var(--text)', border: '1px solid var(--border-m)' }}
          >
            Ver panel de sitios
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function ConfirmacionPage() {
  return (
    <Suspense
      fallback={
        <div style={contenedor}>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Cargando...</p>
        </div>
      }
    >
      <ConfirmacionContent />
    </Suspense>
  )
}
