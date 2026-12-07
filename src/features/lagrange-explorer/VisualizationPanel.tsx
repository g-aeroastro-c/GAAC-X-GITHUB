import { lazy, Suspense, useState } from 'react'
import { ErrorBoundary } from '@/components/ui'
import { DiagramLegend } from '@/components/visualization/DiagramLegend'
import { LagrangeDiagram } from '@/components/visualization/LagrangeDiagram'
import type { LagrangePointId } from '@/types/content'
import { readJSON, writeJSON } from '@/services/storage/localStore'
import { cn } from '@/utils/cn'
import { hasWebGL } from './webgl'

const LagrangeScene3D = lazy(() => import('@/components/visualization/three/LagrangeScene3D'))

type Props = { selected: LagrangePointId; onSelect: (id: LagrangePointId) => void }
type View = '2d' | '3d'

const VIEW_KEY = 'lpe.explorer.view'

const simplifications = [
  'Only the Sun and Earth are included (the “restricted three-body problem”); the Moon and other planets are ignored.',
  'Earth’s orbit is drawn as a perfect circle; it is really slightly elliptical.',
  'L1 and L2 are drawn far from Earth so they can be seen. They really lie about 1.5 million km away, 1% of the Sun–Earth distance.',
  'The Sun and Earth are enormously enlarged.',
  'Each point is shown as a dot, but spacecraft actually travel in large halo or Lissajous orbits around L1 and L2, and asteroids loop around L4 and L5.',
  'The inertial view is a scripted animation, not a gravity simulation.',
]

function Notice({ children }: { children: string }) {
  return <p className="rounded-md border border-line bg-sand/50 px-4 py-3 text-sm text-ink">{children}</p>
}

export function VisualizationPanel({ selected, onSelect }: Props) {
  // 2D is the default: it is lighter, fully keyboard-accessible, crisp on projectors and works everywhere. 3D is opt-in.
  const [view, setView] = useState<View>(() => (readJSON<View>(VIEW_KEY, '2d') === '3d' ? '3d' : '2d'))
  const [webgl] = useState(hasWebGL)
  const diagram = <LagrangeDiagram selected={selected} onSelect={onSelect} />

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Visualisation type" className="inline-flex rounded-md border border-line bg-card p-1">
        {(['2d', '3d'] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => {
              setView(v)
              writeJSON(VIEW_KEY, v)
            }}
            className={cn('rounded px-4 py-1.5 text-sm font-medium', view === v ? 'bg-ink text-white' : 'text-ink hover:bg-ink/5')}
          >
            {v === '2d' ? '2D diagram' : '3D view'}
          </button>
        ))}
      </div>

      {view === '2d' ? (
        <div className="rounded-card border border-line bg-card p-3 sm:p-5">{diagram}</div>
      ) : !webgl ? (
        <>
          <Notice>3D needs WebGL, which isn’t available in this browser. Showing the 2D diagram instead.</Notice>
          <div className="rounded-card border border-line bg-card p-3 sm:p-5">{diagram}</div>
        </>
      ) : (
        <ErrorBoundary
          fallback={
            <>
              <Notice>The 3D view couldn’t start on this device. Showing the 2D diagram instead.</Notice>
              <div className="rounded-card border border-line bg-card p-3 sm:p-5">{diagram}</div>
            </>
          }
        >
          <Suspense fallback={<div role="status" className="flex aspect-[4/3] items-center justify-center rounded-card border border-line bg-card text-muted">Loading 3D view…</div>}>
            <LagrangeScene3D selected={selected} onSelect={onSelect} />
          </Suspense>
        </ErrorBoundary>
      )}

      <DiagramLegend />
      <p className="text-sm font-medium text-ink">Conceptual illustration — not to scale.</p>

      <details className="rounded-md border border-line bg-card px-4 py-3">
        <summary className="cursor-pointer font-medium">What’s simplified?</summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
          {simplifications.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </details>
    </div>
  )
}
