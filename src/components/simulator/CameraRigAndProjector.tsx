import { PerspectiveCamera } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import type { SingleCameraView } from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import {
  computeOverlayProjection,
  configureCameraForFrame,
  createCameraProjectionScratch,
} from './camera-projection'
import type { OverlayUpdater } from './overlay-types'

interface CameraRigAndProjectorProps {
  view: SingleCameraView
  frame: SimulationFrame
  viewportRef: RefObject<HTMLDivElement | null>
  comRef: RefObject<OverlayUpdater | null>
  pressureRef: RefObject<OverlayUpdater | null>
  edgeRef: RefObject<OverlayUpdater | null>
}

export function CameraRigAndProjector({
  view,
  frame,
  viewportRef,
  comRef,
  pressureRef,
  edgeRef,
}: CameraRigAndProjectorProps) {
  const camRef = useRef<THREE.PerspectiveCamera>(null)
  const frameRef = useRef(frame)
  frameRef.current = frame

  // Pre-allocated scratch math objects to avoid GC pressure inside useFrame
  const scratch = useMemo(() => createCameraProjectionScratch(), [])

  useEffect(() => {
    frameRef.current = frame
  }, [frame])

  useFrame((state) => {
    const cam = camRef.current
    if (!cam) return

    const cur = frameRef.current
    const el = viewportRef.current
    const width = el ? el.clientWidth : state.size.width
    const height = el ? el.clientHeight : state.size.height

    const slopeQuat = configureCameraForFrame(cam, view, cur, width, height, scratch)
    if (width < 4 || height < 4) return

    const projected = computeOverlayProjection(cam, slopeQuat, view, cur, width, height, scratch)

    comRef.current?.update(projected)
    pressureRef.current?.update(projected)
    edgeRef.current?.update(projected)
  }, 0)

  return <PerspectiveCamera ref={camRef} makeDefault fov={38} near={0.1} far={50} />
}
