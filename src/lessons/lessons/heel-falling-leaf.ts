import type { Lesson } from '../lesson-types'

export const heelFallingLeafLesson: Lesson = {
  id: 'heel-falling-leaf',
  number: 4,
  level: 'beginner',
  title: 'Heel-side Falling Leaf',
  priority: true,
  subtitle: 'Core beginner maneuver: traversing both ways across the slope on your heel edge.',
  description:
    'The heel-side falling leaf teaches you to descend any beginner slope safely by linking diagonal traverses in both directions while staying on your uphill heel edge.',
  focus: ['Traverse initiation', 'Direction reversal', 'Edge hold'],
  objectives: [
    'Hold a stable across-the-slope heel-edge starting stance.',
    'Initiate a controlled traverse by coordinating gentle pressure shifts with board heading.',
    'Maintain heel-edge engagement throughout the diagonal traverse.',
    'Return smoothly to neutral, then reverse steering to traverse in the opposite direction.',
  ],
  steps: [
    {
      id: 'hfl-start',
      title: 'Step 1: Starting Position',
      start: 0,
      end: 2.2,
      instructions: [
        'Position the board across the slope (0° heading) facing downhill on your heel edge (~22°).',
        'Keep 50/50 foot pressure, bent knees, and COM centered inside the support zone.',
      ],
      cues: ['50% / 50% pressure', 'Heel edge ~22°', 'Stable athletic stance'],
    },
    {
      id: 'hfl-initiate',
      title: 'Step 2: Initiate Traverse',
      start: 2.2,
      end: 4.5,
      instructions: [
        'Shift hips gently toward the front foot (~64% front pressure) and steer the nose slightly downhill (+26° heading).',
        'Ease the heel edge slightly (~17°) so the board begins gliding diagonally across the slope.',
      ],
      cues: ['Shift ~64% front pressure', 'Angle nose downhill (+26°)', 'Look in direction of travel'],
    },
    {
      id: 'hfl-traverse-1',
      title: 'Step 3: Traverse Across the Slope',
      start: 4.5,
      end: 6.8,
      instructions: [
        'Maintain steady heel-edge engagement (~19°) as you travel smoothly across the fall line.',
        'Avoid dropping your downhill (toe) edge; keep ankles flexed and chest calm.',
      ],
      cues: ['Consistent heel edge', 'Smooth diagonal trajectory in Top View'],
    },
    {
      id: 'hfl-neutral',
      title: 'Step 4: Return to Neutral',
      start: 6.8,
      end: 9.0,
      instructions: [
        'Re-center your hips to 50/50 pressure and bring the board back across the fall line (0° heading).',
        'Raise the heel edge to ~25° briefly to control speed before reversing direction.',
      ],
      cues: ['Reduce heading to 0°', 'Rebalance 50% / 50%', 'Edge up slightly to pause'],
    },
    {
      id: 'hfl-reverse',
      title: 'Step 5: Traverse in Opposite Direction',
      start: 9.0,
      end: 13.5,
      instructions: [
        'Shift weight gently toward the rear foot (~36% front / ~64% rear) and point the tail slightly downhill (-26° heading).',
        'Glide cleanly back across the slope on the same uphill heel edge, then return to neutral to repeat the falling leaf pattern.',
      ],
      cues: ['64% rear pressure', 'Steer tail downhill (-26°)', 'Maintain heel edge throughout'],
    },
  ],
  keyIndicators: [
    { label: 'Active Edge', target: 'Heel Edge maintained across all 5 steps' },
    { label: 'Edge Angle Range', target: '17° (glide) ↔ 25° (control/pause)' },
    { label: 'Pressure Shift', target: '64/36 Nose-way ↔ 50/50 ↔ 36/64 Tail-way' },
    { label: 'Board Heading', target: '+28° ↔ 0° ↔ -28°' },
  ],
  mistakes: [
    {
      mistake: 'Flattening the board completely to 0° when changing direction.',
      correction: 'Keep the uphill heel edge lightly engaged (~17°) the whole time—never let the toe edge catch.',
    },
    {
      mistake: 'Pointing the board too steeply down the fall line (>45°) without control.',
      correction: 'Use small heading angles (±25° to ±30°) so you glide across the hill rather than straight down.',
    },
  ],
  checklist: [
    'Watch the Top View trajectory swing from left-diagonal → center → right-diagonal.',
    'Watch Front View pressure badges shift smoothly between Front (64%) and Rear (64%).',
    'Confirm in Side View that the heel edge stays engaged in every step.',
    'Practice stepping forward and backward through all 5 steps at 0.5x slow motion.',
  ],
  animation: {
    duration: 14.0,
    loop: true,
    keyframes: [
      // Step 1: Neutral start across slope
      {
        t: 0,
        inputs: {
          facing: 'downhill',
          edgeType: 'heel',
          edgeAngle: 22,
          frontFootPressure: 50,
          hipForeAft: 0,
          hipToeHeel: -0.18,
          autoBalance: true,
          kneeFlexion: 0.48,
          torsoLean: 6,
          heading: 0,
        },
      },
      { t: 2.0, inputs: { edgeAngle: 22, frontFootPressure: 50, hipForeAft: 0, heading: 0 } },
      // Step 2: Initiate nose-led traverse
      {
        t: 4.0,
        inputs: {
          edgeAngle: 17,
          frontFootPressure: 64,
          hipForeAft: 0.22,
          hipToeHeel: -0.15,
          heading: 26,
        },
      },
      // Step 3: Steady traverse across slope
      {
        t: 6.2,
        inputs: {
          edgeAngle: 19,
          frontFootPressure: 62,
          hipForeAft: 0.18,
          heading: 28,
        },
      },
      // Step 4: Return to neutral
      {
        t: 8.4,
        inputs: {
          edgeAngle: 25,
          frontFootPressure: 50,
          hipForeAft: 0,
          hipToeHeel: -0.2,
          heading: 0,
        },
      },
      // Step 5: Opposite traverse (tail-led)
      {
        t: 10.6,
        inputs: {
          edgeAngle: 17,
          frontFootPressure: 36,
          hipForeAft: -0.22,
          hipToeHeel: -0.15,
          heading: -26,
        },
      },
      {
        t: 12.4,
        inputs: {
          edgeAngle: 19,
          frontFootPressure: 38,
          hipForeAft: -0.18,
          heading: -28,
        },
      },
      // Loop smoothly back to neutral
      {
        t: 14.0,
        inputs: {
          edgeAngle: 22,
          frontFootPressure: 50,
          hipForeAft: 0,
          hipToeHeel: -0.18,
          heading: 0,
        },
      },
    ],
  },
}
