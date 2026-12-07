import { useEffect, useRef, useState, type ComponentRef, type KeyboardEvent } from 'react'
import { Canvas, invalidate, useFrame, useThree } from '@react-three/fiber'
import { Html, Line, OrbitControls, useCursor } from '@react-three/drei'
import { useReducedMotion } from 'motion/react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import type { Group } from 'three'
import { Button } from '@/components/ui'
import { lagrangePointIds, type LagrangePointId } from '@/types/content'
import { cn } from '@/utils/cn'
import { EARTH_POS, POINT_POSITIONS, POINT_STABILITY } from '../diagramGeometry'
import { toScene } from './sceneGeometry'

export type SceneMode = 'rotating' | 'inertial'

type Props = {
  selected: LagrangePointId
  onSelect: (id: LagrangePointId) => void
}

// three.js can't read CSS variables; these mirror the tokens in src/styles/index.css.
const COLORS = { sun: '#e8a23a', earth: '#3f7d8c', stable: '#4f8a6b', unstable: '#c4573a', orbit: '#b9b5aa', accent: '#d97745', line: '#d6d3cb' }
const SECONDS_PER_YEAR = 24
const ROTATE_STEP = Math.PI / 12
const ZOOM_STEP = 0.85

const ORBIT_POINTS = Array.from({ length: 129 }, (_, i) => {
  const a = (i / 128) * Math.PI * 2
  return toScene({ x: Math.cos(a), y: Math.sin(a) })
})

function Label({ text, position, highlight }: { text: string; position: [number, number, number]; highlight?: boolean }) {
  return (
    <Html position={position} center zIndexRange={[10, 0]} aria-hidden>
      <span
        className={cn(
          'pointer-events-none select-none whitespace-nowrap rounded bg-card/90 px-1.5 font-display text-base font-semibold sm:text-lg',
          highlight ? 'text-accent-strong' : 'text-ink',
        )}
      >
        {text}
      </span>
    </Html>
  )
}

function Marker({ id, selected, onSelect }: { id: LagrangePointId; selected: boolean; onSelect: (id: LagrangePointId) => void }) {
  const [hovered, setHovered] = useState(false)
  useCursor(hovered)
  const pos = toScene(POINT_POSITIONS[id])
  const color = POINT_STABILITY[id] === 'stable' ? COLORS.stable : COLORS.unstable
  return (
    <group position={pos}>
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          onSelect(id)
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {/* Oversized invisible hit target so small markers are easy to click/tap. */}
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[selected ? 0.17 : 0.13, 24, 24]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {selected && (
        <mesh rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.26, 0.32, 48]} />
          <meshBasicMaterial color={COLORS.accent} />
        </mesh>
      )}
      <Label text={id} position={[0, 0.55, 0]} highlight={selected} />
    </group>
  )
}

function System({ mode, playing, selected, onSelect }: Props & { mode: SceneMode; playing: boolean }) {
  const group = useRef<Group>(null)
  const angle = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => invalidate(), [mode, playing, invalidate])

  useFrame((_, delta) => {
    if (!group.current) return
    // Kinematic only: rotate Earth + points rigidly at Earth's mean angular speed.
    if (mode === 'inertial' && playing) angle.current += (delta * Math.PI * 2) / SECONDS_PER_YEAR
    group.current.rotation.y = mode === 'inertial' ? angle.current : 0
  })

  const earth = toScene(EARTH_POS)
  return (
    <>
      <mesh>
        <sphereGeometry args={[0.5, 48, 48]} />
        <meshBasicMaterial color={COLORS.sun} />
      </mesh>
      <Label text="Sun" position={[0, 0.9, 0]} />
      <Line points={ORBIT_POINTS} color={COLORS.orbit} lineWidth={1.5} dashed dashSize={0.15} gapSize={0.12} />
      <group ref={group}>
        <Line points={[toScene({ x: -1.15, y: 0 }), toScene({ x: 1.3, y: 0 })]} color={COLORS.line} lineWidth={1} />
        <mesh position={earth}>
          <sphereGeometry args={[0.22, 32, 32]} />
          <meshStandardMaterial color={COLORS.earth} roughness={0.8} />
        </mesh>
        <Label text="Earth" position={[earth[0], -0.55, earth[2]]} />
        {lagrangePointIds.map((id) => (
          <Marker key={id} id={id} selected={id === selected} onSelect={onSelect} />
        ))}
      </group>
    </>
  )
}

