import { useEffect, useState, type ReactNode } from 'react'
import { useI18n } from '../../store/language-store'
import styles from './SimulatorLayout.module.css'

export function useIsDesktop(breakpointPx = 960): boolean {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true
    }
    return window.matchMedia(`(min-width: ${breakpointPx}px)`).matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia(`(min-width: ${breakpointPx}px)`)
    const update = () => setIsDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [breakpointPx])

  return isDesktop
}

interface SimulatorLayoutProps {
  header: ReactNode
  viewport: ReactNode
  timeline?: ReactNode
  controls: ReactNode
  isDesktop: boolean
}

export function SimulatorLayout({
  header,
  viewport,
  timeline,
  controls,
  isDesktop,
}: SimulatorLayoutProps) {
  const [controlsOpenMobile, setControlsOpenMobile] = useState(true)
  const { t } = useI18n()

  return (
    <div className={styles.layout}>
      <div className={styles.header}>{header}</div>

      <div className={styles.workspace}>
        <div className={styles.stageCol}>
          {viewport}
          {timeline && <div className={styles.timelineWrap}>{timeline}</div>}
        </div>

        <aside className={styles.controlsCol} aria-label={t.simulator.controlsAria}>
          {!isDesktop && (
            <button
              type="button"
              className={styles.mobileToggle}
              aria-expanded={controlsOpenMobile}
              onClick={() => setControlsOpenMobile((v) => !v)}
            >
              <span>{t.simulator.controlsToggleLabel}</span>
              <span>{controlsOpenMobile ? t.simulator.hideControls : t.simulator.showControls}</span>
            </button>
          )}
          {(isDesktop || controlsOpenMobile) && (
            <div className={styles.controlsInner}>{controls}</div>
          )}
        </aside>
      </div>
    </div>
  )
}
