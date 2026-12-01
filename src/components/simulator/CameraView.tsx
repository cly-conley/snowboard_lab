import { View } from '@react-three/drei'
import { useRef } from 'react'
import type { SingleCameraView } from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import { useI18n } from '../../store/language-store'
import { CameraRigAndProjector } from './CameraRigAndProjector'
import styles from './CameraView.module.css'
import { Fallback2DScene } from './Fallback2DScene'
import { OverlayLayer } from './OverlayLayer'
import { SceneContent } from './SceneContent'
import { TrajectoryMinimap } from './TrajectoryMinimap'
import type { OverlayUpdater } from './overlay-types'

interface CameraViewProps {
  view: SingleCameraView
  frame: SimulationFrame
  ghostFrame?: SimulationFrame | null
  webglSupported: boolean
  compact?: boolean
  index?: number
  customTitle?: string
  customSubtitle?: string
  badgeText?: string
  badgeTone?: 'good' | 'orange'
  onSelectView?: (view: SingleCameraView) => void
}

export function CameraView({
  view,
  frame,
  ghostFrame = null,
  webglSupported,
  compact = false,
  index = 1,
  customTitle,
  customSubtitle,
  badgeText,
  badgeTone,
  onSelectView,
}: CameraViewProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const comRef = useRef<OverlayUpdater | null>(null)
  const pressureRef = useRef<OverlayUpdater | null>(null)
  const edgeRef = useRef<OverlayUpdater | null>(null)
  const { t } = useI18n()

  const meta = t.camera[view]
  const displayTitle = customTitle ?? meta.title
  const displaySubtitle = customSubtitle ?? meta.subtitle

  return (
    <div
      className={compact ? `${styles.card} ${styles.cardCompact}` : styles.card}
      data-testid={`camera-view-${view}`}
    >
      <div className={styles.header}>
        <div>
          {badgeText && (
            <span
              className={badgeTone === 'good' ? 'badge badge-good' : 'badge badge-orange'}
              style={{ marginRight: '0.45rem' }}
            >
              {badgeText}
            </span>
          )}
          <span className={styles.title}>{displayTitle}</span>
          <span className={styles.subtitle}>{displaySubtitle}</span>
        </div>
        {onSelectView && (
          <button
            type="button"
            className={styles.focusBtn}
            onClick={() => onSelectView(view)}
            title={`${t.camera.focusTitlePrefix} ${meta.title}`}
          >
            {t.camera.focusBtn}
          </button>
        )}
      </div>

      <div ref={viewportRef} className={styles.viewport}>
        {webglSupported ? (
          <View className={styles.glView} index={index}>
            <CameraRigAndProjector
              view={view}
              frame={frame}
              viewportRef={viewportRef}
              comRef={comRef}
              pressureRef={pressureRef}
              edgeRef={edgeRef}
            />
            <SceneContent frame={frame} ghostFrame={ghostFrame} />
          </View>
        ) : (
          <Fallback2DScene
            view={view}
            frame={frame}
            ghostFrame={ghostFrame}
            viewportRef={viewportRef}
            comRef={comRef}
            pressureRef={pressureRef}
            edgeRef={edgeRef}
          />
        )}

        <OverlayLayer
          frame={frame}
          view={view}
          comRef={comRef}
          pressureRef={pressureRef}
          edgeRef={edgeRef}
        />

        <TrajectoryMinimap frame={frame} view={view} />
      </div>
    </div>
  )
}
