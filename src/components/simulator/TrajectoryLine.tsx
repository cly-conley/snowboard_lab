import { Line } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { SimulationFrame } from '../../engine/motion-engine'

interface TrajectoryLineProps {
  frame: SimulationFrame
}

const UP_Y = new THREE.Vector3(0, 1, 0)

/**
 * Renders the simplified qualitative movement trajectory on the snow plane (Slope frame).
 */
export function TrajectoryLine({ frame }: TrajectoryLineProps) {
  const { trajectorySlope, velocityDirSlope } = frame

  const linePoints = useMemo(
    () => trajectorySlope.map((p) => [p.x, p.y, p.z] as [number, number, number]),
    [trajectorySlope]
  )

  const arrowQuat = useMemo(() => {
    const dir = new THREE.Vector3(velocityDirSlope.x, 0, velocityDirSlope.z)
    if (trajectorySlope.length >= 2) {
      const prev = trajectorySlope[trajectorySlope.length - 2]
      const last = trajectorySlope[trajectorySlope.length - 1]
      const tangent = new THREE.Vector3(last.x - prev.x, 0, last.z - prev.z)
      if (tangent.lengthSq() > 1e-6) {
        dir.copy(tangent)
      }
    }
    if (dir.lengthSq() > 1e-6) {
      dir.normalize()
    } else {
      dir.set(0, 0, 1)
    }
    return new THREE.Quaternion().setFromUnitVectors(UP_Y, dir)
  }, [trajectorySlope, velocityDirSlope])

  const endPt = trajectorySlope[trajectorySlope.length - 1]

  return (
    <group name="trajectory-indicator">
      <Line points={linePoints} color="#E06D1B" lineWidth={3} dashed dashSize={0.12} gapSize={0.07} />

      {endPt && (
        <mesh position={[endPt.x, 0.025, endPt.z]} quaternion={arrowQuat}>
          <coneGeometry args={[0.065, 0.18, 12]} />
          <meshStandardMaterial color="#E06D1B" />
        </mesh>
      )}
    </group>
  )
}
