import { MOTION_PRESETS, type MotionPreset } from '../../data/motion-presets'
import type { EdgeType, RiderFacing, SimulationInputs, Stance } from '../../engine/coordinate-system'
import type { SimulationFrame } from '../../engine/motion-engine'
import { localizePreset } from '../../i18n/content-zh'
import { useI18n } from '../../store/language-store'
import styles from './ControlsPanel.module.css'
import { ParamSlider } from './ParamSlider'

interface ControlsPanelProps {
  inputs: SimulationInputs
  frame: SimulationFrame
  activePresetId: string | null
  presets?: MotionPreset[]
  onSetInput: <K extends keyof SimulationInputs>(key: K, value: SimulationInputs[K]) => void
  onSetEdgeType: (edgeType: EdgeType) => void
  onSetFacing: (facing: RiderFacing) => void
  onSetStance: (stance: Stance) => void
  onApplyPreset: (preset: MotionPreset) => void
  onReset: () => void
}

export function ControlsPanel({
  inputs,
  frame,
  activePresetId,
  presets = MOTION_PRESETS,
  onSetInput,
  onSetEdgeType,
  onSetFacing,
  onSetStance,
  onApplyPreset,
  onReset,
}: ControlsPanelProps) {
  const { frontFootPressure, rearFootPressure, pressure } = frame
  const { language, t } = useI18n()

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h2 className={styles.panelTitle}>{t.controls.title}</h2>
          <p className={styles.panelNote}>{t.controls.note}</p>
        </div>
        <button type="button" className={styles.resetBtn} onClick={onReset}>
          {t.controls.reset}
        </button>
      </div>

      {/* Stance & Facing */}
      <div className={styles.toggleGrid}>
        <div className={styles.toggleGroup}>
          <span className={styles.groupLabel}>{t.controls.stanceLabel}</span>
          <div className={styles.segmented} role="group" aria-label={t.controls.stanceAria}>
            {(['regular', 'goofy'] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={inputs.stance === s ? styles.segActive : styles.segBtn}
                aria-pressed={inputs.stance === s}
                onClick={() => onSetStance(s)}
              >
                {s === 'regular' ? t.controls.regular : t.controls.goofy}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.toggleGroup}>
          <span className={styles.groupLabel}>{t.controls.facingLabel}</span>
          <div className={styles.segmented} role="group" aria-label={t.controls.facingAria}>
            {(['downhill', 'uphill'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={inputs.facing === f ? styles.segActive : styles.segBtn}
                aria-pressed={inputs.facing === f}
                onClick={() => onSetFacing(f)}
              >
                {f === 'downhill' ? t.controls.downhill : t.controls.uphill}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Edge Type */}
      <div className={styles.toggleGroup}>
        <span className={styles.groupLabel}>{t.controls.activeEdgeLabel}</span>
        <div className={styles.segmented} role="group" aria-label={t.controls.activeEdgeAria}>
          {(['flat', 'heel', 'toe'] as const).map((edge) => (
            <button
              key={edge}
              type="button"
              className={inputs.edgeType === edge ? styles.segActiveOrange : styles.segBtn}
              aria-pressed={inputs.edgeType === edge}
              onClick={() => onSetEdgeType(edge)}
            >
              {edge === 'flat'
                ? t.controls.flatBase
                : edge === 'heel'
                  ? t.controls.heelEdge
                  : t.controls.toeEdge}
            </button>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div className={styles.sliders}>
        <ParamSlider
          label={t.controls.edgeAngleLabel}
          value={inputs.edgeAngle}
          min={0}
          max={45}
          step={1}
          displayValue={`${inputs.edgeAngle}°`}
          accent="orange"
          helperText={t.controls.edgeAngleHelper}
          onChange={(v) => onSetInput('edgeAngle', v)}
        />

        <div className={styles.pressureBlock}>
          <ParamSlider
            label={t.controls.frontPressureLabel}
            value={inputs.frontFootPressure}
            min={0}
            max={100}
            step={1}
            displayValue={`${frontFootPressure}%`}
            accent="orange"
            onChange={(v) => onSetInput('frontFootPressure', v)}
          />
          <div className={styles.pressureSummary}>
            <span>
              {t.controls.rearPressureAutoPrefix}{' '}
              <strong className="mono">{rearFootPressure}%</strong>
            </span>
            <span className={styles.pressureSub}>{t.controls.alwaysTotals100}</span>
          </div>
          <div className={styles.pressureBars} aria-hidden="true">
            <div
              className={styles.pressureBar}
              style={{ width: `${frontFootPressure}%`, background: pressure.frontColor }}
            />
            <div
              className={styles.pressureBar}
              style={{ width: `${rearFootPressure}%`, background: pressure.rearColor }}
            />
          </div>
        </div>

        <ParamSlider
          label={t.controls.kneeFlexionLabel}
          value={Math.round(inputs.kneeFlexion * 100)}
          min={0}
          max={100}
          step={1}
          displayValue={`${Math.round(inputs.kneeFlexion * 100)}%`}
          helperText={t.controls.kneeFlexionHelper}
          onChange={(v) => onSetInput('kneeFlexion', v / 100)}
        />

        <ParamSlider
          label={t.controls.hipForeAftLabel}
          value={Math.round(inputs.hipForeAft * 100)}
          min={-100}
          max={100}
          step={5}
          displayValue={`${inputs.hipForeAft > 0 ? '+' : ''}${Math.round(inputs.hipForeAft * 100)}%`}
          helperText={t.controls.hipForeAftHelper}
          onChange={(v) => onSetInput('hipForeAft', v / 100)}
        />

        <ParamSlider
          label={t.controls.hipToeHeelLabel}
          value={Math.round(inputs.hipToeHeel * 100)}
          min={-100}
          max={100}
          step={5}
          displayValue={`${inputs.hipToeHeel > 0 ? '+' : ''}${Math.round(inputs.hipToeHeel * 100)}%`}
          helperText={t.controls.hipToeHeelHelper}
          onChange={(v) => onSetInput('hipToeHeel', v / 100)}
        />

        <label className={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={inputs.autoBalance}
            onChange={(e) => onSetInput('autoBalance', e.target.checked)}
          />
          <span>{t.controls.autoBalanceLabel}</span>
        </label>

        <ParamSlider
          label={t.controls.torsoLeanLabel}
          value={inputs.torsoLean}
          min={-25}
          max={35}
          step={1}
          displayValue={`${inputs.torsoLean > 0 ? '+' : ''}${inputs.torsoLean}°`}
          helperText={t.controls.torsoLeanHelper}
          onChange={(v) => onSetInput('torsoLean', v)}
        />

        <ParamSlider
          label={t.controls.torsoYawLabel}
          value={inputs.torsoYaw ?? 0}
          min={-45}
          max={45}
          step={1}
          displayValue={`${(inputs.torsoYaw ?? 0) > 0 ? '+' : ''}${inputs.torsoYaw ?? 0}°`}
          helperText={t.controls.torsoYawHelper}
          onChange={(v) => onSetInput('torsoYaw', v)}
        />

        <ParamSlider
          label={t.controls.headingLabel}
          value={inputs.heading}
          min={-75}
          max={75}
          step={1}
          displayValue={`${inputs.heading > 0 ? '+' : ''}${inputs.heading}°`}
          helperText={t.controls.headingHelper}
          onChange={(v) => onSetInput('heading', v)}
        />
      </div>

      {/* Presets */}
      <div className={styles.presetsSection}>
        <div className={styles.presetsHeader}>
          <span className={styles.groupLabel}>{t.controls.presetsLabel}</span>
          <span className="badge badge-neutral">{t.controls.presetsBadge}</span>
        </div>
        <div className={styles.presetsGrid}>
          {presets.map((rawPreset) => {
            const preset = localizePreset(rawPreset, language)
            const active = activePresetId === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                className={active ? styles.presetBtnActive : styles.presetBtn}
                onClick={() => onApplyPreset(rawPreset)}
                title={preset.description}
              >
                {preset.name}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