/** Interactive 3D view. Default export so it can be React.lazy-loaded (keeps three.js out of the main bundle). */
export default function LagrangeScene3D({ selected, onSelect }: Props) {
  const reduceMotion = useReducedMotion()
  const [mode, setMode] = useState<SceneMode>('rotating')
  const [playing, setPlaying] = useState(!reduceMotion)
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const animating = mode === 'inertial' && playing

  function onKeyDown(e: KeyboardEvent) {
    const c = controls.current
    if (!c) return
    const damping = c.enableDamping
    // Damping eases the change over several frames; reduced motion gets an instant jump instead.
    if (reduceMotion) c.enableDamping = false
    switch (e.key) {
      case 'ArrowLeft': c.setAzimuthalAngle(c.getAzimuthalAngle() - ROTATE_STEP); break
      case 'ArrowRight': c.setAzimuthalAngle(c.getAzimuthalAngle() + ROTATE_STEP); break
      case 'ArrowUp': c.setPolarAngle(c.getPolarAngle() - ROTATE_STEP); break
      case 'ArrowDown': c.setPolarAngle(c.getPolarAngle() + ROTATE_STEP); break
      case '+': case '=': c.dollyIn(ZOOM_STEP); break // update() clamps to minDistance/maxDistance
      case '-': case '_': c.dollyOut(ZOOM_STEP); break
      default: c.enableDamping = damping; return
    }
    c.enableDamping = damping
    e.preventDefault()
    invalidate()
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Reference frame" className="inline-flex rounded-md border border-line bg-card p-1">
          {(['rotating', 'inertial'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={cn('rounded px-3 py-1.5 text-sm font-medium', mode === m ? 'bg-ink text-white' : 'text-ink hover:bg-ink/5')}
            >
              {m === 'rotating' ? 'Rotating frame' : 'Inertial view'}
            </button>
          ))}
        </div>
        {mode === 'inertial' && (
          <Button variant="secondary" onClick={() => setPlaying((p) => !p)}>
            {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            {playing ? 'Pause' : 'Play'}
          </Button>
        )}
        <Button variant="ghost" onClick={() => controls.current?.reset()} className="ml-auto">
          <RotateCcw className="h-4 w-4" aria-hidden />
          Reset view
        </Button>
      </div>

      <div
        role="group"
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label="3D view of the Sun, Earth and the five Lagrange points. Drag or use arrow keys to rotate; scroll, pinch or use plus and minus to zoom. Use the point buttons to select a point."
        className="relative aspect-[4/3] w-full overflow-hidden rounded-card border border-line bg-card outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Canvas camera={{ position: [0, 9, 7], fov: 45 }} frameloop={animating ? 'always' : 'demand'} dpr={[1, 2]}>
          <ambientLight intensity={0.6} />
          <pointLight position={[0, 0, 0]} intensity={60} decay={1.5} />
          <directionalLight position={[3, 8, 5]} intensity={0.6} />
          <System mode={mode} playing={playing} selected={selected} onSelect={onSelect} />
          <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={4} maxDistance={24} />
        </Canvas>
      </div>
      <p className="text-xs text-muted" aria-hidden>
        Arrow keys rotate · + / − zoom
      </p>

      <p className="text-sm leading-relaxed text-muted" aria-live="polite">
        {mode === 'rotating'
          ? 'Rotating frame: the view turns with Earth, so Earth and the five points stay put.'
          : `Inertial view (kinematic, not a gravity simulation): seen from the stars, Earth circles the Sun and all five points travel with it. One year ≈ ${SECONDS_PER_YEAR} seconds.`}
        {mode === 'inertial' && reduceMotion && !playing && ' Animation is paused because your device prefers reduced motion; press Play to start it.'}
      </p>
    </div>
  )
}
