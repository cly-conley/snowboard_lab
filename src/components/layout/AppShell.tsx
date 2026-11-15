import type { ReactNode } from 'react'
import { useI18n } from '../../store/language-store'
import { MainNav } from '../navigation/MainNav'
import styles from './AppShell.module.css'

interface AppShellProps {
  children: ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const { t } = useI18n()

  return (
    <div className={styles.shell}>
      <MainNav />
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>
            <strong>SNOWBOARD LAB</strong> — {t.footer.disclaimerMain}
          </span>
          <span className={styles.footerMeta}>{t.footer.legend}</span>
        </div>
      </footer>
    </div>
  )
}
