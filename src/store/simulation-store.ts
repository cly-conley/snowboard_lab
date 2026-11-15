import { create } from 'zustand'
import {
  clamp,
  type CameraViewMode,
  type EdgeType,
  type RiderFacing,
  type SimulationInputs,
  type SingleCameraView,
  type Stance,
} from '../engine/coordinate-system'

export const DEFAULT_SIMULATION_INPUTS: SimulationInputs = {
  stance: 'regular',
  facing: 'downhill',
  edgeType: 'heel',
  edgeAngle: 18,
  frontFootPressure: 50,
  hipForeAft: 0,
  hipToeHeel: -0.15,
  autoBalance: true,
  kneeFlexion: 0.48,
  torsoLean: 5,
  heading: 0,
  pitch: 0,
}

export interface PlaybackState {
  isPlaying: boolean
  speed: 0.25 | 0.5 | 1
  time: number
  duration: number
  loop: boolean
}

export interface SimulationStoreState {
  inputs: SimulationInputs
  cameraView: CameraViewMode
  mobileSingleView: SingleCameraView
  activePresetId: string | null
  playback: PlaybackState

  setInput: <K extends keyof SimulationInputs>(key: K, value: SimulationInputs[K]) => void
  setInputs: (partial: Partial<SimulationInputs>, presetId?: string | null) => void
  setEdgeType: (edgeType: EdgeType) => void
  setFacing: (facing: RiderFacing) => void
  setStance: (stance: Stance) => void
  setCameraView: (view: CameraViewMode) => void
  reset: () => void

  setPlayback: (partial: Partial<PlaybackState>) => void
  setPlaybackTime: (time: number) => void
}

function sanitizeInputs(next: SimulationInputs): SimulationInputs {
  const edgeAngle = clamp(next.edgeAngle, 0, 45)
  const edgeType: EdgeType = edgeAngle === 0 ? 'flat' : next.edgeType === 'flat' && edgeAngle > 0 ? 'heel' : next.edgeType
  return {
    ...next,
    edgeType,
    edgeAngle: edgeType === 'flat' ? 0 : edgeAngle,
    frontFootPressure: Math.round(clamp(next.frontFootPressure, 0, 100)),
    hipForeAft: clamp(next.hipForeAft, -1, 1),
    hipToeHeel: clamp(next.hipToeHeel, -1, 1),
    kneeFlexion: clamp(next.kneeFlexion, 0, 1),
    torsoLean: clamp(next.torsoLean, -25, 35),
    heading: clamp(next.heading, -75, 75),
    pitch: clamp(next.pitch, -15, 15),
  }
}

export const useSimulationStore = create<SimulationStoreState>((set) => ({
  inputs: { ...DEFAULT_SIMULATION_INPUTS },
  cameraView: 'three',
  mobileSingleView: 'front',
  activePresetId: null,
  playback: {
    isPlaying: false,
    speed: 1,
    time: 0,
    duration: 12,
    loop: true,
  },

  setInput: (key, value) =>
    set((state) => {
      const updated = { ...state.inputs, [key]: value }
      if (key === 'edgeAngle' && typeof value === 'number') {
        if (value === 0) {
          updated.edgeType = 'flat'
        } else if (state.inputs.edgeType === 'flat') {
          updated.edgeType = state.inputs.facing === 'downhill' ? 'heel' : 'toe'
        }
      }
      return {
        inputs: sanitizeInputs(updated),
        activePresetId: null,
      }
    }),

  setInputs: (partial, presetId = null) =>
    set((state) => ({
      inputs: sanitizeInputs({ ...state.inputs, ...partial }),
      activePresetId: presetId,
    })),

  setEdgeType: (edgeType) =>
    set((state) => {
      const edgeAngle =
        edgeType === 'flat'
          ? 0
          : state.inputs.edgeAngle === 0
            ? 18
            : state.inputs.edgeAngle
      return {
        inputs: sanitizeInputs({ ...state.inputs, edgeType, edgeAngle }),
        activePresetId: null,
      }
    }),

  setFacing: (facing) =>
    set((state) => ({
      inputs: sanitizeInputs({ ...state.inputs, facing }),
      activePresetId: null,
    })),

  setStance: (stance) =>
    set((state) => ({
      inputs: sanitizeInputs({ ...state.inputs, stance }),
    })),

  setCameraView: (view) =>
    set((state) => ({
      cameraView: view,
      mobileSingleView: view === 'three' ? state.mobileSingleView : view,
    })),

  reset: () =>
    set({
      inputs: { ...DEFAULT_SIMULATION_INPUTS },
      activePresetId: 'neutral-heel',
    }),

  setPlayback: (partial) =>
    set((state) => ({
      playback: { ...state.playback, ...partial },
    })),

  setPlaybackTime: (time) =>
    set((state) => ({
      playback: {
        ...state.playback,
        time: clamp(time, 0, state.playback.duration),
      },
    })),
}))
