import { useMemo } from 'react'
import type { SingleCameraView } from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import { useI18n } from '../../store/language-store'
import { computeMinimapGeometry } from './minimap-geometry'

interface TrajectoryMinimapProps {
  frame: SimulationFrame
  view: SingleCameraView
}

const MINIMAP_SIZE = 132

export function TrajectoryMinimap({ frame, view }: TrajectoryMinimapProps) {
  const { t } = useI18n()
  const points = frame.trajectorySlope

  const geom = useMemo(() => computeMinimapGeometry(points, MINIMAP_SIZE, 20), [points])

  if (view !== 'top' || points.length <= 12) {
    return null
  }

  return (
    <div
      data-testid="trajectory-minimap"
      style={{
        position: 'absolute',
        right: 10,
        bottom: 10,
        width: MINIMAP_SIZE,
        height: MINIMAP_SIZE,
        borderRadius: 8,
        background: 'rgba(248, 250, 252, 0.9)',
        border: '1px solid rgba(148, 163, 184, 0.45)',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.08)',
        pointerEvents: 'none',
        zIndex: 3,
      }}
    >
      <svg width={MINIMAP_SIZE} height={MINIMAP_SIZE} viewBox={`0 0 ${MINIMAP_SIZE} ${MINIMAP_SIZE}`}>
        <line
          x1={geom.fallLineX}
          y1={14}
          x2={geom.fallLineX}
          y2={MINIMAP_SIZE - 10}
          stroke="#CBD5E1"
          strokeWidth="1"
          strokeDasharray="2 2"
        />

        <polyline
          points={geom.polylinePoints}
          fill="none"
          stroke="#E06D1B"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle cx={geom.startPoint.x} cy={geom.startPoint.y} r="2.8" fill="#64748B" />

        <g transform={`translate(${geom.endPoint.x.toFixed(1)}, ${geom.endPoint.y.toFixed(1)}) rotate(${geom.arrowAngleDeg.toFixed(1)})`}>
          <polygon points="4,0 -3,-3 -3,3" fill="#E06D1B" />
        </g>

        <circle
          cx={geom.riderPoint.x}
          cy={geom.riderPoint.y}
          r="4.2"
          fill="#2F80ED"
          stroke="#FFFFFF"
          strokeWidth="1.6"
        />

        <text x="8" y="13" fontSize="9.5" fontWeight="700" fill="#334155">
          {t.camera.svg.pathTitle}
        </text>
        <text
          x={MINIMAP_SIZE - 6}
          y={MINIMAP_SIZE - 6}
          textAnchor="end"
          fontSize="8.5"
          fontWeight="600"
          fill="#64748B"
        >
          {t.camera.svg.fallLineShort}
        </text>
      </svg>
    </div>
  )
}
