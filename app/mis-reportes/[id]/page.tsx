'use client'

import { useParams } from 'next/navigation'
import { SitioEditor } from '@/components/sitio-editor/SitioEditor'

export default function MiReportePage() {
  const params = useParams()
  const id = params?.id as string

  return <SitioEditor idReporte={id} rutaVolver="/mis-reportes" etiquetaVolver="Mis reportes" />
}
