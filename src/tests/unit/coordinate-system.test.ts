import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import {
  boardPointToSlope,
  boardYawRadToHeadingDeg,
  courseHeadingDegToBoardYawRad,
  deriveFacingFromYawRad,
  getBindingXPositions,
  getBoardSlopeQuaternion,
  getFacingSign,
  getSlopeToWorldQuaternion,
  getStanceSign,
  headingDegToBoardYawRad,
  slopePointToWorld,
} from '../../engine/coordinate-system'

describe('coordinate-system', () => {
  it('assigns +1 for regular stance and -1 for goofy stance', () => {
    expect(getStanceSign('regular')).toBe(1)
    expect(getStanceSign('goofy')).toBe(-1)
  })

  it('assigns +1 for downhill facing and -1 for uphill facing', () => {
    expect(getFacingSign('downhill')).toBe(1)
    expect(getFacingSign('uphill')).toBe(-1)
  })

  it('flips front/rear binding X coordinates between regular and goofy without mirroring Z', () => {
    const reg = getBindingXPositions('regular', 0.52)
    const goofy = getBindingXPositions('goofy', 0.52)

    expect(reg.frontX).toBeCloseTo(0.26, 6)
    expect(reg.rearX).toBeCloseTo(-0.26, 6)
    expect(goofy.frontX).toBeCloseTo(-0.26, 6)
    expect(goofy.rearX).toBeCloseTo(0.26, 6)
  })

  it('rotates nose toward downhill (+Z_S) for positive heading across all 4 stance x facing combos', () => {
    const combos = [
      { stance: 'regular', facing: 'downhill' },
      { stance: 'goofy', facing: 'downhill' },
      { stance: 'regular', facing: 'uphill' },
      { stance: 'goofy', facing: 'uphill' },
    ] as const

    for (const { stance, facing } of combos) {
      const yaw = headingDegToBoardYawRad(30, stance, facing)
      const q = getBoardSlopeQuaternion(yaw, 0, 0, stance)
      const s = getStanceSign(stance)
      // Nose in Board frame is (s, 0, 0)
      const noseInSlope = boardPointToSlope({ x: s, y: 0, z: 0 }, q)
      expect(noseInSlope.z).toBeCloseTo(Math.sin((30 * Math.PI) / 180), 5)

      // Rider's face (+Z_B) faces downhill (+Z_S) or uphill (-Z_S) at heading 0
      const yaw0 = headingDegToBoardYawRad(0, stance, facing)
      const q0 = getBoardSlopeQuaternion(yaw0, 0, 0, stance)
      const face0 = boardPointToSlope({ x: 0, y: 0, z: 1 }, q0)
      expect(face0.z).toBeCloseTo(facing === 'downhill' ? 1 : -1, 5)

      // Round-trip heading conversion
      expect(boardYawRadToHeadingDeg(yaw, stance, facing)).toBeCloseTo(30, 5)
    }
  })

  it('tilts toe edge (+Z_B) down for positive roll and heel edge (-Z_B) down for negative roll', () => {
    const qToe = getBoardSlopeQuaternion(0, 0, 25, 'regular')
    const toePoint = boardPointToSlope({ x: 0, y: 0, z: 0.12 }, qToe)
    expect(toePoint.y).toBeLessThan(0)

    const qHeel = getBoardSlopeQuaternion(0, 0, -25, 'regular')
    const heelPoint = boardPointToSlope({ x: 0, y: 0, z: -0.12 }, qHeel)
    expect(heelPoint.y).toBeLessThan(0)
  })

  it('aligns Slope +Z_S downhill in World frame (negative Y_W, positive Z_W)', () => {
    const q = getSlopeToWorldQuaternion(12)
    const fallLineW = new THREE.Vector3(0, 0, 1).applyQuaternion(q)
    expect(fallLineW.y).toBeLessThan(0)
    expect(fallLineW.z).toBeGreaterThan(0)

    const pW = slopePointToWorld({ x: 0, y: 0, z: 1 }, 12)
    expect(pW.y).toBeCloseTo(-Math.sin((12 * Math.PI) / 180), 5)
    expect(pW.z).toBeCloseTo(Math.cos((12 * Math.PI) / 180), 5)
  })

  it('maps continuous courseHeadingDeg smoothly across 0 -> 90 (fall line) -> 180 for both stances', () => {
    for (const stance of ['regular', 'goofy'] as const) {
      const s = getStanceSign(stance)

      // 30 deg matches facing='downhill', heading=+30
      const yaw30 = courseHeadingDegToBoardYawRad(30, stance)
      expect(yaw30).toBeCloseTo(headingDegToBoardYawRad(30, stance, 'downhill'), 6)
      expect(deriveFacingFromYawRad(yaw30)).toBe('downhill')

      // 90 deg points nose straight down the fall line (+Z_S)
      const yaw90 = courseHeadingDegToBoardYawRad(90, stance)
      const nose90 = boardPointToSlope({ x: s, y: 0, z: 0 }, getBoardSlopeQuaternion(yaw90, 0, 0, stance))
      expect(nose90.z).toBeCloseTo(1, 5)
      expect(nose90.x).toBeCloseTo(0, 5)

      // 150 deg matches facing='uphill', heading=+30 (mod 2pi)
      const yaw150 = courseHeadingDegToBoardYawRad(150, stance)
      const legacyUphill30 = headingDegToBoardYawRad(30, stance, 'uphill')
      expect(Math.cos(yaw150)).toBeCloseTo(Math.cos(legacyUphill30), 6)
      expect(Math.sin(yaw150)).toBeCloseTo(Math.sin(legacyUphill30), 6)
      expect(deriveFacingFromYawRad(yaw150)).toBe('uphill')
    }
  })
})
