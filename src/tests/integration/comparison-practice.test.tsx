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

  it('renders intermediate turning comparison cases (7–9) with expected camera views, support metrics, and zh-TW labels', () => {
    render(
      <MemoryRouter>
        <Comparison />
      </MemoryRouter>
    )

    // Case 7: Counter-Rotation in Turns (recommends Top view)
    fireEvent.click(screen.getByRole('button', { name: /7\. Counter-Rotation in Turns/i }))
    expect(screen.getAllByTestId('camera-view-top')).toHaveLength(2)
    expect(screen.getByText(/Aligned Torso Lead \(\+24°\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Counter-Rotated Upper Body \(-36°\)/i)).toBeInTheDocument()

    // Case 8: Premature Edge Engagement at the Fall Line (recommends Side view, incorrect outside support)
    fireEvent.click(
      screen.getByRole('button', { name: /8\. Premature Edge Engagement at the Fall Line/i })
    )
    expect(screen.getAllByTestId('camera-view-side')).toHaveLength(2)
    expect(screen.getByText(/Patient Flat Base to Fall Line/i)).toBeInTheDocument()
    expect(screen.getByText(/Early Downhill Toe Edge/i)).toBeInTheDocument()
    expect(screen.getByText('Outside')).toBeInTheDocument()

    // Case 9: Lagging COM / Hip Transfer During Edge Change (recommends Side view, incorrect outside support)
    fireEvent.click(
      screen.getByRole('button', { name: /9\. Lagging COM \/ Hip Transfer During Edge Change/i })
    )
    expect(screen.getAllByTestId('camera-view-side')).toHaveLength(2)
    expect(screen.getByText(/Leading Hip Shift to New Heel Edge/i)).toBeInTheDocument()
    expect(screen.getByText(/Hips Lagging on Old Toe Side/i)).toBeInTheDocument()
    expect(screen.getByText('Outside')).toBeInTheDocument()

    // Switch to Traditional Chinese and verify Cases 7-9 translations & support status
    act(() => {
      useLanguageStore.getState().setLanguage('zh-TW')
    })
    expect(screen.getByRole('button', { name: /7\. 轉彎時上半身反擰/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /8\. 滾落線前過早立刃/i })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /9\. 換刃時重心／髖部轉移滯後/i })
    ).toBeInTheDocument()
    expect(screen.getByText(/髖部同步引導至新跟刃/i)).toBeInTheDocument()
    expect(screen.getByText('超出支撐區')).toBeInTheDocument()
  })

  it('applies turning Practice Lab presets without courseHeadingDeg conflicts and updates posture feedback', () => {
    render(
      <MemoryRouter>
        <PracticeLab />
      </MemoryRouter>
    )

    // Preset 7: Fall-Line Flat Transition
    fireEvent.click(screen.getAllByRole('button', { name: 'Fall-Line Flat Transition' })[0])
    expect(screen.getByText(/Balanced Athletic Posture/i)).toBeInTheDocument()
    expect(useSimulationStore.getState().inputs.courseHeadingDeg).toBeUndefined()
    expect(useSimulationStore.getState().inputs.heading).toBe(75)

    // Preset 8: Carved Toe-Side Turn
    fireEvent.click(screen.getAllByRole('button', { name: 'Carved Toe-Side Turn' })[0])
    expect(screen.getByText(/Balanced Athletic Posture/i)).toBeInTheDocument()
    expect(useSimulationStore.getState().inputs.courseHeadingDeg).toBeUndefined()
    expect(useSimulationStore.getState().inputs.torsoYaw).toBe(22)

    // Preset 9: Premature Downhill Edge Catch
    fireEvent.click(screen.getAllByRole('button', { name: 'Premature Downhill Edge Catch' })[0])
    expect(screen.getByText(/Downhill Edge Engaged/i)).toBeInTheDocument()
    expect(screen.getByText(/COM Outside Support Zone/i)).toBeInTheDocument()
    expect(useSimulationStore.getState().inputs.courseHeadingDeg).toBeUndefined()

    // Switch to Traditional Chinese and check localized feedback & preset button
    act(() => {
      useLanguageStore.getState().setLanguage('zh-TW')
    })
    expect(screen.getByText(/卡刃風險（Downhill Edge Risk）/i)).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: '過早立下坡刃卡刃錯誤' })[0]).toBeInTheDocument()

    // Switch back to English and apply Neutral Stance to ensure clean preset switching
    act(() => {
      useLanguageStore.getState().setLanguage('en')
    })
    fireEvent.click(screen.getAllByRole('button', { name: 'Neutral Stance' })[0])
    expect(useSimulationStore.getState().inputs.heading).toBe(0)
    expect(useSimulationStore.getState().inputs.edgeType).toBe('flat')
    expect(useSimulationStore.getState().inputs.courseHeadingDeg).toBeUndefined()
  })
})
