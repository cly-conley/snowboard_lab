import type { Vec3 } from '../../engine/coordinate-system'

export interface MinimapPoint2D {
  x: number
  y: number
}

export interface MinimapGeometry {
  polylinePoints: string
  startPoint: MinimapPoint2D
  endPoint: MinimapPoint2D
  riderPoint: MinimapPoint2D
  arrowAngleDeg: number
  fallLineX: number
}

/**
 * Compute isotropic (aspect-preserving) SVG coordinates for a rider-centered
 * slope trajectory inside a square minimap box.
 */
export function computeMinimapGeometry(
  points: Vec3[],
  size = 132,
  padding = 18
): MinimapGeometry {
  const usable = Math.max(size - padding * 2, 10)
  if (points.length === 0) {
    const c = size / 2
    return {
      polylinePoints: '',
      startPoint: { x: c, y: c },
      endPoint: { x: c, y: c },
      riderPoint: { x: c, y: c },
      arrowAngleDeg: 0,
      fallLineX: c,
    }
  }

  let minX = 0
  let maxX = 0
  let minZ = 0
  let maxZ = 0
  for (const p of points) {
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.z < minZ) minZ = p.z
    if (p.z > maxZ) maxZ = p.z
  }

  const spanX = Math.max(maxX - minX, 0.5)
  const spanZ = Math.max(maxZ - minZ, 0.5)
  const scale = usable / Math.max(spanX, spanZ)
  const midX = (minX + maxX) * 0.5
  const midZ = (minZ + maxZ) * 0.5
  const center = size * 0.5

  const mapPt = (x: number, z: number): MinimapPoint2D => ({
    x: center + (x - midX) * scale,
    y: center + (z - midZ) * scale,
  })

  const mapped = points.map((p) => mapPt(p.x, p.z))
  const startPoint = mapped[0]
  const endPoint = mapped[mapped.length - 1]
  const riderPoint = mapPt(0, 0)

  let arrowAngleDeg = 90
  if (mapped.length >= 2) {
    const prev = mapped[mapped.length - 2]
    arrowAngleDeg = (Math.atan2(endPoint.y - prev.y, endPoint.x - prev.x) * 180) / Math.PI
  }

  return {
    polylinePoints: mapped.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
    startPoint,
    endPoint,
    riderPoint,
    arrowAngleDeg,
    fallLineX: riderPoint.x,
  }
}
