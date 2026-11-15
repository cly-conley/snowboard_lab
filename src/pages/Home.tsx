import { Link } from 'react-router'
import { COMPARISON_CASES } from '../data/comparison-cases'
import { HOME_MODULES_ZH } from '../i18n/ui'
import { LESSONS } from '../lessons/lesson-registry'
import { useI18n } from '../store/language-store'
import { useProgressStore } from '../store/progress-store'
import styles from './Home.module.css'

interface ModuleCardData {
  id: string
  number: number
  title: string
  summary: string
  focus: string[]
  status: 'available' | 'priority' | 'upcoming'
  to?: string
}

const LEARNING_MODULES: ModuleCardData[] = [
  {
    id: 'basic-stance',
    number: 1,
    title: 'Basic Stance',
    summary: 'Build a balanced athletic stance over the center of the board in Regular or Goofy.',
    focus: ['Knee flexion', 'Centered hips', 'Upper body alignment'],
    status: 'available',
    to: '/lessons/basic-stance',
  },
  {
    id: 'heel-edge',
    number: 2,
    title: 'Heel Edge Control',
    summary: 'Engage the uphill heel edge, coordinate ankles and knees, and control braking sideslip.',
    focus: ['Heel edge angle', 'Ankle/knee flex', 'Controlled sideslip'],
    status: 'available',
    to: '/lessons/heel-edge',
  },
  {
    id: 'toe-edge',
    number: 3,
    title: 'Toe Edge Control',
    summary: 'Press shins gently into boot tongues while aligning hips over the uphill toe edge.',
    focus: ['Toe edge angle', 'Shin pressure', 'Hip alignment'],
    status: 'available',
    to: '/lessons/toe-edge',
  },
  {
    id: 'heel-falling-leaf',
    number: 4,
    title: 'Heel-side Falling Leaf',
    summary: 'Traverse across the slope in both directions on the heel edge using steering and pressure cues.',
    focus: ['Traverse initiation', 'Direction reversal', 'Edge hold'],
    status: 'priority',
    to: '/lessons/heel-falling-leaf',
  },
  {
    id: 'toe-falling-leaf',
    number: 5,
    title: 'Toe-side Falling Leaf',
    summary: 'Link controlled toe-edge traverses while managing balance and uphill-facing visibility.',
    focus: ['Toe-edge traverse', 'Boot tongue contact', 'Look downhill'],
    status: 'available',
    to: '/lessons/toe-falling-leaf',
  },
  {
    id: 'basic-turns',
    number: 6,
    title: 'Basic Turns',
    summary: 'Connect heel-edge and toe-edge traverses across the fall line in linked turns.',
    focus: ['Edge transition', 'Flat-base release', 'Turn shape'],
    status: 'upcoming',
  },
]

const ACTIVE_LESSON_IDS = LESSONS.map((l) => l.id)

