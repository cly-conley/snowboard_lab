import { useId } from 'react'
import styles from './ParamSlider.module.css'

interface ParamSliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  displayValue: string
  helperText?: string
  accent?: 'blue' | 'orange'
  onChange: (value: number) => void
}

export function ParamSlider({
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  helperText,
  accent = 'blue',
  onChange,
}: ParamSliderProps) {
  const id = useId()

  return (
    <div className={styles.field}>
      <div className={styles.topRow}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        <span
          className={
            accent === 'orange' ? `${styles.value} ${styles.valueOrange} mono` : `${styles.value} mono`
          }
        >
          {displayValue}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={accent === 'orange' ? `${styles.slider} ${styles.sliderOrange}` : styles.slider}
      />
      {helperText && <span className={styles.helper}>{helperText}</span>}
    </div>
  )
}
