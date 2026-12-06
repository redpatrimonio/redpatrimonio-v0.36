import dynamic from 'next/dynamic'

const MapaMisReportes = dynamic(
  () => import('@/components/map/MapaMisReportes').then((mod) => ({ default: mod.MapaMisReportes })),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex items-center justify-center h-screen text-sm"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--muted)' }}
      >
        Cargando tu mapa...
      </div>
    ),
  }
)

export default function MisReportesMapaPage() {
  return (
    <div className="relative w-full h-[calc(100vh-8rem)] md:h-[calc(100vh-4rem)]">
      <MapaMisReportes />
    </div>
  )
}
