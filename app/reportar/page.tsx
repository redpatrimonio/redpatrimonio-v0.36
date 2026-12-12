'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/auth/AuthProvider'
import { useRouter } from 'next/navigation'
import StepUbicacion from '@/components/reportar/StepUbicacion'
import StepCaracterizacion from '@/components/reportar/StepCaracterizacion'
import StepEstado from '@/components/reportar/StepEstado'
import StepMultimedia from '@/components/reportar/StepMultimedia'
import StepFotos from '@/components/reportar/StepFotos'
import type { ReporteData } from '@/types/reporte'
import type { MultimediaData } from '@/components/reportar/StepMultimedia'

export default function ReportarPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [reporteData, setReporteData] = useState<ReporteData>({
    latitud: 0,
    longitud: 0,
    region: '',
    comuna: '',
    nombre: '',
    clasificacionCMN: '',
    categoria: '',
    tipologia: [],
    estadoconservacion: '',
    condicionEmplazamiento: '',
    descripcion: '',
    tipoPropiedad: '',
    nivelacceso: '',
  })
  const [multimediaData, setMultimediaData] = useState<MultimediaData>({
    publicaciones: [],
    link360: '',
    linkVideo: '',
    link3d: '',
  })

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login')
  }, [user, authLoading, router])

  useEffect(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
    window.scrollTo(0, 0)
  }, [step])

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>Cargando...</p>
      </div>
    )
  }
  if (!user) return null

  function handleStepUbicacion(data: { latitud: number; longitud: number; region: string; comuna: string }) {
    setReporteData({ ...reporteData, ...data })
    setStep(2)
  }

  function handleStepCaracterizacion(data: {
    nombre: string; descripcionBreve: string; clasificacionCMN: string; categoria: string
    tipologia: string[]; cultura?: string; periodo?: string; nivelproteccion?: string
  }) {
    setReporteData({ ...reporteData, ...data })
    setStep(3)
  }

  function handleStepEstado(data: {
    tipoPropiedad: string; contactoPropietarioPosible: boolean; contactoPropietarioInfo?: string
    autorizaContacto: boolean; telefonoUsuarioContacto?: string; descripcion?: string
    nivelacceso?: string; estadoconservacion?: string; condicionEmplazamiento?: string
    usoSuelo?: string; usoSueloOtro?: string; amenazas?: string
  }) {
    setReporteData({ ...reporteData, ...data })
    setStep(4)
  }

  function handleStepMultimedia(data: MultimediaData) {
    setMultimediaData(data)
    setStep(5)
  }

  return (
    <>
      {step === 1 && <StepUbicacion onNext={handleStepUbicacion} />}
      {step === 2 && <StepCaracterizacion onNext={handleStepCaracterizacion} onBack={() => setStep(1)} />}
      {step === 3 && <StepEstado onNext={handleStepEstado} onBack={() => setStep(2)} />}
      {step === 4 && <StepMultimedia onNext={handleStepMultimedia} onBack={() => setStep(3)} />}
      {step === 5 && <StepFotos reporteData={reporteData} multimediaData={multimediaData} onBack={() => setStep(4)} />}
    </>
  )
}
