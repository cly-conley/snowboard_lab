import { useMemo } from 'react'
import * as THREE from 'three'
import { degToRad, getStanceSign, type Vec3 } from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'

interface HumanModelProps {
  frame: SimulationFrame
  ghost?: boolean
}

const UP_Y = new THREE.Vector3(0, 1, 0)

function computeSegmentTransform(start: Vec3, end: Vec3) {
  const a = new THREE.Vector3(start.x, start.y, start.z)
  const b = new THREE.Vector3(end.x, end.y, end.z)
  const diff = b.clone().sub(a)
  const length = Math.max(diff.length(), 0.01)
  const mid = a.clone().add(b).multiplyScalar(0.5)
  const dir = diff.clone().divideScalar(length)
  const quat = new THREE.Quaternion().setFromUnitVectors(UP_Y, dir)
  return {
    position: [mid.x, mid.y, mid.z] as [number, number, number],
    quaternion: quat,
    length,
  }
}

interface LimbSegmentProps {
  start: Vec3
  end: Vec3
  radius: number
  color: string
}

function LimbSegment({
  start,
  end,
  radius,
  color,
  ghost = false,
}: LimbSegmentProps & { ghost?: boolean }) {
  const { position, quaternion, length } = useMemo(
    () => computeSegmentTransform(start, end),
    [start, end]
  )
  return (
    <group position={position} quaternion={quaternion}>
      <mesh castShadow={!ghost}>
        <capsuleGeometry args={[radius, Math.max(length - radius * 1.4, 0.02), 6, 12]} />
        <meshStandardMaterial
          color={ghost ? '#60A5FA' : color}
          transparent={ghost}
          opacity={ghost ? 0.32 : 1}
          roughness={0.55}
          metalness={0.08}
        />
      </mesh>
    </group>
  )
}

interface JointSphereProps {
  position: Vec3
  radius: number
  color?: string
  ghost?: boolean
}

function JointSphere({ position, radius, color = '#14213D', ghost = false }: JointSphereProps) {
  return (
    <mesh position={[position.x, position.y, position.z]}>
      <sphereGeometry args={[radius, 12, 12]} />
      <meshStandardMaterial
        color={ghost ? '#60A5FA' : color}
        transparent={ghost}
        opacity={ghost ? 0.32 : 1}
        roughness={0.4}
      />
    </mesh>
  )
}

/**
 * Stylized articulated snowboarder mannequin rendered in Board frame (B)
 * using hierarchical pivot groups nested under the board transform.
 */
