import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { Lessons } from '../../pages/Lessons'
import { useSimulationStore } from '../../store/simulation-store'

describe('Lessons integration', () => {
  beforeEach(() => {
    useSimulationStore.getState().reset()
    useSimulationStore.getState().setCameraView('three')
  })

  it('renders heel-side falling leaf with timeline controls, slow motion, step navigation, and scrubber', () => {
    render(
      <MemoryRouter initialEntries={['/lessons/heel-falling-leaf']}>
        <Routes>
          <Route path="/lessons/:lessonId" element={<Lessons />} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: /Lesson 4: Heel-side Falling Leaf/i })).toBeInTheDocument()

    // Toggle play/pause
    const playBtn = screen.getByRole('button', { name: /Play animation/i })
    fireEvent.click(playBtn)
    expect(screen.getByRole('button', { name: /Pause animation/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Pause animation/i }))

    // Select slow motion 0.5x
    const speedBtn = screen.getByRole('button', { name: '0.5x' })
    fireEvent.click(speedBtn)
    expect(speedBtn).toHaveAttribute('aria-pressed', 'true')

    // Step forward and check scrubber updates
    fireEvent.click(screen.getByRole('button', { name: 'Step forward' }))
    const timeline = screen.getByTestId('motion-timeline')
    expect(within(timeline).getByText('2.2s / 14.0s')).toBeInTheDocument()

    // Scrub directly to reverse traverse (Step 5)
    const scrubber = screen.getByLabelText(/Timeline scrubber/i)
    fireEvent.change(scrubber, { target: { value: '11.5' } })
    expect(within(timeline).getByText('11.5s / 14.0s')).toBeInTheDocument()
  })
})
