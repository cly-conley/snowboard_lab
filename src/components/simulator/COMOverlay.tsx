import { useImperativeHandle, useRef, type Ref } from 'react'
import type { SimulationFrame } from '../../engine/motion-engine'
import { useI18n } from '../../store/language-store'
import type { OverlayUpdater, ProjectedOverlayPoints } from './overlay-types'

interface COMOverlayProps {
  frame: SimulationFrame
  ref?: Ref<OverlayUpdater>
}

export function COMOverlay({ frame, ref }: COMOverlayProps) {
  const { t } = useI18n()
  const dropLineRef = useRef<SVGLineElement>(null)
  const comCircleRef = useRef<SVGCircleElement>(null)
  const comCrossHRef = useRef<SVGLineElement>(null)
  const comCrossVRef = useRef<SVGLineElement>(null)
  const projCircleRef = useRef<SVGCircleElement>(null)
  const offsetLineRef = useRef<SVGLineElement>(null)
  const labelGroupRef = useRef<SVGGElement>(null)

  const kneeFrontRef = useRef<SVGCircleElement>(null)
  const kneeRearRef = useRef<SVGCircleElement>(null)
  const pelvisRef = useRef<SVGCircleElement>(null)

  useImperativeHandle(ref, () => ({
    update(pts: ProjectedOverlayPoints) {
      const { com, comProj, boardCenter, frontKnee, rearKnee, pelvis } = pts
      if (dropLineRef.current) {
        dropLineRef.current.setAttribute('x1', com.x.toFixed(1))
        dropLineRef.current.setAttribute('y1', com.y.toFixed(1))
        dropLineRef.current.setAttribute('x2', comProj.x.toFixed(1))
        dropLineRef.current.setAttribute('y2', comProj.y.toFixed(1))
      }
      if (comCircleRef.current) {
        comCircleRef.current.setAttribute('cx', com.x.toFixed(1))
        comCircleRef.current.setAttribute('cy', com.y.toFixed(1))
      }
      if (comCrossHRef.current) {
        comCrossHRef.current.setAttribute('x1', (com.x - 5).toFixed(1))
        comCrossHRef.current.setAttribute('y1', com.y.toFixed(1))
        comCrossHRef.current.setAttribute('x2', (com.x + 5).toFixed(1))
        comCrossHRef.current.setAttribute('y2', com.y.toFixed(1))
      }
      if (comCrossVRef.current) {
        comCrossVRef.current.setAttribute('x1', com.x.toFixed(1))
        comCrossVRef.current.setAttribute('y1', (com.y - 5).toFixed(1))
        comCrossVRef.current.setAttribute('x2', com.x.toFixed(1))
        comCrossVRef.current.setAttribute('y2', (com.y + 5).toFixed(1))
      }
      if (projCircleRef.current) {
        projCircleRef.current.setAttribute('cx', comProj.x.toFixed(1))
        projCircleRef.current.setAttribute('cy', comProj.y.toFixed(1))
      }
      if (offsetLineRef.current) {
        offsetLineRef.current.setAttribute('x1', boardCenter.x.toFixed(1))
        offsetLineRef.current.setAttribute('y1', boardCenter.y.toFixed(1))
        offsetLineRef.current.setAttribute('x2', comProj.x.toFixed(1))
        offsetLineRef.current.setAttribute('y2', comProj.y.toFixed(1))
      }
      if (labelGroupRef.current) {
        const rawLx =
          pts.view === 'top' ? Math.max(com.x, boardCenter.x) + 46 : com.x + 12
        const rawLy = pts.view === 'top' ? com.y - 10 : com.y - 12
        const lx = Math.min(Math.max(rawLx, 8), Math.max(pts.width - 108, 8))
        const ly = Math.min(Math.max(rawLy, 16), Math.max(pts.height - 20, 16))
        labelGroupRef.current.setAttribute('transform', `translate(${lx.toFixed(1)}, ${ly.toFixed(1)})`)
      }
      if (kneeFrontRef.current) {
        kneeFrontRef.current.setAttribute('cx', frontKnee.x.toFixed(1))
        kneeFrontRef.current.setAttribute('cy', frontKnee.y.toFixed(1))
      }
      if (kneeRearRef.current) {
        kneeRearRef.current.setAttribute('cx', rearKnee.x.toFixed(1))
        kneeRearRef.current.setAttribute('cy', rearKnee.y.toFixed(1))
      }
      if (pelvisRef.current) {
        pelvisRef.current.setAttribute('cx', pelvis.x.toFixed(1))
        pelvisRef.current.setAttribute('cy', pelvis.y.toFixed(1))
      }
    },
  }))

  const offsetCm = Math.round(frame.posture.comDistanceToBoardCenterM * 100)
  const overSupport = frame.posture.isComOverSupport

  return (
    <g className="com-overlay">
      {/* Subtle joint markers */}
      <circle ref={kneeFrontRef} cx="0" cy="0" r="4.5" fill="none" stroke="#2F80ED" strokeWidth="1.8" />
      <circle ref={kneeRearRef} cx="0" cy="0" r="4.5" fill="none" stroke="#2F80ED" strokeWidth="1.8" />
      <circle ref={pelvisRef} cx="0" cy="0" r="4.5" fill="none" stroke="#2F80ED" strokeWidth="1.8" />

      {/* Distance from board center to COM projection */}
      <line
        ref={offsetLineRef}
        x1="0"
        y1="0"
        x2="0"
        y2="0"
        stroke={overSupport ? '#2F80ED' : '#DC2626'}
        strokeWidth="2"
      />

      {/* Vertical projection line */}
      <line
        ref={dropLineRef}
        x1="0"
        y1="0"
        x2="0"
        y2="0"
        stroke="#2F80ED"
        strokeWidth="1.8"
        strokeDasharray="4 3"
      />

      {/* COM projection point on snow plane */}
      <circle
        ref={projCircleRef}
        cx="0"
        cy="0"
        r="4.5"
        fill={overSupport ? '#2F80ED' : '#DC2626'}
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />

      {/* COM body marker */}
      <circle
        ref={comCircleRef}
        cx="0"
        cy="0"
        r="7.5"
        fill="#F2994A"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
      <line ref={comCrossHRef} x1="0" y1="0" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="1.5" />
      <line ref={comCrossVRef} x1="0" y1="0" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="1.5" />

      {/* COM label */}
      <g ref={labelGroupRef} transform="translate(10, 20)">
        <rect
          x="0"
          y="-11"
          width="98"
          height="20"
          rx="4"
          fill="rgba(255,255,255,0.9)"
          stroke={overSupport ? '#2F80ED' : '#DC2626'}
          strokeWidth="1"
        />
        <text x="6" y="3" fontSize="11" fontWeight="700" fill="#14213D">
          {t.camera.svg.comPrefix} {offsetCm}cm {overSupport ? '✓' : '!'}
        </text>
      </g>
    </g>
  )
}
