import type { RefObject } from 'react'
import type { SingleCameraView } from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import { useI18n } from '../../store/language-store'
import { COMOverlay } from './COMOverlay'
import { EdgeAngleIndicator } from './EdgeAngleIndicator'
import { PressureOverlay } from './PressureOverlay'
import type { OverlayUpdater } from './overlay-types'

interface OverlayLayerProps {
  frame: SimulationFrame
  view: SingleCameraView
  comRef: RefObject<OverlayUpdater | null>
  pressureRef: RefObject<OverlayUpdater | null>
  edgeRef: RefObject<OverlayUpdater | null>
}

export function OverlayLayer({
  frame,
  view,
  comRef,
  pressureRef,
  edgeRef,
}: OverlayLayerProps) {
  const { t } = useI18n()

  return (
    <svg
      aria-label={`${t.camera[view].title} ${t.camera.overlayAriaSuffix}`}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 2,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <EdgeAngleIndicator ref={edgeRef} frame={frame} view={view} />
      <COMOverlay ref={comRef} frame={frame} />
      <PressureOverlay ref={pressureRef} frame={frame} />
    </svg>
  )
}
