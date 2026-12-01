import { useMemo } from 'react'
import { ControlsPanel } from '../components/controls/ControlsPanel'
import { ReadoutPanel } from '../components/controls/ReadoutPanel'
import { SimulatorLayout } from '../components/simulator/SimulatorLayout'
import { useIsDesktop } from '../hooks/useIsDesktop'
import { ThreeScene } from '../components/simulator/ThreeScene'
import { ViewSelector } from '../components/simulator/ViewSelector'
import { computeSimulationFrame } from '../engine/motion-engine'
import { useI18n } from '../store/language-store'
import { useSimulationStore } from '../store/simulation-store'
import styles from './Simulator.module.css'

export function Simulator() {
  const inputs = useSimulationStore((s) => s.inputs)
  const cameraView = useSimulationStore((s) => s.cameraView)
  const mobileSingleView = useSimulationStore((s) => s.mobileSingleView)
  const activePresetId = useSimulationStore((s) => s.activePresetId)

  const setInput = useSimulationStore((s) => s.setInput)
  const setInputs = useSimulationStore((s) => s.setInputs)
  const setEdgeType = useSimulationStore((s) => s.setEdgeType)
  const setFacing = useSimulationStore((s) => s.setFacing)
  const setStance = useSimulationStore((s) => s.setStance)
  const setCameraView = useSimulationStore((s) => s.setCameraView)
  const reset = useSimulationStore((s) => s.reset)
  const { t } = useI18n()

  const isDesktop = useIsDesktop()
  const frame = useMemo(() => computeSimulationFrame(inputs), [inputs])

  return (
    <SimulatorLayout
      isDesktop={isDesktop}
      header={
        <>
          <div>
            <h1 className={styles.title}>{t.simulator.title}</h1>
            <p className={styles.subtitle}>{t.simulator.subtitle}</p>
          </div>
          <ViewSelector
            cameraView={cameraView}
            mobileSingleView={mobileSingleView}
            isDesktop={isDesktop}
            onChange={setCameraView}
          />
        </>
      }
      viewport={
        <ThreeScene
          frame={frame}
          cameraView={cameraView}
          mobileSingleView={mobileSingleView}
          isDesktop={isDesktop}
          onSelectSingleView={(v) => setCameraView(v)}
        />
      }
      controls={
        <>
          <ControlsPanel
            inputs={inputs}
            frame={frame}
            activePresetId={activePresetId}
            onSetInput={setInput}
            onSetEdgeType={setEdgeType}
            onSetFacing={setFacing}
            onSetStance={setStance}
            onApplyPreset={(preset) => setInputs(preset.inputs, preset.id)}
            onReset={reset}
          />
          <ReadoutPanel frame={frame} />
        </>
      }
    />
  )
}
