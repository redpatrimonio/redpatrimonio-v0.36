'use client'

import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/components/auth/AuthProvider'
import { SitioEditor } from '@/components/sitio-editor/SitioEditor'

export const dynamic = 'force-dynamic'

export default function RevisarReportePage() {
  const params = useParams()
  const id = params?.id as string
  const router = useRouter()
  const { usuario, loading } = useAuth()

  useEffect(() => {
    if (!loading && (!usuario || !['experto', 'partner', 'founder'].includes(usuario.rol))) {
      router.push('/perfil')
    }
  }, [usuario, loading, router])

  if (loading || !usuario || !['experto', 'partner', 'founder'].includes(usuario.rol)) {
    return null
  }

  return (
    <SitioEditor
      idReporte={id}
      rutaVolver="/dashboard/revisar"
      etiquetaVolver="Bandeja de revisión"
    />
  )
}
