import { useMemo } from 'react'
import { getSlopeToWorldQuaternion } from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import { HumanModel } from './HumanModel'
import { SnowSurface } from './SnowSurface'
import { SnowboardModel } from './SnowboardModel'
import { TrajectoryLine } from './TrajectoryLine'

interface SceneContentProps {
  frame: SimulationFrame
  ghostFrame?: SimulationFrame | null
}

/**
 * Shared 3D simulation scene rendered inside each synchronized CameraView.
 * Transforms Slope frame (S) into World frame (W) via slopeToWorldQuat.
 */
export function SceneContent({ frame, ghostFrame = null }: SceneContentProps) {
  const slopeQuat = useMemo(
    () => getSlopeToWorldQuaternion(frame.slopeAngleDeg),
    [frame.slopeAngleDeg]
  )

  return (
    <>
      <color attach="background" args={['#E3ECF5']} />
      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#FFFFFF', '#B8C9DC', 0.65]} />
      <directionalLight position={[3, 6, 4]} intensity={1.1} />
      <directionalLight position={[-3, 3, -2]} intensity={0.35} />

      <group name="slope-frame-root" quaternion={slopeQuat}>
        <SnowSurface />
        <SnowboardModel frame={frame} />
        <HumanModel frame={frame} />
        <TrajectoryLine frame={frame} />

        {ghostFrame && (
          <group name="ghost-posture-reference" position={[0, 0, 0]}>
            <HumanModel frame={ghostFrame} ghost />
          </group>
        )}
      </group>
    </>
  )
}
