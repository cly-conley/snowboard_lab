import { useState } from 'react'
import { NavLink } from 'react-router'
import { useI18n } from '../../store/language-store'
import { useSimulationStore } from '../../store/simulation-store'
import styles from './MainNav.module.css'

export function MainNav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const stance = useSimulationStore((s) => s.inputs.stance)
  const setStance = useSimulationStore((s) => s.setStance)
  const { language, setLanguage, t } = useI18n()

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/simulator', label: t.nav.simulator, end: false },
    { to: '/lessons', label: t.nav.lessons, end: false },
    { to: '/comparison', label: t.nav.comparison, end: false },
    { to: '/practice', label: t.nav.practice, end: false },
  ]

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <NavLink to="/" className={styles.brand} onClick={() => setMenuOpen(false)}>
          <span className={styles.brandMark} aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect width="24" height="24" rx="6" fill="#14213D" />
              <path d="M4.5 16.5L19.5 9.5" stroke="#F2994A" strokeWidth="2.2" strokeLinecap="round" />
              <rect
                x="5"
                y="11"
                width="14"
                height="3.2"
                rx="1.6"
                transform="rotate(-24 12 12.6)"
                fill="#2F80ED"
              />
            </svg>
          </span>
          <span className={styles.brandText}>
            SNOWBOARD <span className={styles.brandSub}>LAB</span>
          </span>
        </NavLink>

        <nav className={styles.desktopNav} aria-label={t.nav.mainNavAria}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.rightControls}>
          <div className={styles.stanceSwitch} role="group" aria-label={t.nav.languageAria}>
            <button
              type="button"
              className={language === 'en' ? styles.stanceBtnActive : styles.stanceBtn}
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              title={t.nav.switchToEnTitle}
            >
              EN
            </button>
            <button
              type="button"
              className={language === 'zh-TW' ? styles.stanceBtnActive : styles.stanceBtn}
              onClick={() => setLanguage('zh-TW')}
              aria-pressed={language === 'zh-TW'}
              title={t.nav.switchToZhTitle}
            >
              繁中
            </button>
          </div>

          <div className={styles.stanceSwitch} role="group" aria-label={t.nav.stanceAria}>
            <button
              type="button"
              className={stance === 'regular' ? styles.stanceBtnActive : styles.stanceBtn}
              onClick={() => setStance('regular')}
              aria-pressed={stance === 'regular'}
              title={t.nav.regularTitle}
            >
              {t.nav.regular}
            </button>
            <button
              type="button"
              className={stance === 'goofy' ? styles.stanceBtnActive : styles.stanceBtn}
              onClick={() => setStance('goofy')}
              aria-pressed={stance === 'goofy'}
              title={t.nav.goofyTitle}
            >
              {t.nav.goofy}
            </button>
          </div>

          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? t.nav.closeMenuAria : t.nav.openMenuAria}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className={styles.menuIcon} aria-hidden="true">
              {menuOpen ? '✕' : '☰'}
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav-drawer" className={styles.mobileNav} aria-label={t.nav.mobileNavAria}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                isActive ? `${styles.mobileLink} ${styles.mobileLinkActive}` : styles.mobileLink
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
