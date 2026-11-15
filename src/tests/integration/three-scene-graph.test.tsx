import ReactThreeTestRenderer from '@react-three/test-renderer'
import { describe, expect, it } from 'vitest'
import { SceneContent } from '../../components/simulator/SceneContent'
import { computeSimulationFrame } from '../../engine/motion-engine'
import { DEFAULT_SIMULATION_INPUTS } from '../../store/simulation-store'

describe('Three.js SceneContent graph', () => {
  it('mounts snowboard, articulated mannequin groups, snow surface, and trajectory from SimulationFrame', async () => {
    const frame = computeSimulationFrame({
      ...DEFAULT_SIMULATION_INPUTS,
      edgeType: 'heel',
      edgeAngle: 24,
      heading: 20,
    })

    const renderer = await ReactThreeTestRenderer.create(<SceneContent frame={frame} />)
    const slopeRoot = renderer.scene.findByProps({ name: 'slope-frame-root' })
    expect(slopeRoot).toBeDefined()

    const snowboard = renderer.scene.findByProps({ name: 'snowboard-assembly' })
    const mannequin = renderer.scene.findByProps({ name: 'human-mannequin-root' })
    const trajectory = renderer.scene.findByProps({ name: 'trajectory-indicator' })

    expect(snowboard).toBeDefined()
    expect(mannequin).toBeDefined()
    expect(trajectory).toBeDefined()

    // Verify hierarchical mannequin sub-groups exist
    expect(renderer.scene.findByProps({ name: 'pelvis-group' })).toBeDefined()
    expect(renderer.scene.findByProps({ name: 'torso-group' })).toBeDefined()
    expect(renderer.scene.findByProps({ name: 'head-group' })).toBeDefined()
    expect(renderer.scene.findByProps({ name: 'front-leg-group' })).toBeDefined()
    expect(renderer.scene.findByProps({ name: 'rear-leg-group' })).toBeDefined()

    await renderer.unmount()
  })
})
