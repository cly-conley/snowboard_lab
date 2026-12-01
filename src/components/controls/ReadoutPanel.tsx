import type { SimulationFrame } from '../../engine/motion-engine'
import { getLocalizedFrameWarnings } from '../../i18n/content-zh'
import { useI18n } from '../../store/language-store'
import styles from './ReadoutPanel.module.css'

interface ReadoutPanelProps {
  frame: SimulationFrame
}

export function ReadoutPanel({ frame }: ReadoutPanelProps) {
  const { joints, board, boardKinematics, posture, edge, movementDirection } = frame
  const { language, t } = useI18n()
  const localizedWarnings = getLocalizedFrameWarnings(frame, language)

  return (
    <div className={styles.panel} data-testid="readout-panel">
      <div className={styles.header}>
        <h3 className={styles.title}>{t.readout.title}</h3>
        <span className="badge badge-blue">{t.readout.slopeRefBadge}</span>
      </div>

      <div className={styles.grid}>
        <div className={styles.metric}>
          <span className={styles.metricLabel}>{t.readout.edgeAngleLabel}</span>
          <span className={`${styles.metricVal} mono`}>
            {edge.edgeType === 'flat'
              ? t.readout.flatValue
              : `${t.readout.edgeNames[edge.edgeType]} ${frame.edgeAngle.toFixed(1)}°`}
          </span>
        </div>

        <div className={styles.metric}>
          <span className={styles.metricLabel}>{t.readout.worldRollPitchLabel}</span>
          <span className={`${styles.metricVal} mono`}>
            {boardKinematics.worldRollDeg.toFixed(1)}° / {boardKinematics.worldPitchDeg.toFixed(1)}°
          </span>
        </div>

        <div className={styles.metric}>
          <span className={styles.metricLabel}>{t.readout.kneeFlexLabel}</span>
          <span className={`${styles.metricVal} mono`}>
            {joints.frontKneeFlexion}° / {joints.rearKneeFlexion}°
          </span>
        </div>

        <div className={styles.metric}>
          <span className={styles.metricLabel}>{t.readout.ankleFlexLabel}</span>
          <span className={`${styles.metricVal} mono`}>
            {joints.frontAnkleFlexion}° / {joints.rearAnkleFlexion}°
          </span>
        </div>

        <div className={styles.metric}>
          <span className={styles.metricLabel}>{t.readout.comOffsetLabel}</span>
          <span
            className={
              posture.isComOverSupport
                ? `${styles.metricVal} mono`
                : `${styles.metricValWarn} mono`
            }
          >
            {Math.round(posture.comDistanceToBoardCenterM * 100)} {t.readout.cmUnit} (
            {posture.isComOverSupport ? t.readout.inZone : t.readout.outsideZone})
          </span>
        </div>

        <div className={styles.metric}>
          <span className={styles.metricLabel}>{t.readout.yawDirLabel}</span>
          <span className={`${styles.metricVal} mono`}>
            {Math.round(board.yaw)}° / {movementDirection > 0 ? '+' : ''}
            {movementDirection}°
          </span>
        </div>
      </div>

      {edge.isFallLineTransition && (
        <p className={styles.transitionNotice} role="status">
          {t.readout.fallLineTransitionNotice}
        </p>
      )}

      {localizedWarnings.length > 0 && (
        <ul className={styles.warnings} aria-label={t.readout.noticesAria}>
          {localizedWarnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}

      <details className={styles.details}>
        <summary>{t.readout.aboutSummary}</summary>
        <p>{t.readout.aboutBody}</p>
      </details>
    </div>
  )
}
