import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SIMULATION_INPUTS, useSimulationStore } from '../../store/simulation-store'

describe('simulation-store', () => {
  beforeEach(() => {
    useSimulationStore.getState().reset()
    useSimulationStore.getState().setCameraView('three')
  })

  it('initializes with default regular stance and heel edge', () => {
    const { inputs } = useSimulationStore.getState()
    expect(inputs.stance).toBe('regular')
    expect(inputs.edgeType).toBe('heel')
    expect(inputs.edgeAngle).toBe(DEFAULT_SIMULATION_INPUTS.edgeAngle)
  })

  it('preserves simulation inputs when switching camera views', () => {
    const store = useSimulationStore.getState()
    store.setInput('edgeAngle', 32)
    store.setInput('frontFootPressure', 68)
    store.setInput('heading', 25)

    store.setCameraView('front')
    expect(useSimulationStore.getState().inputs.edgeAngle).toBe(32)
    expect(useSimulationStore.getState().inputs.frontFootPressure).toBe(68)

    store.setCameraView('side')
    store.setCameraView('top')
    expect(useSimulationStore.getState().inputs.heading).toBe(25)
    expect(useSimulationStore.getState().inputs.edgeAngle).toBe(32)
  })

  it('clamps out-of-range inputs and syncs flat edge with zero angle', () => {
    const store = useSimulationStore.getState()
    store.setInput('edgeAngle', 90)
    expect(useSimulationStore.getState().inputs.edgeAngle).toBe(45)

    store.setInput('edgeAngle', 0)
    expect(useSimulationStore.getState().inputs.edgeType).toBe('flat')

    store.setEdgeType('toe')
    expect(useSimulationStore.getState().inputs.edgeType).toBe('toe')
    expect(useSimulationStore.getState().inputs.edgeAngle).toBeGreaterThan(0)
  })
})
