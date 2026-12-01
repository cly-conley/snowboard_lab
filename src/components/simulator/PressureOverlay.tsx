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
  const frontLeaderRef = useRef<SVGLineElement>(null)
  const rearLeaderRef = useRef<SVGLineElement>(null)
  const { t } = useI18n()

  useImperativeHandle(ref, () => ({
    update(pts: ProjectedOverlayPoints) {
      const clampX = (x: number) => Math.min(Math.max(x, 6), Math.max(pts.width - 76, 6))
      const clampY = (y: number) => Math.min(Math.max(y, 20), Math.max(pts.height - 22, 20))

      let fx: number
      let fy: number
      let rx: number
      let ry: number

      if (pts.view === 'top') {
        const leftX = clampX(Math.min(pts.frontBinding.x, pts.rearBinding.x) - 88)
        fx = leftX
        rx = leftX
        fy = clampY(pts.frontBinding.y)
        ry = clampY(pts.rearBinding.y)
        // Enforce at least 26px vertical separation when board is nearly horizontal
        if (Math.abs(fy - ry) < 26) {
          const midY = (fy + ry) * 0.5
          if (fy <= ry) {
            fy = clampY(midY - 14)
            ry = clampY(midY + 14)
          } else {
            ry = clampY(midY - 14)
            fy = clampY(midY + 14)
          }
        }
        if (frontLeaderRef.current) {
          frontLeaderRef.current.setAttribute('x1', (fx + 70).toFixed(1))
          frontLeaderRef.current.setAttribute('y1', (fy - 1).toFixed(1))
          frontLeaderRef.current.setAttribute('x2', pts.frontBinding.x.toFixed(1))
          frontLeaderRef.current.setAttribute('y2', pts.frontBinding.y.toFixed(1))
          frontLeaderRef.current.setAttribute('opacity', '0.85')
        }
        if (rearLeaderRef.current) {
          rearLeaderRef.current.setAttribute('x1', (rx + 70).toFixed(1))
          rearLeaderRef.current.setAttribute('y1', (ry - 1).toFixed(1))
          rearLeaderRef.current.setAttribute('x2', pts.rearBinding.x.toFixed(1))
          rearLeaderRef.current.setAttribute('y2', pts.rearBinding.y.toFixed(1))
          rearLeaderRef.current.setAttribute('opacity', '0.85')
        }
      } else {
        fx =
          pts.view === 'side'
            ? clampX(pts.frontBinding.x + 14)
            : clampX(pts.frontBinding.x - 34)
        fy =
          pts.view === 'side'
            ? clampY(pts.frontBinding.y - 26)
            : clampY(pts.frontBinding.y + 14)
        rx =
          pts.view === 'side'
            ? clampX(pts.rearBinding.x - 82)
            : clampX(pts.rearBinding.x - 34)
        ry =
          pts.view === 'side'
            ? clampY(pts.rearBinding.y - 26)
            : clampY(pts.rearBinding.y + 14)
        frontLeaderRef.current?.setAttribute('opacity', '0')
        rearLeaderRef.current?.setAttribute('opacity', '0')
      }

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
      <line
        ref={frontLeaderRef}
        x1="0"
        y1="0"
        x2="0"
        y2="0"
        stroke="#94A3B8"
        strokeWidth="1.2"
        strokeDasharray="2 2"
        opacity="0"
      />
      <line
        ref={rearLeaderRef}
        x1="0"
        y1="0"
        x2="0"
        y2="0"
        stroke="#94A3B8"
        strokeWidth="1.2"
        strokeDasharray="2 2"
        opacity="0"
      />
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