export function Home() {
  const visitedLessons = useProgressStore((s) => s.visitedLessons)
  const completedChecklist = useProgressStore((s) => s.completedChecklist)
  const { language, t } = useI18n()

  const modules = LEARNING_MODULES.map((m) => {
    if (language !== 'zh-TW') return m
    const tr = HOME_MODULES_ZH[m.id]
    return tr ? { ...m, title: tr.title, summary: tr.summary, focus: tr.focus } : m
  })

  const visitedCount = ACTIVE_LESSON_IDS.filter((id) => visitedLessons.includes(id)).length
  const totalChecked = ACTIVE_LESSON_IDS.reduce(
    (sum, id) => sum + (completedChecklist[id]?.length ?? 0),
    0
  )

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <div className={styles.heroBadges}>
            <span className="badge badge-blue">{t.home.badgeKinematic}</span>
            <span className="badge badge-orange">{t.home.badgeThreeView}</span>
          </div>
          <h1 className={styles.heroTitle}>{t.home.heroTitle}</h1>
          <p className={styles.heroSubtitle}>{t.home.heroSubtitle}</p>
          <div className={styles.heroActions}>
            <Link to="/simulator" className={styles.primaryBtn}>
              {t.home.openSimulatorBtn}
            </Link>
            <Link to="/lessons/heel-falling-leaf" className={styles.secondaryBtn}>
              {t.home.startHflBtn}
            </Link>
          </div>
          <p className={styles.disclaimer}>{t.home.disclaimer}</p>
        </div>

        <div className={styles.heroDiagram} aria-label={t.home.schematicAria}>
          <svg viewBox="0 0 380 250" className={styles.schematicSvg}>
            <rect width="380" height="250" rx="12" fill="#EAF0F6" />
            {/* Slope plane */}
            <path d="M25 205 L355 155 L355 225 L25 225 Z" fill="#D6E0EB" />
            <line x1="25" y1="205" x2="355" y2="155" stroke="#94A3B8" strokeWidth="2" />
            {/* Edge angle arc */}
            <path d="M190 180 L250 180" stroke="#64748B" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M190 180 L244 156" stroke="#F2994A" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M226 180 A36 36 0 0 0 223 165" fill="none" stroke="#E06D1B" strokeWidth="2" />
            <text x="234" y="176" fontSize="11" fontWeight="700" fill="#E06D1B">
              {t.home.schematicEdgeLabel}
            </text>

            {/* Board */}
            <rect
              x="166"
              y="174"
              width="52"
              height="9"
              rx="4"
              transform="rotate(-24 190 180)"
              fill="#14213D"
            />
            <circle cx="190" cy="180" r="4" fill="#F2994A" />

            {/* Articulated legs + torso */}
            <polyline
              points="190,174 176,136 198,104 206,62"
              fill="none"
              stroke="#2F80ED"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="208" cy="46" r="10" fill="#14213D" />
            <circle cx="176" cy="136" r="4.5" fill="#14213D" />
            <circle cx="198" cy="104" r="5" fill="#14213D" />

            {/* COM & vertical projection */}
            <line
              x1="195"
              y1="96"
              x2="195"
              y2="179"
              stroke="#2F80ED"
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />
            <circle cx="195" cy="96" r="7" fill="#F2994A" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="195" cy="179" r="4" fill="#2F80ED" />
            <text x="210" y="99" fontSize="11" fontWeight="700" fill="#14213D">
              {t.home.schematicComLabel}
            </text>
            <text x="128" y="218" fontSize="10" fontWeight="600" fill="#3E4C66">
              {t.home.schematicZoneLabel}
            </text>

            {/* Legend */}
            <circle cx="28" cy="26" r="5" fill="#2F80ED" />
            <text x="40" y="30" fontSize="11" fontWeight="600" fill="#14213D">
              {t.home.schematicBlueLegend}
            </text>
            <circle cx="28" cy="46" r="5" fill="#F2994A" />
            <text x="40" y="50" fontSize="11" fontWeight="600" fill="#14213D">
              {t.home.schematicOrangeLegend}
            </text>
          </svg>
        </div>
      </section>

      <section className={styles.progressSection} aria-labelledby="progress-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="progress-heading" className={styles.sectionTitle}>
              {t.home.progressTitle}
            </h2>
            <p className={styles.sectionDesc}>{t.home.progressDesc}</p>
          </div>
          <Link to="/practice" className={styles.inlineLink}>
            {t.home.openPracticeLink}
          </Link>
        </div>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>{t.home.statLessons}</span>
            <span className={`${styles.statValue} mono`}>
              {visitedCount} / {ACTIVE_LESSON_IDS.length}
            </span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>{t.home.statChecklist}</span>
            <span className={`${styles.statValue} mono`}>{totalChecked}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>{t.home.statCameras}</span>
            <span className={styles.statValue}>{t.home.statCamerasValue}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>{t.home.statCases}</span>
            <span className={`${styles.statValue} mono`}>{COMPARISON_CASES.length}</span>
          </div>
        </div>
      </section>

      <section className={styles.roadmapSection} aria-labelledby="roadmap-heading">
        <h2 id="roadmap-heading" className={styles.sectionTitle}>
          {t.home.roadmapTitle}
        </h2>
        <div className={styles.roadmapTrack}>
          {modules.map((mod, idx) => (
            <div key={mod.id} className={styles.roadmapStep}>
              <div className={styles.roadmapNode}>
                <span className={styles.roadmapNum}>{mod.number}</span>
                {idx < modules.length - 1 && <span className={styles.roadmapConnector} />}
              </div>
              <div className={styles.roadmapLabel}>{mod.title}</div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.modulesSection} aria-labelledby="modules-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="modules-heading" className={styles.sectionTitle}>
              {t.home.modulesTitle}
            </h2>
            <p className={styles.sectionDesc}>{t.home.modulesDesc}</p>
          </div>
          <Link to="/comparison" className={styles.inlineLink}>
            {t.home.compareMistakesLink}
          </Link>
        </div>

        <div className={styles.modulesGrid}>
          {modules.map((mod) => {
            const isVisited = visitedLessons.includes(mod.id)
            const checkedCount = completedChecklist[mod.id]?.length ?? 0

            return (
              <article key={mod.id} className={styles.moduleCard}>
                <div className={styles.moduleTop}>
                  <span className={styles.moduleIndex}>
                    {t.home.moduleLabelPrefix} {mod.number}
                  </span>
                  {mod.status === 'priority' && (
                    <span className="badge badge-orange">{t.home.badgeCoreMilestone}</span>
                  )}
                  {mod.status === 'upcoming' && (
                    <span className="badge badge-neutral">{t.home.badgeLaterRelease}</span>
                  )}
                  {mod.status === 'available' && isVisited && (
                    <span className="badge badge-good">{t.home.badgeVisited}</span>
                  )}
                </div>

                <h3 className={styles.moduleTitle}>{mod.title}</h3>
                <p className={styles.moduleSummary}>{mod.summary}</p>

                <ul className={styles.focusList}>
                  {mod.focus.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <div className={styles.moduleFooter}>
                  {mod.to ? (
                    <>
                      <Link to={mod.to} className={styles.moduleLink}>
                        {t.home.launchLesson}
                      </Link>
                      {checkedCount > 0 && (
                        <span className={styles.checkedNote}>
                          {checkedCount} {t.home.checkedCountSuffix}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className={styles.upcomingNote}>{t.home.plannedNote}</span>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
