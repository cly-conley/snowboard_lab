import * as THREE from 'three'
import {
  getBoardYawSlopeQuaternion,
  getSlopeToWorldQuaternion,
  getStanceSign,
  type SingleCameraView,
  type Vec3,
} from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import type { Point2D, ProjectedOverlayPoints } from './overlay-types'

export interface CameraProjectionScratch {
  offsetS: THREE.Vector3
  camPosS: THREE.Vector3
  targetS: THREE.Vector3
  upS: THREE.Vector3
  camPosW: THREE.Vector3
  targetW: THREE.Vector3
  upW: THREE.Vector3
  pt: THREE.Vector3
  velEndS: Vec3
  downStartS: Vec3
  downEndS: Vec3
}

export function createCameraProjectionScratch(): CameraProjectionScratch {
  return {
    offsetS: new THREE.Vector3(),
    camPosS: new THREE.Vector3(),
    targetS: new THREE.Vector3(),
    upS: new THREE.Vector3(),
    camPosW: new THREE.Vector3(),
    targetW: new THREE.Vector3(),
    upW: new THREE.Vector3(),
    pt: new THREE.Vector3(),
    velEndS: { x: 0, y: 0.02, z: 0 },
    downStartS: { x: 0, y: 0.01, z: -0.6 },
    downEndS: { x: 0, y: 0.01, z: 0.6 },
  }
}

export function configureCameraForFrame(
  cam: THREE.PerspectiveCamera,
  view: SingleCameraView,
  frame: SimulationFrame,
  width: number,
  height: number,
  scratch: CameraProjectionScratch
): THREE.Quaternion {
  const slopeQuat = getSlopeToWorldQuaternion(frame.slopeAngleDeg)
  const yawQuat = getBoardYawSlopeQuaternion(frame.boardKinematics.yawRad)
  const s = getStanceSign(frame.stance)

  if (view === 'front') {
    scratch.offsetS.set(0, 0, 3.35).applyQuaternion(yawQuat)
    scratch.camPosS.set(0, 0.98, 0).add(scratch.offsetS)
    scratch.targetS.set(0, 0.78, 0)
    scratch.upW.set(0, 1, 0)
  } else if (view === 'side') {
    scratch.offsetS.set(s * 3.35, 0, 0).applyQuaternion(yawQuat)
    scratch.camPosS.set(0, 0.96, 0).add(scratch.offsetS)
    scratch.targetS.set(0, 0.76, 0)
    scratch.upW.set(0, 1, 0)
  } else {
    scratch.camPosS.set(0, 4.15, 0.15)
    scratch.targetS.set(0, 0, 0.15)
    scratch.upS.set(0, 0, -1)
    scratch.upW.copy(scratch.upS).applyQuaternion(slopeQuat).normalize()
  }

  scratch.camPosW.copy(scratch.camPosS).applyQuaternion(slopeQuat)
  scratch.targetW.copy(scratch.targetS).applyQuaternion(slopeQuat)

  cam.position.copy(scratch.camPosW)
  cam.up.copy(scratch.upW)
  cam.lookAt(scratch.targetW)

  if (width > 4 && height > 4) {
    const aspect = width / height
    if (Math.abs(cam.aspect - aspect) > 1e-4) {
      cam.aspect = aspect
      cam.updateProjectionMatrix()
    }
  }
  cam.updateMatrixWorld()

  return slopeQuat
}

export function projectSlopePoint(
  cam: THREE.PerspectiveCamera,
  slopeQuat: THREE.Quaternion,
  v: Vec3,
  width: number,
  height: number,
  tmpVec: THREE.Vector3
): Point2D {
  tmpVec.set(v.x, v.y, v.z).applyQuaternion(slopeQuat).project(cam)
  return {
    x: (tmpVec.x * 0.5 + 0.5) * width,
    y: (-tmpVec.y * 0.5 + 0.5) * height,
    visible: tmpVec.z >= -1 && tmpVec.z <= 1,
  }
}

export function computeOverlayProjection(
  cam: THREE.PerspectiveCamera,
  slopeQuat: THREE.Quaternion,
  view: SingleCameraView,
  frame: SimulationFrame,
  width: number,
  height: number,
  scratch: CameraProjectionScratch
): ProjectedOverlayPoints {
  const proj = (v: Vec3): Point2D =>
    projectSlopePoint(cam, slopeQuat, v, width, height, scratch.pt)

  const bk = frame.boardKinematics
  const jS = frame.posture.jointsS
  scratch.velEndS.x = bk.boardCenterInSlope.x + frame.velocityDirSlope.x * 0.9
  scratch.velEndS.z = bk.boardCenterInSlope.z + frame.velocityDirSlope.z * 0.9

  return {
    width,
    height,
    view,
    com: proj(frame.posture.comS),
    comProj: proj(frame.posture.comProjectionS),
    boardCenter: proj(bk.boardCenterInSlope),
    frontBinding: proj(bk.frontBindingInSlope),
    rearBinding: proj(bk.rearBindingInSlope),
    frontKnee: proj(jS.frontKnee),
    rearKnee: proj(jS.rearKnee),
    pelvis: proj(jS.pelvis),
    toeEdgeMid: proj(bk.toeEdgeMidInSlope),
    heelEdgeMid: proj(bk.heelEdgeMidInSlope),
    nose: proj(bk.noseInSlope),
    velocityEnd: proj(scratch.velEndS),
    downhillRefStart: proj(scratch.downStartS),
    downhillRefEnd: proj(scratch.downEndS),
  }
}
