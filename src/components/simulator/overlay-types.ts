import type { SingleCameraView } from '../../engine/coordinate-system'

export interface Point2D {
  x: number
  y: number
  visible: boolean
}

export interface ProjectedOverlayPoints {
  width: number
  height: number
  view: SingleCameraView
  com: Point2D
  comProj: Point2D
  boardCenter: Point2D
  frontBinding: Point2D
  rearBinding: Point2D
  frontKnee: Point2D
  rearKnee: Point2D
  pelvis: Point2D
  toeEdgeMid: Point2D
  heelEdgeMid: Point2D
  nose: Point2D
  velocityEnd: Point2D
  downhillRefStart: Point2D
  downhillRefEnd: Point2D
}

export interface OverlayUpdater {
  update: (pts: ProjectedOverlayPoints) => void
}
