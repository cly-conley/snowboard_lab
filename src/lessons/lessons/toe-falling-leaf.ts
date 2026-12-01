import type { Lesson } from '../lesson-types'

export const toeFallingLeafLesson: Lesson = {
  id: 'toe-falling-leaf',
  number: 5,
  level: 'beginner',
  title: 'Toe-side Falling Leaf',
  subtitle: 'Linking controlled toe-edge traverses while managing uphill-facing visibility.',
  description:
    'Mirror the falling leaf pattern on your toe edge. Facing uphill requires steady shin-to-boot-tongue contact and scanning over your lead shoulder toward the downhill direction.',
  focus: ['Toe-edge traverse', 'Boot tongue contact', 'Look downhill'],
  objectives: [
    'Hold a balanced uphill-facing toe-edge starting posture.',
    'Initiate and link traverses in both directions while keeping shins pressed into boot tongues.',
    'Maintain balance over the toe edge and account for restricted downhill visibility.',
  ],
  steps: [
    {
      id: 'tfl-start',
      title: 'Step 1: Uphill-Facing Starting Position',
      start: 0,
      end: 2.2,
      instructions: [
        'Start facing uphill across the slope (0° heading) with the toe edge engaged (~22°).',
        'Rest both shins evenly against your boot tongues with hips aligned over the toe edge.',
      ],
      cues: ['Facing uphill', 'Toe edge ~22°', 'Shin-to-tongue contact'],
    },
    {
      id: 'tfl-initiate',
      title: 'Step 2: Initiate Nose-Way Traverse',
      start: 2.2,
      end: 4.5,
      instructions: [
        'Shift hips gently toward the front foot (~64% front pressure) and angle the nose slightly downhill (+24° heading).',
        'Glance over your front shoulder to check the slope in your direction of travel.',
      ],
      cues: ['64% front pressure', 'Look over lead shoulder', 'Steady toe edge (~18°)'],
    },
    {
      id: 'tfl-traverse-1',
      title: 'Step 3: Traverse Across Slope',
      start: 4.5,
      end: 6.8,
      instructions: [
        'Maintain bent knees and steady shin pressure as the board tracks diagonally across the hill.',
        'Resist sticking your hips back toward the heel edge.',
      ],
      cues: ['Hips stay forward over toes', 'Torso tall, no waist folding'],
    },
    {
      id: 'tfl-neutral',
      title: 'Step 4: Return to Neutral',
      start: 6.8,
      end: 9.0,
      instructions: [
        'Re-center weight to 50/50 and rotate the board back across the slope (0° heading).',
        'Flex knees slightly deeper (~25° edge) to pause smoothly.',
      ],
      cues: ['Return heading to 0°', '50/50 pressure', 'Pause smoothly'],
    },
    {
      id: 'tfl-reverse',
      title: 'Step 5: Opposite Traverse (Tail-Way)',
      start: 9.0,
      end: 13.5,
      instructions: [
        'Shift gently toward the rear foot (~36% front / ~64% rear) and scan over your rear shoulder before guiding the tail downhill (-24° heading).',
        'Maintain toe-edge hold all the way across, then return to neutral.',
      ],
      cues: ['Look over rear shoulder!', '64% rear pressure', 'Toe edge stays engaged'],
    },
  ],
  keyIndicators: [
    { label: 'Active Edge', target: 'Toe Edge (facing uphill)' },
    { label: 'Visibility Cue', target: 'Always look over lead/rear shoulder toward downhill' },
    { label: 'Edge Angle Range', target: '18° (glide) ↔ 25° (control/pause)' },
    { label: 'Knee / Ankle Flex', target: 'Shin pressure maintained (~50–58%)' },
  ],
  mistakes: [
    {
      mistake: 'Forgetting to look over your shoulder before traversing in reverse.',
      correction: 'Always scan downhill over your travel-side shoulder before steering.',
    },
    {
      mistake: 'Breaking at the waist instead of flexing knees and ankles.',
      correction: 'Press shins into boot tongues and push hips gently toward the slope.',
    },
  ],
  checklist: [
    'Confirm rider faces uphill with toe edge highlighted orange in Side View.',
    'Observe COM projection staying toward the toe side of board center.',
    'Step through Steps 2 and 5 and practice the shoulder-check awareness cue.',
  ],
  animation: {
    duration: 14.0,
    loop: true,
    keyframes: [
      {
        t: 0,
        inputs: {
          facing: 'uphill',
          edgeType: 'toe',
          edgeAngle: 22,
          frontFootPressure: 50,
          hipForeAft: 0,
          hipToeHeel: 0.22,
          autoBalance: true,
          kneeFlexion: 0.5,
          torsoLean: 4,
          heading: 0,
        },
      },
      { t: 2.0, inputs: { edgeAngle: 22, frontFootPressure: 50, hipForeAft: 0, heading: 0 } },
      {
        t: 4.0,
        inputs: {
          edgeAngle: 18,
          frontFootPressure: 64,
          hipForeAft: 0.2,
          hipToeHeel: 0.2,
          heading: 24,
        },
      },
      {
        t: 6.2,
        inputs: {
          edgeAngle: 19,
          frontFootPressure: 62,
          hipForeAft: 0.16,
          heading: 26,
        },
      },
      {
        t: 8.4,
        inputs: {
          edgeAngle: 25,
          frontFootPressure: 50,
          hipForeAft: 0,
          hipToeHeel: 0.25,
          heading: 0,
        },
      },
      {
        t: 10.6,
        inputs: {
          edgeAngle: 18,
          frontFootPressure: 36,
          hipForeAft: -0.2,
          hipToeHeel: 0.2,
          heading: -24,
        },
      },
      {
        t: 12.4,
        inputs: {
          edgeAngle: 19,
          frontFootPressure: 38,
          hipForeAft: -0.16,
          heading: -26,
        },
      },
      {
        t: 14.0,
        inputs: {
          edgeAngle: 22,
          frontFootPressure: 50,
          hipForeAft: 0,
          hipToeHeel: 0.22,
          heading: 0,
        },
      },
    ],
  },
}
