import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import { Simulator } from '../../pages/Simulator'
import { useSimulationStore } from '../../store/simulation-store'

describe('Simulator integration', () => {
  beforeEach(() => {
    useSimulationStore.getState().reset()
    useSimulationStore.getState().setCameraView('three')
  })

  it('renders all three synchronized views sharing the same simulation state', () => {
    render(
      <MemoryRouter>
        <Simulator />
      </MemoryRouter>
    )

    const frontPane = screen.getByTestId('camera-view-front')
    const sidePane = screen.getByTestId('camera-view-side')
    const topPane = screen.getByTestId('camera-view-top')

    expect(frontPane).toBeInTheDocument()
    expect(sidePane).toBeInTheDocument()
    expect(topPane).toBeInTheDocument()

    // Update Edge Angle slider and verify all three overlays reflect the same angle
    const edgeSlider = screen.getByLabelText(/Edge Angle/i)
    fireEvent.change(edgeSlider, { target: { value: '33' } })

    expect(within(frontPane).getByText('Heel 33°')).toBeInTheDocument()
    expect(within(sidePane).getByText('Heel 33°')).toBeInTheDocument()
    expect(within(topPane).getByText('Heel 33°')).toBeInTheDocument()
  })

  it('updates rear foot pressure automatically and preserves parameters across camera switches', () => {
    render(
      <MemoryRouter>
        <Simulator />
      </MemoryRouter>
    )

    const pressureSlider = screen.getByLabelText(/Front Foot Pressure/i)
    fireEvent.change(pressureSlider, { target: { value: '72' } })

    expect(screen.getByText('72%')).toBeInTheDocument()
    expect(screen.getByText('28%')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Side View' }))
    expect(screen.getByTestId('camera-view-side')).toBeInTheDocument()
    expect(screen.queryByTestId('camera-view-front')).not.toBeInTheDocument()
    expect(useSimulationStore.getState().inputs.frontFootPressure).toBe(72)

    fireEvent.click(screen.getByRole('button', { name: 'Top View' }))
    expect(screen.getByTestId('camera-view-top')).toBeInTheDocument()
    expect(useSimulationStore.getState().inputs.frontFootPressure).toBe(72)
  })

  it('applies presets and resets to default values', () => {
    render(
      <MemoryRouter>
        <Simulator />
      </MemoryRouter>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Excessive Backward Lean' }))
    expect(useSimulationStore.getState().inputs.torsoLean).toBe(-20)
    expect(useSimulationStore.getState().inputs.edgeAngle).toBe(24)

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(useSimulationStore.getState().inputs.edgeAngle).toBe(18)
    expect(useSimulationStore.getState().inputs.frontFootPressure).toBe(50)
  })
})
