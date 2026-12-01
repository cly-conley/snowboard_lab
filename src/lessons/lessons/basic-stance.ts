import type { Lesson } from '../lesson-types'

export const basicStanceLesson: Lesson = {
  id: 'basic-stance',
  number: 1,
  level: 'beginner',
  title: 'Basic Stance',
  subtitle: 'Neutral athletic posture, foot alignment, and centered balance.',
  description:
    'Learn how to stand over the center of your snowboard in either Regular or Goofy stance with relaxed knees, stacked hips, and level shoulders.',
  focus: ['Knee flexion', 'Centered hips', 'Upper body alignment'],
  objectives: [
    'Distinguish Regular (left foot forward) and Goofy (right foot forward) stances.',
    'Maintain soft, athletic knee and ankle flexion rather than locking your legs straight.',
    'Keep hips and center of mass centered between both bindings (50/50 foot pressure).',
    'Align shoulders and torso naturally with the length of the board.',
  ],
  steps: [
    {
      id: 'stance-setup',
      title: '1. Wide, Centered Base',
      start: 0,
      end: 2.5,
      instructions: [
        'Start on a flat base (0° edge angle) with feet strapped comfortably into both bindings.',
        'Keep your weight balanced 50% front / 50% rear so your COM sits over the center of the board.',
      ],
      cues: ['Equal pressure on both feet', 'COM directly over board center'],
    },
    {
      id: 'stance-flex',
      title: '2. Athletic Knee & Ankle Flexion',
      start: 2.5,
      end: 5.5,
      instructions: [
        'Bend both knees and ankles gently so your shins rest lightly against the front of your boots.',
        'Avoid sticking your hips out behind the heel edge or bending sharply at the waist.',
      ],
      cues: ['Soft flexed knees', 'Hips stacked above bindings'],
    },
    {
      id: 'stance-shift',
      title: '3. Controlled Fore/Aft Check',
      start: 5.5,
      end: 8.5,
      instructions: [
        'Practice shifting hips gently toward the nose and back toward the tail while keeping knees bent.',
        'Return to a calm, balanced 50/50 neutral stance ready to engage an edge.',
      ],
      cues: ['Smooth hip control', 'Upper body stays tall and quiet'],
    },
  ],
  keyIndicators: [
    { label: 'Foot Pressure', target: '50% Front / 50% Rear' },
    { label: 'Knee Flexion', target: 'Moderate (~40–55%)' },
    { label: 'Torso Lean', target: 'Upright (+2° to +6°)' },
    { label: 'COM Projection', target: 'Centered inside support zone' },
  ],
  mistakes: [
    {
      mistake: 'Locking knees straight ("standing tall").',
      correction: 'Flex ankles and knees so your joints act like shock absorbers.',
    },
    {
      mistake: 'Hinging forward at the waist while keeping legs stiff.',
      correction: 'Lower your hips vertically by bending your knees instead of dropping your chest.',
    },
  ],
  checklist: [
    'Switch between Regular and Goofy in the top bar and observe binding alignment.',
    'Keep COM projection inside the blue support rectangle.',
    'Confirm 50/50 front and rear pressure in the neutral stance step.',
  ],
  animation: {
    duration: 8.5,
    loop: true,
    keyframes: [
      {
        t: 0,
        inputs: {
          facing: 'downhill',
          edgeType: 'flat',
          edgeAngle: 0,
          frontFootPressure: 50,
          hipForeAft: 0,
          hipToeHeel: 0,
          autoBalance: true,
          kneeFlexion: 0.15,
          torsoLean: 2,
          heading: 0,
        },
      },
      { t: 2.5, inputs: { kneeFlexion: 0.45, torsoLean: 5 } },
      { t: 5.5, inputs: { kneeFlexion: 0.52, hipForeAft: 0.25, frontFootPressure: 62 } },
      { t: 7.0, inputs: { hipForeAft: -0.25, frontFootPressure: 38 } },
      { t: 8.5, inputs: { hipForeAft: 0, frontFootPressure: 50, kneeFlexion: 0.45, torsoLean: 4 } },
    ],
  },
}
