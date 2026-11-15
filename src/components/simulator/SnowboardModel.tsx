import { Line } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import {
  BOARD_LENGTH_M,
  BOARD_WIDTH_M,
  DEFAULT_STANCE_WIDTH_M,
  degToRad,
  getBindingXPositions,
  getStanceSign,
} from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'

interface SnowboardModelProps {
  frame: SimulationFrame
}

function createBoardGeometry(): THREE.ExtrudeGeometry {
  const halfL = BOARD_LENGTH_M / 2
  const halfW = BOARD_WIDTH_M / 2
  const waistHalfW = halfW * 0.88
  const tipRadius = halfW

  const shape = new THREE.Shape()
  // Start at tail-heel corner, trace rounded snowboard outline with gentle sidecut
  shape.moveTo(-halfL + tipRadius, -halfW)
  shape.quadraticCurveTo(0, -waistHalfW, halfL - tipRadius, -halfW)
  shape.absarc(halfL - tipRadius, 0, tipRadius, -Math.PI / 2, Math.PI / 2, false)
  shape.quadraticCurveTo(0, waistHalfW, -halfL + tipRadius, halfW)
  shape.absarc(-halfL + tipRadius, 0, tipRadius, Math.PI / 2, (3 * Math.PI) / 2, false)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 20,
  })
  // Rotate so board lies in X_B - Z_B plane with thickness along +Y_B
  geo.rotateX(-Math.PI / 2)
  return geo
}

function createEdgeStripGeometry(zSign: 1 | -1): THREE.BufferGeometry {
  const points: THREE.Vector3[] = []
  const halfL = BOARD_LENGTH_M / 2 - 0.14
  const halfW = BOARD_WIDTH_M / 2
  const waistHalfW = halfW * 0.88
  const segments = 20

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const x = -halfL + t * (2 * halfL)
    const u = (t - 0.5) * 2 // -1..1
    const w = waistHalfW + (halfW - waistHalfW) * u * u
    points.push(new THREE.Vector3(x, 0.004, zSign * (w + 0.003)))
  }

  const curve = new THREE.CatmullRomCurve3(points)
  return new THREE.TubeGeometry(curve, 24, 0.007, 8, false)
}

interface BindingBootProps {
  x: number
  yawDeg: number
  color: string
  isFront: boolean
}

function BindingAndBoot({ x, yawDeg, color, isFront }: BindingBootProps) {
  return (
    <group position={[x, 0.017, 0]} rotation={[0, degToRad(yawDeg), 0]}>
      {/* Binding baseplate */}
      <mesh position={[0, 0.008, 0]}>
        <boxGeometry args={[0.13, 0.016, 0.23]} />
        <meshStandardMaterial color="#1E293B" roughness={0.6} />
      </mesh>
      {/* Pressure indicator pad */}
      <mesh position={[0, 0.017, 0]}>
        <boxGeometry args={[0.115, 0.006, 0.21]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
          roughness={0.4}
        />
      </mesh>
      {/* Highback on heel side (-Z_B) */}
      <mesh position={[0, 0.11, -0.105]} rotation={[-0.14, 0, 0]}>
        <boxGeometry args={[0.12, 0.19, 0.018]} />
        <meshStandardMaterial color={isFront ? '#334155' : '#475569'} roughness={0.5} />
      </mesh>
      {/* Boot shell */}
      <mesh position={[0, 0.075, 0.015]}>
        <boxGeometry args={[0.105, 0.12, 0.25]} />
        <meshStandardMaterial color="#0F172A" roughness={0.7} />
      </mesh>
      {/* Boot toe cap highlight (+Z_B) */}
      <mesh position={[0, 0.055, 0.115]}>
        <boxGeometry args={[0.098, 0.075, 0.06]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
  )
}

export function SnowboardModel({ frame }: SnowboardModelProps) {
  const boardGeo = useMemo(() => createBoardGeometry(), [])
  const toeEdgeGeo = useMemo(() => createEdgeStripGeometry(1), [])
  const heelEdgeGeo = useMemo(() => createEdgeStripGeometry(-1), [])

  const { boardKinematics, edge, pressure, stance } = frame
  const s = getStanceSign(stance)
  const { frontX, rearX } = getBindingXPositions(stance, DEFAULT_STANCE_WIDTH_M)

  const toeEngaged = edge.edgeType === 'toe' && edge.engagementLevel > 0.02
  const heelEngaged = edge.edgeType === 'heel' && edge.engagementLevel > 0.02

  const supportLinePoints = useMemo(() => {
    const pts = boardKinematics.supportPolygonInSlope
    const loop = [...pts, pts[0]]
    return loop.map((p) => [p.x, 0.006, p.z] as [number, number, number])
  }, [boardKinematics.supportPolygonInSlope])

  return (
    <group name="snowboard-assembly">
      {/* Support zone footprint on snow plane */}
      <Line points={supportLinePoints} color="#2F80ED" lineWidth={2} transparent opacity={0.65} />

      {/* Tilted board group in Slope frame */}
      <group
        position={[
          boardKinematics.boardCenterInSlope.x,
          boardKinematics.boardCenterInSlope.y,
          boardKinematics.boardCenterInSlope.z,
        ]}
        quaternion={boardKinematics.boardSlopeQuat}
      >
        {/* Board deck */}
        <mesh geometry={boardGeo} castShadow receiveShadow>
          <meshStandardMaterial color="#14213D" roughness={0.42} metalness={0.18} />
        </mesh>

        {/* Center centerline + nose indicator */}
        <mesh position={[s * 0.34, 0.018, 0]}>
          <boxGeometry args={[0.56, 0.003, 0.036]} />
          <meshStandardMaterial color="#2F80ED" />
        </mesh>
        <mesh position={[s * 0.65, 0.019, 0]} rotation={[0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <coneGeometry args={[0.042, 0.09, 3]} />
          <meshStandardMaterial color="#F8FAFC" />
        </mesh>

        {/* Toe Edge (+Z_B) */}
        <mesh geometry={toeEdgeGeo}>
          <meshStandardMaterial
            color={toeEngaged ? '#F2994A' : '#64748B'}
            emissive={toeEngaged ? '#F2994A' : '#000000'}
            emissiveIntensity={toeEngaged ? 0.35 + edge.engagementLevel * 0.65 : 0}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>

        {/* Heel Edge (-Z_B) */}
        <mesh geometry={heelEdgeGeo}>
          <meshStandardMaterial
            color={heelEngaged ? '#F2994A' : '#64748B'}
            emissive={heelEngaged ? '#F2994A' : '#000000'}
            emissiveIntensity={heelEngaged ? 0.35 + edge.engagementLevel * 0.65 : 0}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>

        {/* Bindings & boots */}
        <BindingAndBoot
          x={frontX}
          yawDeg={s * 15}
          color={pressure.frontColor}
          isFront
        />
        <BindingAndBoot
          x={rearX}
          yawDeg={-s * 6}
          color={pressure.rearColor}
          isFront={false}
        />
      </group>
    </group>
  )
}
