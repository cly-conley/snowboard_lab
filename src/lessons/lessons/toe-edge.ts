import type { Lesson } from '../lesson-types'

export const toeEdgeLesson: Lesson = {
  id: 'toe-edge',
  number: 3,
  level: 'beginner',
  title: 'Toe Edge Control',
  subtitle: 'Engaging the uphill toe edge using shin pressure and aligned hips.',
  description:
    'Learn how facing uphill and pressing your shins gently into the boot tongues engages the toe edge for stable sideslipping and braking.',
  focus: ['Toe edge angle', 'Shin pressure', 'Hip alignment'],
  objectives: [
    'Engage the uphill toe edge while facing uphill.',
    'Press shins evenly against both boot tongues rather than rising onto tip-toes.',
    'Align hips over the toe edge while keeping your torso tall.',
  ],
  steps: [
    {
      id: 'toe-setup',
      title: '1. Uphill-Facing Setup',
      start: 0,
      end: 2.5,
      instructions: [
        'Position the board across the slope facing uphill so the toe edge sits on the uphill side.',
        'Flex both knees gently so your shins meet the front of your boots.',
      ],
      cues: ['Facing uphill', 'Toe edge is uphill edge'],
    },
    {
      id: 'toe-sideslip',
      title: '2. Gentle Toe-Edge Sideslip',
      start: 2.5,
      end: 6.0,
      instructions: [
        'Hold a modest ~14° toe edge with even 50/50 pressure to sideslip smoothly down the slope.',
        'Push your hips slightly toward the toe edge instead of sticking your seat out behind you.',
      ],
      cues: ['Shin-to-boot-tongue contact', 'Hips aligned over toe edge'],
    },
    {
      id: 'toe-brake',
      title: '3. Deepen Toe Edge to Stop',
      start: 6.0,
      end: 9.0,
      instructions: [
        'Increase knee and ankle flexion and guide hips slightly farther toward the snow (~27° edge angle).',
        'Keep your chest upright and avoid folding forward at the waist.',
      ],
      cues: ['Steeper toe edge (~27°)', 'Tall torso, bent knees'],
    },
  ],
  keyIndicators: [
    { label: 'Active Edge', target: 'Toe Edge (uphill while facing uphill)' },
    { label: 'Edge Angle', target: '12–15° sideslip · 25–30° braking' },
    { label: 'Knee / Ankle Flex', target: 'Moderate-deep (~50–60%)' },
    { label: 'Hip Position', target: 'Pressed gently toward toe edge' },
  ],
  mistakes: [
    {
      mistake: 'Sticking hips out toward the heel edge while bending the chest over the toes.',
      correction: 'Tuck hips slightly forward over the toe edge and drive knees toward the snow.',
    },
    {
      mistake: 'Standing high on tip-toes with straight legs.',
      correction: 'Flex ankles and rest shin weight into the boot tongues instead of calves.',
    },
  ],
  checklist: [
    'Switch to Side View and observe knees moving toward the toe edge (+Z_B).',
    'Verify COM stays aligned over the toe edge without drifting behind the heel edge.',
    'Confirm no downhill-edge warning is triggered while facing uphill on the toe edge.',
  ],
  animation: {
    duration: 9.0,
    loop: true,
    keyframes: [
      {
        t: 0,
        inputs: {
          facing: 'uphill',
          edgeType: 'toe',
          edgeAngle: 10,
          frontFootPressure: 50,
          hipForeAft: 0,
          hipToeHeel: 0.15,
          autoBalance: true,
          kneeFlexion: 0.44,
          torsoLean: 2,
          heading: 0,
        },
      },
      { t: 3.0, inputs: { edgeAngle: 15, hipToeHeel: 0.22, kneeFlexion: 0.5, torsoLean: 4 } },
      { t: 6.5, inputs: { edgeAngle: 27, hipToeHeel: 0.3, kneeFlexion: 0.58, torsoLean: 5 } },
      { t: 9.0, inputs: { edgeAngle: 15, hipToeHeel: 0.22, kneeFlexion: 0.5, torsoLean: 4 } },
    ],
  },
}
