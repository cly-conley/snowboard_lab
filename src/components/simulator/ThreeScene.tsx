import { View } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Component, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CameraViewMode, SingleCameraView } from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import { CameraView } from './CameraView'
import styles from './ThreeScene.module.css'

let cachedWebGLSupport: boolean | null = null
let cachedWebGLFailed = false

export function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  if (cachedWebGLSupport !== null) return cachedWebGLSupport
  try {
    const canvas = document.createElement('canvas')
    const opts: WebGLContextAttributes = { failIfMajorPerformanceCaveat: false }
    const gl =
      (canvas.getContext('webgl2', opts) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl', opts) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl', opts) as WebGLRenderingContext | null)

    if (!gl) {
      cachedWebGLSupport = false
      return false
    }

    const loseExt = gl.getExtension('WEBGL_lose_context')
    loseExt?.loseContext()
    cachedWebGLSupport = true
    return true
  } catch {
    cachedWebGLSupport = false
    return false
  }
}

interface ErrorBoundaryProps {
  children: ReactNode
  onError: () => void
}

interface ErrorBoundaryState {
  hasError: boolean
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(): void {
    this.props.onError()
  }

  render() {
    if (this.state.hasError) {
      return null
    }
    return this.props.children
  }
}

interface CanvasInvalidatorProps {
  invalidKey: string
  containerEl: HTMLDivElement | null
}

function CanvasInvalidator({ invalidKey, containerEl }: CanvasInvalidatorProps) {
  const invalidate = useThree((s) => s.invalidate)

  useEffect(() => {
    invalidate()
    const raf = requestAnimationFrame(() => invalidate())
    return () => cancelAnimationFrame(raf)
  }, [invalidKey, invalidate])

  useEffect(() => {
    if (!containerEl || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => {
      invalidate()
    })
    ro.observe(containerEl)
    return () => ro.disconnect()
  }, [containerEl, invalidate])

  return null
}

export interface ComparisonPaneConfig {
  id: string
  view: SingleCameraView
  title: string
  subtitle: string
  badgeText: string
  badgeTone: 'good' | 'orange'
  frame: SimulationFrame
  ghostFrame?: SimulationFrame | null
}

interface ThreeSceneProps {
  frame: SimulationFrame
  ghostFrame?: SimulationFrame | null
  cameraView: CameraViewMode
  mobileSingleView: SingleCameraView
  isDesktop: boolean
  isPlaying?: boolean
  onSelectSingleView?: (view: SingleCameraView) => void
  comparisonPanes?: ComparisonPaneConfig[]
}

export function ThreeScene({
  frame,
  ghostFrame = null,
  cameraView,
  mobileSingleView,
  isDesktop,
  isPlaying = false,
  onSelectSingleView,
  comparisonPanes,
}: ThreeSceneProps) {
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null)
  const [webglFailed, setWebglFailed] = useState(cachedWebGLFailed)
  const webglSupported = useMemo(() => checkWebGLSupport(), []) && !webglFailed

  const markWebGLFailed = (failed: boolean) => {
    cachedWebGLFailed = failed
    setWebglFailed(failed)
  }

  const activeViews: SingleCameraView[] = isDesktop
    ? cameraView === 'three'
      ? ['front', 'side', 'top']
      : [cameraView]
    : [mobileSingleView]

  const isThreeGrid = !comparisonPanes && isDesktop && cameraView === 'three'
  const isCompareGrid = Boolean(comparisonPanes && comparisonPanes.length > 1)

  const invalidKey = useMemo(() => {
    if (comparisonPanes) {
      return comparisonPanes
        .map((p) => `${p.id}-${p.view}-${p.frame.edgeAngle}-${p.frame.frontFootPressure}-${p.frame.joints.frontKneeFlexion}`)
        .join('|')
    }
    return `${cameraView}-${mobileSingleView}-${isDesktop}-${frame.edgeType}-${frame.edgeAngle}-${frame.frontFootPressure}-${frame.board.yaw}-${frame.joints.frontKneeFlexion}-${frame.joints.torsoLean}-${frame.posture.comB.x.toFixed(3)}`
  }, [comparisonPanes, cameraView, mobileSingleView, isDesktop, frame])

  return (
    <div ref={setContainerEl} className={styles.wrapper} data-testid="three-scene-container">
      {comparisonPanes ? (
        <div className={isCompareGrid ? styles.compareGrid : styles.singleGrid}>
          {comparisonPanes.map((pane, idx) => (
            <div key={pane.id} className={styles.paneCell}>
              <CameraView
                view={pane.view}
                frame={pane.frame}
                ghostFrame={pane.ghostFrame}
                webglSupported={webglSupported}
                index={idx + 1}
                customTitle={pane.title}
                customSubtitle={pane.subtitle}
                badgeText={pane.badgeText}
                badgeTone={pane.badgeTone}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className={isThreeGrid ? styles.threeGrid : styles.singleGrid}>
          {activeViews.map((view, idx) => (
            <div
              key={view}
              className={isThreeGrid && view === 'top' ? styles.topSpan : styles.paneCell}
            >
              <CameraView
                view={view}
                frame={frame}
                ghostFrame={ghostFrame}
                webglSupported={webglSupported}
                compact={isThreeGrid}
                index={idx + 1}
                onSelectView={isThreeGrid ? onSelectSingleView : undefined}
              />
            </div>
          ))}
        </div>
      )}

      {webglSupported && containerEl && (
        <WebGLErrorBoundary onError={() => markWebGLFailed(true)}>
          <Canvas
            className={styles.sharedCanvas}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
            eventSource={containerEl}
            dpr={isDesktop ? [1, 1.5] : [1, 1.25]}
            frameloop={isPlaying ? 'always' : 'demand'}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'default',
              failIfMajorPerformanceCaveat: false,
            }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener(
                'webglcontextlost',
                (e) => {
                  e.preventDefault()
                  markWebGLFailed(true)
                },
                { once: true }
              )
              gl.domElement.addEventListener('webglcontextrestored', () => {
                markWebGLFailed(false)
              })
            }}
          >
            <CanvasInvalidator invalidKey={invalidKey} containerEl={containerEl} />
            <View.Port />
          </Canvas>
        </WebGLErrorBoundary>
      )}
    </div>
  )
}
