import type { CameraViewMode, SingleCameraView } from '../../engine/coordinate-system'
import { useI18n } from '../../store/language-store'
import styles from './ViewSelector.module.css'

interface ViewSelectorProps {
  cameraView: CameraViewMode
  mobileSingleView: SingleCameraView
  isDesktop: boolean
  onChange: (view: CameraViewMode) => void
}

export function ViewSelector({
  cameraView,
  mobileSingleView,
  isDesktop,
  onChange,
}: ViewSelectorProps) {
  const { t } = useI18n()

  const desktopOptions: { id: CameraViewMode; label: string }[] = [
    { id: 'three', label: t.simulator.viewsDesktop.three },
    { id: 'front', label: t.simulator.viewsDesktop.front },
    { id: 'side', label: t.simulator.viewsDesktop.side },
    { id: 'top', label: t.simulator.viewsDesktop.top },
  ]

  const mobileOptions: { id: SingleCameraView; label: string }[] = [
    { id: 'front', label: t.simulator.viewsMobile.front },
    { id: 'side', label: t.simulator.viewsMobile.side },
    { id: 'top', label: t.simulator.viewsMobile.top },
  ]

  const options = isDesktop ? desktopOptions : mobileOptions
  const activeId = isDesktop ? cameraView : mobileSingleView

  return (
    <div className={styles.bar} role="group" aria-label={t.simulator.cameraSelectorAria}>
      {options.map((opt) => {
        const active = opt.id === activeId
        return (
          <button
            key={opt.id}
            type="button"
            className={active ? styles.btnActive : styles.btn}
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
