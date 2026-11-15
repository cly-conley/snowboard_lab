import { useEffect, useMemo, useState, type RefObject } from 'react'
import * as THREE from 'three'
import {
  BOARD_LENGTH_M,
  BOARD_WIDTH_M,
  boardPointToSlope,
  getStanceSign,
  type SingleCameraView,
  type Vec3,
} from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import { useI18n } from '../../store/language-store'
import {
  computeOverlayProjection,
  configureCameraForFrame,
  createCameraProjectionScratch,
  projectSlopePoint,
} from './camera-projection'
import type { OverlayUpdater, Point2D } from './overlay-types'

interface Fallback2DSceneProps {
  view: SingleCameraView
  frame: SimulationFrame
  ghostFrame?: SimulationFrame | null
  viewportRef: RefObject<HTMLDivElement | null>
  comRef: RefObject<OverlayUpdater | null>
  pressureRef: RefObject<OverlayUpdater | null>
  edgeRef: RefObject<OverlayUpdater | null>
}

interface ProjectedMannequin {
  pelvis: Point2D
  frontHip: Point2D
  rearHip: Point2D
  frontKnee: Point2D
  rearKnee: Point2D
  frontAnkle: Point2D
  rearAnkle: Point2D
  shoulderCenter: Point2D
  head: Point2D
  frontShoulder: Point2D
  rearShoulder: Point2D
  frontElbow: Point2D
  rearElbow: Point2D
  frontWrist: Point2D
  rearWrist: Point2D
}