export function HumanModel({ frame, ghost = false }: HumanModelProps) {
  const { boardKinematics, posture, stance } = frame
  const j = posture.jointsB
  const s = getStanceSign(stance)
  const torsoYawRad = s * degToRad(posture.angles.torsoYawDeg)

  const torsoTransform = useMemo(() => {
    const base = computeSegmentTransform(j.pelvis, j.shoulderCenter)
    const yawQuat = new THREE.Quaternion().setFromAxisAngle(UP_Y, torsoYawRad)
    return {
      ...base,
      quaternion: base.quaternion.clone().multiply(yawQuat),
    }
  }, [j.pelvis, j.shoulderCenter, torsoYawRad])

  return (
    <group
      name="human-mannequin-root"
      position={[
        boardKinematics.boardCenterInSlope.x,
        boardKinematics.boardCenterInSlope.y,
        boardKinematics.boardCenterInSlope.z,
      ]}
      quaternion={boardKinematics.boardSlopeQuat}
    >
      {/* Pelvis / hip assembly */}
      <group name="pelvis-group" position={[j.pelvis.x, j.pelvis.y, j.pelvis.z]}>
        <mesh>
          <boxGeometry args={[0.25, 0.11, 0.15]} />
          <meshStandardMaterial
            color={ghost ? '#60A5FA' : '#1E293B'}
            transparent={ghost}
            opacity={ghost ? 0.32 : 1}
            roughness={0.6}
          />
        </mesh>
      </group>

      {/* Torso group */}
      <group
        name="torso-group"
        position={torsoTransform.position}
        quaternion={torsoTransform.quaternion}
      >
        <mesh castShadow={!ghost}>
          <boxGeometry args={[0.31, torsoTransform.length * 0.88, 0.17]} />
          <meshStandardMaterial
            color={ghost ? '#60A5FA' : '#25406B'}
            transparent={ghost}
            opacity={ghost ? 0.32 : 1}
            roughness={0.55}
          />
        </mesh>
        {/* Chest stripe facing +Z_B (toe side) to make rider facing clear */}
        {!ghost && (
          <mesh position={[0, 0.04, 0.088]}>
            <boxGeometry args={[0.18, 0.18, 0.01]} />
            <meshStandardMaterial color="#2F80ED" />
          </mesh>
        )}
      </group>

      {/* Head + goggles facing +Z_B rotated with torsoYaw */}
      <group
        name="head-group"
        position={[j.head.x, j.head.y, j.head.z]}
        rotation={[0, torsoYawRad, 0]}
      >
        <mesh castShadow={!ghost}>
          <sphereGeometry args={[0.095, 16, 16]} />
          <meshStandardMaterial
            color={ghost ? '#60A5FA' : '#14213D'}
            transparent={ghost}
            opacity={ghost ? 0.32 : 1}
            roughness={0.4}
          />
        </mesh>
        {/* Goggles facing +Z_B */}
        {!ghost && (
          <mesh position={[0, 0.01, 0.085]}>
            <boxGeometry args={[0.11, 0.036, 0.025]} />
            <meshStandardMaterial color="#F2994A" roughness={0.25} metalness={0.2} />
          </mesh>
        )}
      </group>

      {/* Front leg hierarchy: hip -> thigh -> knee -> shank -> ankle */}
      <group name="front-leg-group">
        <JointSphere position={j.frontHip} radius={0.052} color="#1E293B" ghost={ghost} />
        <LimbSegment start={j.frontHip} end={j.frontKnee} radius={0.052} color="#2F80ED" ghost={ghost} />
        <JointSphere position={j.frontKnee} radius={0.048} color="#14213D" ghost={ghost} />
        <LimbSegment start={j.frontKnee} end={j.frontAnkle} radius={0.042} color="#3B82F6" ghost={ghost} />
        <JointSphere position={j.frontAnkle} radius={0.036} color="#14213D" ghost={ghost} />
      </group>

      {/* Rear leg hierarchy */}
      <group name="rear-leg-group">
        <JointSphere position={j.rearHip} radius={0.052} color="#1E293B" ghost={ghost} />
        <LimbSegment start={j.rearHip} end={j.rearKnee} radius={0.052} color="#2F80ED" ghost={ghost} />
        <JointSphere position={j.rearKnee} radius={0.048} color="#14213D" ghost={ghost} />
        <LimbSegment start={j.rearKnee} end={j.rearAnkle} radius={0.042} color="#3B82F6" ghost={ghost} />
        <JointSphere position={j.rearAnkle} radius={0.036} color="#14213D" ghost={ghost} />
      </group>

      {/* Front arm hierarchy */}
      <group name="front-arm-group">
        <JointSphere position={j.frontShoulder} radius={0.045} color="#1E293B" ghost={ghost} />
        <LimbSegment start={j.frontShoulder} end={j.frontElbow} radius={0.034} color="#4A90E2" ghost={ghost} />
        <JointSphere position={j.frontElbow} radius={0.032} color="#14213D" ghost={ghost} />
        <LimbSegment start={j.frontElbow} end={j.frontWrist} radius={0.028} color="#60A5FA" ghost={ghost} />
        <JointSphere position={j.frontWrist} radius={0.03} color="#1E293B" ghost={ghost} />
      </group>

      {/* Rear arm hierarchy */}
      <group name="rear-arm-group">
        <JointSphere position={j.rearShoulder} radius={0.045} color="#1E293B" ghost={ghost} />
        <LimbSegment start={j.rearShoulder} end={j.rearElbow} radius={0.034} color="#4A90E2" ghost={ghost} />
        <JointSphere position={j.rearElbow} radius={0.032} color="#14213D" ghost={ghost} />
        <LimbSegment start={j.rearElbow} end={j.rearWrist} radius={0.028} color="#60A5FA" ghost={ghost} />
        <JointSphere position={j.rearWrist} radius={0.03} color="#1E293B" ghost={ghost} />
      </group>

      {/* 3D COM sphere inside body (also reinforced by SVG overlay) */}
      {!ghost && (
        <mesh position={[posture.comB.x, posture.comB.y, posture.comB.z]}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial color="#F2994A" emissive="#F2994A" emissiveIntensity={0.4} />
        </mesh>
      )}
    </group>
  )
}
