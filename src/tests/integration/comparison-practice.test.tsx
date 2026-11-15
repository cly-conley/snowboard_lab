import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { Comparison } from '../../pages/Comparison'
import { PracticeLab } from '../../pages/PracticeLab'
import { useLanguageStore } from '../../store/language-store'
import { useSimulationStore } from '../../store/simulation-store'

describe('Comparison & Practice Lab integration', () => {
  beforeEach(() => {
    useSimulationStore.getState().reset()
    useSimulationStore.getState().setCameraView('three')
    useLanguageStore.getState().setLanguage('en')
  })

  it('switches between comparison cases, camera views, and display modes', () => {
    render(
      <MemoryRouter>
        <Comparison />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: 'Motion Comparison' })).toBeInTheDocument()
    expect(screen.getByText(/Stacked Heel-Edge Posture/i)).toBeInTheDocument()

    // Select Case 2: Straight Knees
    fireEvent.click(screen.getByRole('button', { name: /2\. Straight Knees/i }))
    expect(screen.getByText(/Locked Straight Legs/i)).toBeInTheDocument()

    // Switch to Toggle mode and toggle between Correct and Incorrect
    fireEvent.click(screen.getByRole('button', { name: /Switch Correct \/ Incorrect/i }))
    fireEvent.click(screen.getByRole('button', { name: /Show Correct/i }))
    expect(screen.getByText(/Athletic Knee & Ankle Flexion/i)).toBeInTheDocument()

    // Switch synchronized camera to Top
    fireEvent.click(screen.getByRole('button', { name: 'Top' }))
    expect(screen.getByTestId('camera-view-top')).toBeInTheDocument()

    // Switching language should preserve the selected Top camera view
    act(() => {
      useLanguageStore.getState().setLanguage('zh-TW')
    })
    expect(screen.getByRole('heading', { name: '動作比較分析' })).toBeInTheDocument()
    expect(screen.getByTestId('camera-view-top')).toBeInTheDocument()
  })

  it('updates Practice Lab qualitative feedback when selecting presets and resetting', () => {
    render(
      <MemoryRouter>
        <PracticeLab />
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: 'Practice Lab' })).toBeInTheDocument()
    expect(screen.getByText(/Balanced Athletic Posture/i)).toBeInTheDocument()

    // Click Excessive Backward Lean ribbon button (first matching button)
    const backwardBtns = screen.getAllByRole('button', { name: 'Excessive Backward Lean' })
    fireEvent.click(backwardBtns[0])

    expect(screen.getByText(/Backward Torso Lean/i)).toBeInTheDocument()
    expect(screen.getByText(/COM Outside Support Zone/i)).toBeInTheDocument()

    // Reset to default
    fireEvent.click(screen.getByRole('button', { name: 'Reset to Default' }))
    expect(screen.getByText(/Balanced Athletic Posture/i)).toBeInTheDocument()
  })
})