function toPointsAttr(pts: Point2D[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
}

export function Fallback2DScene({
  view,
  frame,
  ghostFrame = null,
  viewportRef,
  comRef,
  pressureRef,
  edgeRef,
}: Fallback2DSceneProps) {
  const { t } = useI18n()
  const [size, setSize] = useState({ width: 480, height: 270 })

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return

    const update = () => {
      if (el.clientWidth > 4 && el.clientHeight > 4) {
        setSize({ width: el.clientWidth, height: el.clientHeight })
      }
    }
    update()

    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [viewportRef])

  const cam = useMemo(() => new THREE.PerspectiveCamera(38, 1.6, 0.1, 50), [])
  const scratch = useMemo(() => createCameraProjectionScratch(), [])

  const scene2D = useMemo(() => {
    const { width, height } = size
    const slopeQuat = configureCameraForFrame(cam, view, frame, width, height, scratch)
    const p = (v: Vec3): Point2D =>
      projectSlopePoint(cam, slopeQuat, v, width, height, scratch.pt)

    const overlay = computeOverlayProjection(cam, slopeQuat, view, frame, width, height, scratch)

    const projectJoints = (f: SimulationFrame): ProjectedMannequin => {
      const j = f.posture.jointsS
      return {
        pelvis: p(j.pelvis),
        frontHip: p(j.frontHip),
        rearHip: p(j.rearHip),
        frontKnee: p(j.frontKnee),
        rearKnee: p(j.rearKnee),
        frontAnkle: p(j.frontAnkle),
        rearAnkle: p(j.rearAnkle),
        shoulderCenter: p(j.shoulderCenter),
        head: p(j.head),
        frontShoulder: p(j.frontShoulder),
        rearShoulder: p(j.rearShoulder),
        frontElbow: p(j.frontElbow),
        rearElbow: p(j.rearElbow),
        frontWrist: p(j.frontWrist),
        rearWrist: p(j.rearWrist),
      }
    }

    // Snow surface grid lines on y_S = 0
    const gridLines: Array<{ x1: number; y1: number; x2: number; y2: number }> = []
    for (let i = -3; i <= 3; i++) {
      const a = p({ x: i * 0.5, y: 0, z: -1.8 })
      const b = p({ x: i * 0.5, y: 0, z: 1.8 })
      gridLines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y })

      const c = p({ x: -1.8, y: 0, z: i * 0.5 })
      const d = p({ x: 1.8, y: 0, z: i * 0.5 })
      gridLines.push({ x1: c.x, y1: c.y, x2: d.x, y2: d.y })
    }

    // Snowboard outline (shaped polygon in Slope frame)
    const s = getStanceSign(frame.stance)
    const hl = BOARD_LENGTH_M / 2
    const hw = BOARD_WIDTH_M / 2
    const { boardSlopeQuat, boardCenterInSlope } = frame.boardKinematics
    const toBoard = (lx: number, lz: number) =>
      p(boardPointToSlope({ x: s * lx, y: 0.008, z: lz }, boardSlopeQuat, boardCenterInSlope))

    const noseTip = toBoard(hl, 0)
    const noseToe = toBoard(hl * 0.82, hw)
    const tailToe = toBoard(-hl * 0.82, hw)
    const tailTip = toBoard(-hl, 0)
    const tailHeel = toBoard(-hl * 0.82, -hw)
    const noseHeel = toBoard(hl * 0.82, -hw)

    const boardPolygon = [noseTip, noseToe, tailToe, tailTip, tailHeel, noseHeel]
    const supportPolygon = frame.boardKinematics.supportPolygonInSlope.map(p)
    const trajectory = frame.trajectorySlope.map(p)

    return {
      overlay,
      gridLines,
      boardPolygon,
      toeEdgeSeg: [noseToe, tailToe] as const,
      heelEdgeSeg: [noseHeel, tailHeel] as const,
      supportPolygon,
      trajectory,
      rider: projectJoints(frame),
      ghost: ghostFrame ? projectJoints(ghostFrame) : null,
      horizonY: p({ x: 0, y: 0, z: -6 }).y,
    }
  }, [size, cam, scratch, view, frame, ghostFrame])

  useEffect(() => {
    comRef.current?.update(scene2D.overlay)
    pressureRef.current?.update(scene2D.overlay)
    edgeRef.current?.update(scene2D.overlay)
  }, [scene2D, comRef, pressureRef, edgeRef])

  const renderMannequin = (m: ProjectedMannequin, isGhost: boolean) => {
    const opacity = isGhost ? 0.34 : 1
    const limbColor = isGhost ? '#60A5FA' : '#2F80ED'
    const darkColor = isGhost ? '#475569' : '#14213D'
    const torsoWidth = view === 'top' ? 10 : 12

    return (
      <g opacity={opacity}>
        {/* Rear leg & hip link */}
        <line
          x1={m.rearAnkle.x}
          y1={m.rearAnkle.y}
          x2={m.rearKnee.x}
          y2={m.rearKnee.y}
          stroke={limbColor}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <line
          x1={m.rearKnee.x}
          y1={m.rearKnee.y}
          x2={m.rearHip.x}
          y2={m.rearHip.y}
          stroke={limbColor}
          strokeWidth="7.5"
          strokeLinecap="round"
        />

        {/* Pelvis & spine */}
        <line
          x1={m.rearHip.x}
          y1={m.rearHip.y}
          x2={m.frontHip.x}
          y2={m.frontHip.y}
          stroke={darkColor}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <line
          x1={m.pelvis.x}
          y1={m.pelvis.y}
          x2={m.shoulderCenter.x}
          y2={m.shoulderCenter.y}
          stroke={darkColor}
          strokeWidth={torsoWidth}
          strokeLinecap="round"
        />
        <line
          x1={m.rearShoulder.x}
          y1={m.rearShoulder.y}
          x2={m.frontShoulder.x}
          y2={m.frontShoulder.y}
          stroke={darkColor}
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Arms */}
        <line
          x1={m.rearShoulder.x}
          y1={m.rearShoulder.y}
          x2={m.rearElbow.x}
          y2={m.rearElbow.y}
          stroke={limbColor}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line
          x1={m.rearElbow.x}
          y1={m.rearElbow.y}
          x2={m.rearWrist.x}
          y2={m.rearWrist.y}
          stroke={limbColor}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <line
          x1={m.frontShoulder.x}
          y1={m.frontShoulder.y}
          x2={m.frontElbow.x}
          y2={m.frontElbow.y}
          stroke={limbColor}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line
          x1={m.frontElbow.x}
          y1={m.frontElbow.y}
          x2={m.frontWrist.x}
          y2={m.frontWrist.y}
          stroke={limbColor}
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Front leg */}
        <line
          x1={m.frontAnkle.x}
          y1={m.frontAnkle.y}
          x2={m.frontKnee.x}
          y2={m.frontKnee.y}
          stroke={limbColor}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <line
          x1={m.frontKnee.x}
          y1={m.frontKnee.y}
          x2={m.frontHip.x}
          y2={m.frontHip.y}
          stroke={limbColor}
          strokeWidth="7.5"
          strokeLinecap="round"
        />

        {/* Boots */}
        <circle cx={m.frontAnkle.x} cy={m.frontAnkle.y} r="5.5" fill={darkColor} />
        <circle cx={m.rearAnkle.x} cy={m.rearAnkle.y} r="5.5" fill={darkColor} />

        {/* Head */}
        <circle
          cx={m.head.x}
          cy={m.head.y}
          r={view === 'top' ? 10 : 12}
          fill={darkColor}
          stroke={isGhost ? '#93C5FD' : '#FFFFFF'}
          strokeWidth="1.5"
        />
      </g>
    )
  }

  return (
    <div
      data-testid={`webgl-fallback-${view}`}
      style={{ position: 'relative', width: '100%', height: '100%' }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${size.width} ${size.height}`}
        preserveAspectRatio="none"
        style={{ display: 'block', background: '#DCE7F3' }}
        aria-label={`${t.camera[view].title} ${t.camera.fallback2dBadge}`}
      >
        {/* Sky/Slope Backdrop */}
        {view !== 'top' && (
          <rect
            x="0"
            y="0"
            width={size.width}
            height={Math.max(0, Math.min(size.height, scene2D.horizonY))}
            fill="#ECF2F8"
          />
        )}

        {/* Snow Grid */}
        {scene2D.gridLines.map((line, idx) => (
          <line
            key={idx}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="#C3D1E0"
            strokeWidth="1"
          />
        ))}

        {/* Support Region Polygon */}
        <polygon
          points={toPointsAttr(scene2D.supportPolygon)}
          fill="rgba(47, 128, 237, 0.14)"
          stroke="#2F80ED"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />

        {/* Trajectory Path */}
        <polyline
          points={toPointsAttr(scene2D.trajectory)}
          fill="none"
          stroke="#F2994A"
          strokeWidth="2.8"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />

        {/* Snowboard Deck */}
        <polygon
          points={toPointsAttr(scene2D.boardPolygon)}
          fill="#1B2845"
          stroke="#475569"
          strokeWidth="1.5"
        />

        {/* Active Edge Highlight */}
        <line
          x1={scene2D.heelEdgeSeg[0].x}
          y1={scene2D.heelEdgeSeg[0].y}
          x2={scene2D.heelEdgeSeg[1].x}
          y2={scene2D.heelEdgeSeg[1].y}
          stroke={frame.edgeType === 'heel' ? '#F2994A' : '#64748B'}
          strokeWidth={frame.edgeType === 'heel' ? 3.5 : 1.5}
          strokeLinecap="round"
        />
        <line
          x1={scene2D.toeEdgeSeg[0].x}
          y1={scene2D.toeEdgeSeg[0].y}
          x2={scene2D.toeEdgeSeg[1].x}
          y2={scene2D.toeEdgeSeg[1].y}
          stroke={frame.edgeType === 'toe' ? '#F2994A' : '#64748B'}
          strokeWidth={frame.edgeType === 'toe' ? 3.5 : 1.5}
          strokeLinecap="round"
        />

        {/* Front / Rear Pressure Binding Pads */}
        <circle
          cx={scene2D.overlay.frontBinding.x}
          cy={scene2D.overlay.frontBinding.y}
          r="7"
          fill={frame.pressure.frontColor}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <circle
          cx={scene2D.overlay.rearBinding.x}
          cy={scene2D.overlay.rearBinding.y}
          r="7"
          fill={frame.pressure.rearColor}
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />

        {/* Optional Ghost Posture */}
        {scene2D.ghost && renderMannequin(scene2D.ghost, true)}

        {/* Primary Rider Skeleton */}
        {renderMannequin(scene2D.rider, false)}
      </svg>

      <span
        style={{
          position: 'absolute',
          right: '8px',
          top: '8px',
          fontSize: '0.68rem',
          fontWeight: 600,
          color: '#3E4C66',
          background: 'rgba(255, 255, 255, 0.85)',
          border: '1px solid #CBD5E1',
          borderRadius: '999px',
          padding: '2px 8px',
          pointerEvents: 'none',
        }}
      >
        {t.camera.fallback2dBadge}
      </span>
    </div>
  )
}
