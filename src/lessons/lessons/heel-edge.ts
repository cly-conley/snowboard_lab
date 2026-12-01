import type { Lesson } from '../lesson-types'

export const heelEdgeLesson: Lesson = {
  id: 'heel-edge',
  number: 2,
  level: 'beginner',
  title: 'Heel Edge Control',
  subtitle: 'Engaging the uphill heel edge for controlled sideslip and braking.',
  description:
    'Discover how lifting your toes, flexing your knees, and stacking your hips slightly uphill engages the heel edge to slow down or stop.',
  focus: ['Heel edge angle', 'Ankle/knee flex', 'Controlled sideslip'],
  objectives: [
    'Engage the uphill heel edge while facing downhill.',
    'Coordinate ankle dorsiflexion and knee flexion without sitting back past the edge.',
    'Observe how steeper edge angles reduce downhill sideslip and act as a brake.',
  ],
  steps: [
    {
      id: 'heel-flat',
      title: '1. Balanced Across-Slope Start',
      start: 0,
      end: 2.5,
      instructions: [
        'Position the board across the fall line (0° heading) facing downhill.',
        'Start with a subtle 8° heel edge and relaxed knees.',
      ],
      cues: ['Board across the slope', 'Heel edge lightly engaged'],
    },
    {
      id: 'heel-sideslip',
      title: '2. Controlled Heel-Side Sideslip',
      start: 2.5,
      end: 6.0,
      instructions: [
        'Lower the edge angle to around 12–15° so the board slips smoothly straight down the fall line.',
        'Keep 50/50 pressure between front and rear feet so the board stays perpendicular to the slope.',
      ],
      cues: ['Moderate edge angle (~14°)', 'Equal 50/50 pressure'],
    },
    {
      id: 'heel-brake',
      title: '3. Increase Edge Angle to Brake',
      start: 6.0,
      end: 9.0,
      instructions: [
        'Flex your ankles (toes up) and sink slightly into your knees to raise the edge angle to ~28°.',
        'Notice in the Side View how the heel edge bites into the snow while your torso stays balanced.',
      ],
      cues: ['Steeper edge angle (~28°)', 'Hips stacked, not collapsed backward'],
    },
  ],
  keyIndicators: [
    { label: 'Active Edge', target: 'Heel Edge (uphill while facing downhill)' },
    { label: 'Edge Angle', target: '12–15° sideslip · 25–32° braking' },
    { label: 'Foot Pressure', target: '50% Front / 50% Rear' },
    { label: 'Torso Lean', target: 'Slightly upright (+4° to +8°)' },
  ],
  mistakes: [
    {
      mistake: 'Leaning shoulders far back uphill to "sit down" on the heel edge.',
      correction: 'Keep your chest upright and bend your knees instead of throwing your upper body back.',
    },
    {
      mistake: 'Dropping the toe edge while facing downhill.',
      correction: 'Keep toes lifted gently so only the uphill heel edge contacts the snow.',
    },
  ],
  checklist: [
    'Use the Side View to watch edge angle change from 8° to 28°.',
    'Check that the downhill trajectory arrow shortens/slows as edge engagement rises.',
    'Confirm COM stays inside or right over the uphill heel edge support zone.',
  ],
  animation: {
    duration: 9.0,
    loop: true,
    keyframes: [
      {
        t: 0,
        inputs: {
          facing: 'downhill',
          edgeType: 'heel',
          edgeAngle: 8,
          frontFootPressure: 50,
          hipForeAft: 0,
          hipToeHeel: -0.1,
          autoBalance: true,
          kneeFlexion: 0.42,
          torsoLean: 5,
          heading: 0,
        },
      },
      { t: 3.0, inputs: { edgeAngle: 14, hipToeHeel: -0.15, kneeFlexion: 0.48, torsoLean: 6 } },
      { t: 6.5, inputs: { edgeAngle: 28, hipToeHeel: -0.25, kneeFlexion: 0.58, torsoLean: 8 } },
      { t: 9.0, inputs: { edgeAngle: 14, hipToeHeel: -0.15, kneeFlexion: 0.48, torsoLean: 6 } },
    ],
  },
}
