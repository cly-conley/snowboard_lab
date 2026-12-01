import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { HOME_MODULES_ZH } from '../../i18n/ui'
import { Home } from '../../pages/Home'
import { Lessons } from '../../pages/Lessons'
import { useLanguageStore } from '../../store/language-store'
import { useProgressStore } from '../../store/progress-store'
import { useSimulationStore } from '../../store/simulation-store'

describe('Lessons integration', () => {
  beforeEach(() => {
    useSimulationStore.getState().reset()
    useSimulationStore.getState().setCameraView('three')
    useLanguageStore.getState().setLanguage('en')
    useProgressStore.getState().resetProgress()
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

  it('renders Beginner and Intermediate lesson groups in EN and zh-TW and switches to intermediate lessons', () => {
    render(
      <MemoryRouter initialEntries={['/lessons/heel-falling-leaf']}>
        <Routes>
          <Route path="/lessons/:lessonId" element={<Lessons />} />
        </Routes>
      </MemoryRouter>
    )

    const enNav = screen.getByRole('navigation', { name: 'Lesson selector' })
    const beginnerGroup = within(enNav).getByRole('group', { name: 'Beginner' })
    const intermediateGroup = within(enNav).getByRole('group', { name: 'Intermediate' })

    expect(within(beginnerGroup).getAllByRole('link')).toHaveLength(5)
    expect(within(intermediateGroup).getAllByRole('link')).toHaveLength(3)

    const activeLink = within(beginnerGroup).getByRole('link', { current: 'page' })
    expect(activeLink).toHaveAttribute('href', '/lessons/heel-falling-leaf')

    // Switch to J-turn (L6), C-turn (L7), and S-turn (L8)
    fireEvent.click(within(intermediateGroup).getByRole('link', { name: /L6/i }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Lesson 6:/i)
    expect(screen.getByTestId('motion-timeline')).toBeInTheDocument()

    fireEvent.click(within(intermediateGroup).getByRole('link', { name: /L7/i }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Lesson 7:/i)

    fireEvent.click(within(intermediateGroup).getByRole('link', { name: /L8/i }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Lesson 8:/i)

    // Switch to Traditional Chinese
    act(() => {
      useLanguageStore.getState().setLanguage('zh-TW')
    })

    const zhNav = screen.getByRole('navigation', { name: '課程選擇' })
    const zhBeginner = within(zhNav).getByRole('group', { name: '初階' })
    const zhIntermediate = within(zhNav).getByRole('group', { name: '中階' })
    expect(within(zhBeginner).getAllByRole('link')).toHaveLength(5)
    expect(within(zhIntermediate).getAllByRole('link')).toHaveLength(3)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/課程 8:/i)
  })

  it('renders Home with 8 active learning modules and no upcoming placeholder card', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    )

    expect(screen.getByText('0 / 8')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Launch Lesson/i })).toHaveLength(8)
    expect(screen.queryByText(/Later Release/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Planned after falling leaf mastery/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/Basic Turns/i)).not.toBeInTheDocument()

    act(() => {
      useLanguageStore.getState().setLanguage('zh-TW')
    })

    expect(screen.getAllByRole('link', { name: /進入課程/i })).toHaveLength(8)
    expect(screen.queryByText(/後續版本/i)).not.toBeInTheDocument()
    expect(screen.getAllByText(HOME_MODULES_ZH['j-turn'].title).length).toBeGreaterThan(0)
    expect(screen.getAllByText(HOME_MODULES_ZH['c-turn'].title).length).toBeGreaterThan(0)
    expect(screen.getAllByText(HOME_MODULES_ZH['s-turn'].title).length).toBeGreaterThan(0)
  })
})
