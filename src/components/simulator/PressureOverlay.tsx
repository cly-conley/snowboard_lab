import { useImperativeHandle, useRef, type Ref } from 'react'
import type { SimulationFrame } from '../../engine/motion-engine'
import { useI18n } from '../../store/language-store'
import type { OverlayUpdater, ProjectedOverlayPoints } from './overlay-types'

interface PressureOverlayProps {
  frame: SimulationFrame
  ref?: Ref<OverlayUpdater>
}

export function PressureOverlay({ frame, ref }: PressureOverlayProps) {
  const frontGroupRef = useRef<SVGGElement>(null)
  const rearGroupRef = useRef<SVGGElement>(null)
  const { t } = useI18n()

  useImperativeHandle(ref, () => ({
    update(pts: ProjectedOverlayPoints) {
      const clampX = (x: number) => Math.min(Math.max(x, 6), Math.max(pts.width - 76, 6))
      const clampY = (y: number) => Math.min(Math.max(y, 20), Math.max(pts.height - 22, 20))

      const fx =
        pts.view === 'side'
          ? clampX(pts.frontBinding.x + 14)
          : clampX(pts.frontBinding.x - 34)
      const fy =
        pts.view === 'side'
          ? clampY(pts.frontBinding.y - 26)
          : clampY(pts.frontBinding.y + 14)

      const rx =
        pts.view === 'side'
          ? clampX(pts.rearBinding.x - 82)
          : clampX(pts.rearBinding.x - 34)
      const ry =
        pts.view === 'side'
          ? clampY(pts.rearBinding.y - 26)
          : clampY(pts.rearBinding.y + 14)

      if (frontGroupRef.current) {
        frontGroupRef.current.setAttribute('transform', `translate(${fx.toFixed(1)}, ${fy.toFixed(1)})`)
      }
      if (rearGroupRef.current) {
        rearGroupRef.current.setAttribute('transform', `translate(${rx.toFixed(1)}, ${ry.toFixed(1)})`)
      }
    },
  }))

  const { frontFootPressure, rearFootPressure, pressure } = frame

  return (
    <g className="pressure-overlay">
      <g ref={frontGroupRef} transform="translate(10, 40)">
        <rect
          x="0"
          y="-12"
          width="70"
          height="22"
          rx="4"
          fill="rgba(255,255,255,0.92)"
          stroke={pressure.frontColor}
          strokeWidth="1.8"
        />
        <text x="6" y="3" fontSize="11" fontWeight="700" fill="#14213D">
          {t.camera.svg.frontFootShort}: {frontFootPressure}%
        </text>
      </g>

      <g ref={rearGroupRef} transform="translate(10, 70)">
        <rect
          x="0"
          y="-12"
          width="70"
          height="22"
          rx="4"
          fill="rgba(255,255,255,0.92)"
          stroke={pressure.rearColor}
          strokeWidth="1.8"
        />
        <text x="6" y="3" fontSize="11" fontWeight="700" fill="#14213D">
          {t.camera.svg.rearFootShort}: {rearFootPressure}%
        </text>
      </g>
    </g>
  )
}
