import { useMemo } from 'react'
import * as THREE from 'three'

/**
 * Tilted snow surface rendered inside the Slope frame (S), where y_S = 0 is the snow plane
 * and +Z_S is the downhill fall line.
 */
export function SnowSurface() {
  const arrowGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0.35)
    shape.lineTo(-0.14, 0.05)
    shape.lineTo(-0.05, 0.05)
    shape.lineTo(-0.05, -0.35)
    shape.lineTo(0.05, -0.35)
    shape.lineTo(0.05, 0.05)
    shape.lineTo(0.14, 0.05)
    shape.closePath()
    return new THREE.ShapeGeometry(shape)
  }, [])

  return (
    <group name="snow-surface">
      {/* Main snow plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.004, 0]} receiveShadow>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#EAF1F8" roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Technical coordinate grid on snow */}
      <gridHelper args={[10, 20, '#B8C9DC', '#D6E2EE']} position={[0, 0.001, 0]} />

      {/* Fall-line downhill reference strip (+Z_S) */}
      <mesh
        geometry={arrowGeo}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0.003, 1.85]}
      >
        <meshBasicMaterial color="#94A3B8" transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>

      {/* Uphill horizon subtle strip (-Z_S) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -2.5]}>
        <planeGeometry args={[6, 0.03]} />
        <meshBasicMaterial color="#CBD5E1" />
      </mesh>
    </group>
  )
}
