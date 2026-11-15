import { useImperativeHandle, useRef, type Ref } from 'react'
import type { SingleCameraView } from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import { useI18n } from '../../store/language-store'
import type { OverlayUpdater, ProjectedOverlayPoints } from './overlay-types'

interface EdgeAngleIndicatorProps {
  frame: SimulationFrame
  view: SingleCameraView
  ref?: Ref<OverlayUpdater>
}

export function EdgeAngleIndicator({ frame, view, ref }: EdgeAngleIndicatorProps) {
  const edgeLineRef = useRef<SVGLineElement>(null)
  const snowRefLineRef = useRef<SVGLineElement>(null)
  const dirArrowRef = useRef<SVGLineElement>(null)
  const fallLineRef = useRef<SVGLineElement>(null)
  const noseTagRef = useRef<SVGGElement>(null)
  const edgeBadgeRef = useRef<SVGGElement>(null)
  const { t } = useI18n()

  useImperativeHandle(ref, () => ({
    update(pts: ProjectedOverlayPoints) {
      const {
        heelEdgeMid,
        toeEdgeMid,
        boardCenter,
        nose,
        velocityEnd,
        downhillRefStart,
        downhillRefEnd,
      } = pts

      if (edgeLineRef.current) {
        edgeLineRef.current.setAttribute('x1', heelEdgeMid.x.toFixed(1))
        edgeLineRef.current.setAttribute('y1', heelEdgeMid.y.toFixed(1))
        edgeLineRef.current.setAttribute('x2', toeEdgeMid.x.toFixed(1))
        edgeLineRef.current.setAttribute('y2', toeEdgeMid.y.toFixed(1))
      }
      if (snowRefLineRef.current) {
        const dx = toeEdgeMid.x - heelEdgeMid.x
        const anchorX = frame.edgeType === 'toe' ? toeEdgeMid.x : heelEdgeMid.x
        const anchorY = frame.edgeType === 'toe' ? toeEdgeMid.y : heelEdgeMid.y
        const sign = frame.edgeType === 'toe' ? -1 : 1
        snowRefLineRef.current.setAttribute('x1', anchorX.toFixed(1))
        snowRefLineRef.current.setAttribute('y1', anchorY.toFixed(1))
        snowRefLineRef.current.setAttribute(
          'x2',
          (anchorX + sign * Math.max(Math.abs(dx), 28)).toFixed(1)
        )
        snowRefLineRef.current.setAttribute('y2', anchorY.toFixed(1))
      }
      if (dirArrowRef.current) {
        dirArrowRef.current.setAttribute('x1', boardCenter.x.toFixed(1))
        dirArrowRef.current.setAttribute('y1', boardCenter.y.toFixed(1))
        dirArrowRef.current.setAttribute('x2', velocityEnd.x.toFixed(1))
        dirArrowRef.current.setAttribute('y2', velocityEnd.y.toFixed(1))
      }
      if (fallLineRef.current) {
        fallLineRef.current.setAttribute('x1', downhillRefStart.x.toFixed(1))
        fallLineRef.current.setAttribute('y1', downhillRefStart.y.toFixed(1))
        fallLineRef.current.setAttribute('x2', downhillRefEnd.x.toFixed(1))
        fallLineRef.current.setAttribute('y2', downhillRefEnd.y.toFixed(1))
      }
      if (noseTagRef.current) {
        const nx = Math.min(Math.max(nose.x - 18, 6), Math.max(pts.width - 48, 6))
        const ny = Math.min(Math.max(nose.y - 12, 16), Math.max(pts.height - 16, 16))
        noseTagRef.current.setAttribute('transform', `translate(${nx.toFixed(1)}, ${ny.toFixed(1)})`)
      }
      if (edgeBadgeRef.current) {
        const bx = Math.min(Math.max(boardCenter.x - 42, 8), Math.max(pts.width - 92, 8))
        const by = Math.min(Math.max(boardCenter.y + 42, 24), Math.max(pts.height - 16, 24))
        edgeBadgeRef.current.setAttribute('transform', `translate(${bx.toFixed(1)}, ${by.toFixed(1)})`)
      }
    },
  }))

  const edgeLabel =
    frame.edgeType === 'flat'
      ? `${t.camera.svg.flatShort} 0°`
      : `${frame.edgeType === 'heel' ? t.camera.svg.heelShort : t.camera.svg.toeShort} ${frame.edgeAngle.toFixed(0)}°`

  return (
    <g className="edge-direction-overlay">
      {/* Downhill fall-line reference */}
      <line
        ref={fallLineRef}
        x1="0"
        y1="0"
        x2="0"
        y2="0"
        stroke="#64748B"
        strokeWidth="1.5"
        strokeDasharray="3 3"
        opacity="0.7"
      />

      {/* Movement direction overlay arrow */}
      <line
        ref={dirArrowRef}
        x1="0"
        y1="0"
        x2="0"
        y2="0"
        stroke="#E06D1B"
        strokeWidth="2.2"
        strokeOpacity="0.85"
      />

      {/* Side-view snow-plane reference & edge angle line */}
      {view === 'side' && (
        <>
          <line
            ref={snowRefLineRef}
            x1="0"
            y1="0"
            x2="0"
            y2="0"
            stroke="#64748B"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
          <line
            ref={edgeLineRef}
            x1="0"
            y1="0"
            x2="0"
            y2="0"
            stroke="#F2994A"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Nose tag (helpful in Front & Top views) */}
      {view !== 'side' && (
        <g ref={noseTagRef} transform="translate(10, 16)">
          <rect x="0" y="-10" width="40" height="16" rx="3" fill="rgba(20,33,61,0.85)" />
          <text x="6" y="2" fontSize="10" fontWeight="700" fill="#F8FAFC">
            {t.camera.svg.noseTag}
          </text>
        </g>
      )}

      {/* Edge angle indicator pill */}
      <g ref={edgeBadgeRef} transform="translate(10, 100)">
        <rect
          x="0"
          y="-11"
          width="84"
          height="20"
          rx="4"
          fill="rgba(255,255,255,0.92)"
          stroke={frame.edgeType === 'flat' ? '#64748B' : '#F2994A'}
          strokeWidth="1.6"
        />
        <text x="7" y="3" fontSize="11" fontWeight="700" fill="#14213D">
          {edgeLabel}
        </text>
      </g>
    </g>
  )
}
