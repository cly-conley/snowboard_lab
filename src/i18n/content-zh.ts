import type { ComparisonCase } from '../data/comparison-cases'
import type { MotionPreset } from '../data/motion-presets'
import type { SimulationFrame } from '../engine/motion-engine'
import type { FeedbackItem } from '../engine/posture-feedback'
import type { Lesson } from '../lessons/lesson-types'
import type { Language } from '../store/language-store'

interface PresetTranslation {
  name: string
  description: string
}

export const PRESETS_ZH: Record<string, PresetTranslation> = {
  'neutral-stance': {
    name: '中性基礎站姿',
    description: '平底雪板上的居中運動站姿，雙腳壓力均衡為 50 / 50。',
  },
  'correct-heel-edge': {
    name: '正確腳跟刃姿勢',
    description: '面朝山下 22° 上方腳跟刃吃雪，雙膝屈曲且髖部垂直對齊。',
  },
  'correct-toe-edge': {
    name: '正確腳尖刃姿勢',
    description: '面朝山上 22° 腳尖刃吃雪，脛骨輕壓鞋舌且髖部穩定居中。',
  },
  'excessive-backward-lean': {
    name: '過度向後坐倒',
    description: '髖部與上半身過度後仰超出腳跟刃——重心移出支撐區域。',
  },
  'excessive-forward-bend': {
    name: '過度彎腰前傾',
    description: '雙腿較直且腰部大幅向前折彎 (+32°)，胸口過度探向腳尖側。',
  },
  'uneven-pressure': {
    name: '壓力嚴重失衡 (85/15)',
    description: '教學示意：前腳壓力高達 85% / 後腳 15%，但髖部卻退在後方。',
  },
}

export function localizePreset(preset: MotionPreset, language: Language): MotionPreset {
  if (language !== 'zh-TW') return preset
  const tr = PRESETS_ZH[preset.id]
  if (!tr) return preset
  return { ...preset, name: tr.name, description: tr.description }
}

interface ComparisonTranslation {
  title: string
  correctLabel: string
  incorrectLabel: string
  problemExplanation: string
  suggestedCorrection: string
}

export const COMPARISON_CASES_ZH: Record<string, ComparisonTranslation> = {
  'backward-leaning': {
    title: '1. 過度向後傾倒',
    correctLabel: '穩定堆疊的跟刃站姿',
    incorrectLabel: '向後坐在腳跟刃之外',
    problemExplanation:
      '將肩膀與髖部大幅甩往山坡上方、超出腳跟刃後方，會使重心 (COM) 落出雪板支撐區，導致板刃失控打滑或摔倒。',
    suggestedCorrection:
      '保持胸口挺直（+4° 至 +8°），透過屈曲膝蓋與腳踝來降低髖部高度，讓重心投影維持在支撐區內的腳跟刃附近。',
  },
  'straight-knees': {
    title: '2. 雙膝僵直不彎',
    correctLabel: '富有彈性的膝踝屈曲',
    incorrectLabel: '雙腿鎖死打直',
    problemExplanation:
      '雙腿打直會讓重心過度抬高並失去避震緩衝能力，只要遇到微小雪面起伏或刃角變化就容易失去平衡。',
    suggestedCorrection:
      '放鬆下沉到雙側腳踝與膝蓋（約 45–55% 屈曲），讓下半身像避震器一樣吸收地形變化。',
  },
  'hips-too-far-back': {
    title: '3. 髖部過度偏後（後座滑行）',
    correctLabel: '髖部居中於雙固定器之間',
    incorrectLabel: '髖部坐到板尾上方',
    problemExplanation:
      '重心坐在後固定器上方（「後座騎乘」）會使重心移向板尾，大幅削弱前腳在發起橫切或引導板頭時的控制力。',
    suggestedCorrection:
      '在正面視角中將骨盆均勻居中於前後固定器之間，中性滑行時保持接近 50/50 的前後腳壓力分配。',
  },
  'excessive-torso-bending': {
    title: '4. 過度彎腰折背',
    correctLabel: '挺直堆疊的上半身',
    incorrectLabel: '腰部折斷式前趴',
    problemExplanation:
      '雙膝鎖直同時從腰部大幅前傾 (+33°)，會讓上半身壓向山下腳尖側、臀部往山上突出，形成不穩定的「C 字形」姿勢。',
    suggestedCorrection:
      '改用彎曲膝蓋與腳踝來降低重心高度，而不是把胸口向前折下。',
  },
  'poor-toe-edge': {
    title: '5. 腳尖刃姿勢不良',
    correctLabel: '對齊且脛骨壓鞋舌的尖刃姿',
    incorrectLabel: '翹臀後縮搭配彎腰前傾',
    problemExplanation:
      '把臀部往腳跟刃方向突出同時胸口往前彎，會讓脛骨離開鞋舌支撐，導致腳尖刃容易跳動或打滑。',
    suggestedCorrection:
      '將雙側脛骨輕柔而穩定地壓向雪鞋鞋舌，讓髖部移向腳尖刃上方並維持脊椎延伸。',
  },
  'uncontrolled-pressure-shifting': {
    title: '6. 失控的前後重心晃動',
    correctLabel: '平穩均衡的壓力分配 (50/50)',
    incorrectLabel: '前後腳重心劇烈來回猛衝',
    problemExplanation:
      '快速且劇烈地在前後腳之間猛甩重量，會破壞重心穩定度，使雪板在斜坡上出現不可預測的急轉與晃動。',
    suggestedCorrection:
      '使用輕柔、有意識的微幅壓力調整（約 60/40），配合穩定的髖部移動，避免整個身體大幅前後猛撲。',
  },
}

export function localizeComparisonCase(
  item: ComparisonCase,
  language: Language
): ComparisonCase {
  if (language !== 'zh-TW') return item
  const tr = COMPARISON_CASES_ZH[item.id]
  if (!tr) return item
  return { ...item, ...tr }
}

interface LessonTranslation {
  title: string
  subtitle: string
  description: string
  objectives: string[]
  steps: Record<
    string,
    {
      title: string
      instructions: string[]
      cues: string[]
    }
  >
  keyIndicators: Array<{ label: string; target: string }>
  mistakes: Array<{ mistake: string; correction: string }>
  checklist: string[]
}

export const LESSONS_ZH: Record<string, LessonTranslation> = {
  'basic-stance': {
    title: '基礎站姿',
    subtitle: '中立運動預備姿勢、雙腳對齊與居中平衡。',
    description:
      '學習如何在 Regular 或 Goofy 站姿下穩定站立於雪板正中央，保持放鬆屈膝、髖部垂直堆疊與雙肩水平。',
    objectives: [
      '區分 Regular（左腳在前）與 Goofy（右腳在前）兩種站姿方向。',
      '維持柔軟具彈性的膝蓋與腳踝屈曲，而非將雙腿打直鎖死。',
      '讓髖部與身體重心 (COM) 均勻居中於前後固定器之間（50/50 腳底壓力）。',
      '保持肩膀與軀幹自然順著雪板縱軸方向對齊。',
    ],
    steps: {
      'stance-setup': {
        title: '1. 寬穩居中的基礎',
        instructions: [
          '以平底板麵（0° 板刃角）開始，雙腳舒適固定於兩個固定器上。',
          '將體重維持在前腳 50% / 後腳 50%，使重心正對雪板中心點。',
        ],
        cues: ['雙腳壓力均等', '重心位於板心正上方'],
      },
      'stance-flex': {
        title: '2. 運動預備膝踝屈曲',
        instructions: [
          '輕柔彎曲雙膝與雙踝，讓小腿前側（脛骨）輕鬆貼靠雪鞋前方。',
          '避免把臀部往腳跟刃後方突出，也不要從腰部大幅向前彎折。',
        ],
        cues: ['微彎有彈性的膝蓋', '髖部垂直堆疊在固定器上方'],
      },
      'stance-shift': {
        title: '3. 可控的前後重心測試',
        instructions: [
          '保持屈膝高度不變，練習將髖部平穩移向板頭，再移回板尾。',
          '回到從容、平衡的 50/50 中性站姿，隨時準備立起板刃。',
        ],
        cues: ['平順控制髖部移動', '上半身保持高挺安靜'],
      },
    },
    keyIndicators: [
      { label: '腳底壓力', target: '前腳 50% / 後腳 50%' },
      { label: '屈膝幅度', target: '適中（約 40–55%）' },
      { label: '軀幹前傾', target: '挺直（+2° 至 +6°）' },
      { label: '重心投影', target: '居中於支撐矩形區內' },
    ],
    mistakes: [
      {
        mistake: '把膝蓋完全鎖死伸直（「直挺挺站著」）。',
        correction: '適度彎曲腳踝與膝蓋，讓關節發揮避震器作用。',
      },
      {
        mistake: '雙腿僵硬卻從腰部大幅向前彎折。',
        correction: '改用屈膝垂直下沉髖部，而非往下壓低胸口。',
      },
    ],
    checklist: [
      '在頂部導覽列切換 Regular 與 Goofy，觀察固定器與前腳方向變化。',
      '確認重心投影點穩定停留在藍色支撐區矩形內。',
      '在中性站姿階段確認前後腳壓力均為 50 / 50。',
    ],
  },

  'heel-edge': {
    title: '腳跟側板刃控制',
    subtitle: '立起上方腳跟刃進行可控推坡與煞車減速。',
    description:
      '了解如何透過微勾腳尖、屈曲雙膝並將髖部微往上方對齊，讓腳跟刃有效咬雪以控制下滑速度或煞停。',
    objectives: [
      '在面朝山下時正確立起坡上方的腳跟刃。',
      '協調腳踝背屈與膝蓋彎曲，避免屁股過度往後坐倒。',
      '觀察板刃角度變陡如何減少下坡推坡滑移並產生煞車效果。',
    ],
    steps: {
      'heel-flat': {
        title: '1. 橫對雪坡平穩預備',
        instructions: [
          '將雪板橫放於滾落線（0° 朝向），身體面朝山下。',
          '先保持溫和的 8° 腳跟刃角度與放鬆屈膝姿勢。',
        ],
        cues: ['雪板橫切雪坡', '腳跟刃輕度吃雪'],
      },
      'heel-sideslip': {
        title: '2. 可控腳跟側推坡滑行',
        instructions: [
          '略微放低板刃至約 12–15°，讓雪板順著滾落線平穩向下滑動。',
          '維持前後腳 50/50 均壓，使雪板穩定保持與雪坡垂直橫向。',
        ],
        cues: ['適中刃角（約 14°）', '前後 50/50 均壓'],
      },
      'heel-brake': {
        title: '3. 加大刃角煞車減速',
        instructions: [
          '彎曲腳踝（腳尖微抬）並略微深屈膝蓋，將板刃角度提升至約 28°。',
          '在側面視角觀察腳跟刃咬緊雪面時，上半身仍保持平衡不後仰。',
        ],
        cues: ['較陡刃角（約 28°）', '髖部對齊不後塌'],
      },
    },
    keyIndicators: [
      { label: '使用板刃', target: '腳跟刃（面朝山下時為上方刃）' },
      { label: '板刃角度', target: '12–15° 推坡 · 25–32° 煞車' },
      { label: '腳底壓力', target: '前腳 50% / 後腳 50%' },
      { label: '軀幹前傾', target: '保持微挺（+4° 至 +8°）' },
    ],
    mistakes: [
      {
        mistake: '把肩膀大幅往山上後傾「坐倒」在腳跟刃上。',
        correction: '保持胸口直立並改由彎曲膝蓋吸震，不要把上身往後甩。',
      },
      {
        mistake: '面朝山下時讓下坡側的腳尖刃掉下來接觸雪面。',
        correction: '保持雙腳尖輕微上提，只讓坡上方的腳跟刃接觸雪面。',
      },
    ],
    checklist: [
      '切換到側面視角，觀察板刃角度從 8° 逐步提升到 28° 的變化。',
      '觀察板刃咬雪提高時，俯視視角中的下坡移動軌跡變化。',
      '確認重心維持在上方腳跟刃附近的支撐區內。',
    ],
  },

  'toe-edge': {
    title: '腳尖側板刃控制',
    subtitle: '透過脛骨輕壓鞋舌與髖部對齊立起腳尖刃。',
    description:
      '學習面朝山上時如何將脛骨輕柔靠向雪鞋鞋舌，穩定立起腳尖刃以完成平順推坡與煞停。',
    objectives: [
      '在面朝山上時穩定立起坡上方的腳尖刃。',
      '用雙側脛骨均勻輕壓鞋舌，而非踮起腳尖僵硬站立。',
      '在保持上半身挺直的同時，讓髖部穩定對齊腳尖刃上方。',
    ],
    steps: {
      'toe-setup': {
        title: '1. 面朝山上的預備站姿',
        instructions: [
          '將雪板橫置雪坡、面向山坡上方，使腳尖刃位於上方咬雪側。',
          '溫和彎曲雙膝，讓雙腳脛骨前側貼合雪鞋鞋舌。',
        ],
        cues: ['面朝山上', '腳尖刃即為上方吃雪刃'],
      },
      'toe-sideslip': {
        title: '2. 溫和腳尖側推坡',
        instructions: [
          '維持約 14° 的適中腳尖刃與 50/50 均壓，讓雪板平穩向下側滑。',
          '將髖部微微朝腳尖刃方向推進，避免臀部往後翹出。',
        ],
        cues: ['脛骨輕壓鞋舌', '髖部對齊腳尖刃上方'],
      },
      'toe-brake': {
        title: '3. 加深腳尖刃煞停',
        instructions: [
          '增加膝蓋與腳踝屈曲，讓髖部更靠近雪面方向（約 27° 板刃角）。',
          '保持胸口直立，避免腰部向前對折趴下。',
        ],
        cues: ['較深腳尖刃（約 27°）', '軀幹高挺、雙膝屈曲'],
      },
    },
    keyIndicators: [
      { label: '使用板刃', target: '腳尖刃（面朝山上時為上方刃）' },
      { label: '板刃角度', target: '12–15° 推坡 · 25–30° 煞車' },
      { label: '膝／踝屈曲', target: '中高程度（約 50–60%）' },
      { label: '髖部位置', target: '微朝腳尖刃方向推進對齊' },
    ],
    mistakes: [
      {
        mistake: '臀部往腳跟側翹出，同時胸口往前大幅彎折趴向腳尖。',
        correction: '微收骨盆往前送過腳尖刃上方，並用屈膝讓膝蓋靠近雪面。',
      },
      {
        mistake: '雙腿打直、高踮腳尖用力撐起身體。',
        correction: '彎曲腳踝把小腿重量靠進雪鞋鞋舌，而非單靠小腿肌硬撐。',
      },
    ],
    checklist: [
      '在側面視角觀察雙膝朝腳尖側 (+Z_B) 前移的姿態。',
      '確認重心投影保持在腳尖刃附近，不往腳跟後方漂移。',
      '確認面朝山上使用腳尖刃時不會觸發下坡刃卡刃警告。',
    ],
  },

  'heel-falling-leaf': {
    title: '腳跟側落葉飄',
    subtitle: '初學者最核心動作：全程使用腳跟刃左右雙向橫滑斜切。',
    description:
      '腳跟側落葉飄教你只靠上方腳跟刃安全滑下任何初級雪道——透過串聯向左與向右的對角線橫滑，穩健控制方向與速度。',
    objectives: [
      '維持橫切雪坡、穩定咬雪的腳跟刃起始姿勢。',
      '協調微幅腳底壓力轉移與雪板朝向角度，發起可控橫滑。',
      '在對角斜切過程中全程維持腳跟刃吃雪不平放。',
      '平順回到中心停止，接著反向引導完成反方向橫滑。',
    ],
    steps: {
      'hfl-start': {
        title: '步驟 1：起始站姿',
        instructions: [
          '面朝山下將雪板橫置於雪坡上（0° 朝向），保持約 22° 腳跟刃咬雪。',
          '保持 50/50 雙腳壓力、自然屈膝，讓重心穩定在支撐區正中央。',
        ],
        cues: ['50% / 50% 雙腳均壓', '腳跟刃約 22°', '穩定運動預備姿'],
      },
      'hfl-initiate': {
        title: '步驟 2：發起橫滑斜切',
        instructions: [
          '將髖部輕微移向前腳（前腳壓力約 64%），並將板頭略微指向山下（+26° 朝向）。',
          '稍微放低腳跟刃角度（約 17°），讓雪板開始順暢地斜切滑過雪坡。',
        ],
        cues: ['前腳壓力約 64%', '板頭微指山下 (+26°)', '視線看向行進方向'],
      },
      'hfl-traverse-1': {
        title: '步驟 3：穩定橫越雪坡',
        instructions: [
          '在斜切滑過滾落線的同時，維持穩定的腳跟刃吃雪角度（約 19°）。',
          '切勿讓下方腳尖刃垂落貼雪；保持腳踝屈曲與上半身平靜。',
        ],
        cues: ['穩定維持腳跟刃', '俯視視角呈現平順對角軌跡'],
      },
      'hfl-neutral': {
        title: '步驟 4：回到中性控制',
        instructions: [
          '將髖部帶回中央 50/50 壓力分佈，並把雪板轉回橫切滾落線（0° 朝向）。',
          '短暫抬高腳跟刃至約 25° 以控制速度、準備換向。',
        ],
        cues: ['板身回正至 0°', '恢復 50% / 50% 壓力', '略微立刃減速停頓'],
      },
      'hfl-reverse': {
        title: '步驟 5：反向橫滑折返',
        instructions: [
          '將重心輕柔移向後腳（約前 36% / 後 64%），並讓板尾略微指向山下（-26° 朝向）。',
          '在同一側腳跟刃上平順滑向另一側雪坡，最後回到中性姿勢循環落葉飄軌跡。',
        ],
        cues: ['後腳壓力 64%', '板尾微指山下 (-26°)', '全程保持腳跟刃不換刃'],
      },
    },
    keyIndicators: [
      { label: '使用板刃', target: '五個步驟全程維持腳跟刃吃雪' },
      { label: '刃角變化範圍', target: '17°（滑行）↔ 25°（控速／暫停）' },
      { label: '壓力轉移範圍', target: '板頭側 64/36 ↔ 50/50 ↔ 板尾側 36/64' },
      { label: '雪板朝向範圍', target: '+28° ↔ 0° ↔ -28°' },
    ],
    mistakes: [
      {
        mistake: '換方向時把雪板完全放平到 0° 平底。',
        correction: '全程至少保持約 17° 的輕微腳跟刃吃雪，千萬別讓下坡腳尖刃咬雪卡刃。',
      },
      {
        mistake: '讓板頭或板尾過度直指山下（超過 45°）導致加速失控。',
        correction: '維持溫和的 ±25° 至 ±30° 朝向角，讓雪板「橫著斜切」而非直衝山下。',
      },
    ],
    checklist: [
      '觀察俯視視角中的移動軌跡從左斜切 → 回到中間 → 切換右斜切。',
      '觀察正面視角的前後腳壓力標籤平順地在 前 64% 與 後 64% 間轉換。',
      '在側面視角確認五個步驟全程都只使用腳跟刃吃雪。',
      '嘗試切換為 0.5x 慢動作並利用「上一步／下一步」反覆觀察換向時機。',
    ],
  },

  'toe-falling-leaf': {
    title: '腳尖側落葉飄',
    subtitle: '面朝山上串聯雙向腳尖刃橫滑，兼顧穩定與下坡視線管理。',
    description:
      '在腳尖刃上複製落葉飄的之字形滑行軌跡。由於面朝山坡上方，需要持續保持脛骨貼緊鞋舌，並養成轉頭越過行進側肩膀確認下坡路徑的習慣。',
    objectives: [
      '建立面朝山上的穩定腳尖刃起始站姿。',
      '在保持脛骨輕壓鞋舌的前提下，發起並串聯雙向橫滑。',
      '維持重心在腳尖刃上的對齊，同時留意面朝山上時的下坡視野觀察。',
    ],
    steps: {
      'tfl-start': {
        title: '步驟 1：面朝山上起始站姿',
        instructions: [
          '面朝山坡上方將雪板橫置雪道（0° 朝向），保持約 22° 腳尖刃吃雪。',
          '雙腳脛骨均勻貼靠雪鞋鞋舌，髖部對齊在腳尖刃上方。',
        ],
        cues: ['面朝山上', '腳尖刃約 22°', '脛骨穩定貼合鞋舌'],
      },
      'tfl-initiate': {
        title: '步驟 2：發起板頭側橫滑',
        instructions: [
          '將髖部溫和移向前腳（前腳約 64% 壓力），並將板頭指向微下坡方向（+24° 朝向）。',
          '轉頭越過前側肩膀觀察前進方向與下方雪道。',
        ],
        cues: ['前腳壓力 64%', '越過前肩看向下坡', '維持穩定腳尖刃 (~18°)'],
      },
      'tfl-traverse-1': {
        title: '步驟 3：穩定橫切滑行',
        instructions: [
          '保持屈膝與穩定脛骨前壓，讓雪板順暢地對角斜切雪坡。',
          '克制臀部往腳跟刃方向後縮的傾向。',
        ],
        cues: ['髖部維持在腳尖上方', '軀幹挺直不彎腰'],
      },
      'tfl-neutral': {
        title: '步驟 4：回正至中性姿態',
        instructions: [
          '把重心帶回 50/50 均壓，並讓雪板轉回橫切雪坡（0° 朝向）。',
          '略微加深屈膝角度（約 25° 刃角）平順減速停頓。',
        ],
        cues: ['朝向歸零 (0°)', '恢復 50/50 壓力', '平穩減速停頓'],
      },
      'tfl-reverse': {
        title: '步驟 5：反向板尾側橫滑',
        instructions: [
          '將重心溫和移向後腳（約前 36% / 後 64%），先轉頭越過後側肩膀確認路況，再引導板尾指向微下坡（-24° 朝向）。',
          '全程維持腳尖刃咬雪滑向另一側，再回到中性站姿完成循環。',
        ],
        cues: ['轉頭看過後肩！', '後腳壓力 64%', '全程維持腳尖刃咬雪'],
      },
    },
    keyIndicators: [
      { label: '使用板刃', target: '腳尖刃（全程面朝山上）' },
      { label: '視線要領', target: '永遠先越過行進側肩膀確認下坡路況' },
      { label: '刃角變化範圍', target: '18°（滑行）↔ 25°（控速／暫停）' },
      { label: '膝／踝屈曲', target: '維持脛骨貼合鞋舌（約 50–58%）' },
    ],
    mistakes: [
      {
        mistake: '往反方向（板尾側）橫滑前忘記轉頭越過後肩觀察下坡。',
        correction: '每次啟動或反向斜切前，務必先越過行進側肩膀掃視下方雪道。',
      },
      {
        mistake: '用彎腰前傾取代彎曲膝蓋與腳踝。',
        correction: '把脛骨穩穩靠在鞋舌上，讓髖部平順朝向山坡推進。',
      },
    ],
    checklist: [
      '確認側面視角中滑手面朝山上且腳尖刃呈橘色亮顯。',
      '觀察重心投影保持在雪板中心的腳尖側位置。',
      '反覆觀察步驟 2 與步驟 5，建立行進前轉頭確認視野的反射習慣。',
    ],
  },
}

export function localizeLesson(lesson: Lesson, language: Language): Lesson {
  if (language !== 'zh-TW') return lesson
  const tr = LESSONS_ZH[lesson.id]
  if (!tr) return lesson

  return {
    ...lesson,
    title: tr.title,
    subtitle: tr.subtitle,
    description: tr.description,
    objectives: tr.objectives,
    steps: lesson.steps.map((step) => {
      const sTr = tr.steps[step.id]
      if (!sTr) return step
      return {
        ...step,
        title: sTr.title,
        instructions: sTr.instructions,
        cues: sTr.cues,
      }
    }),
    keyIndicators: tr.keyIndicators,
    mistakes: tr.mistakes,
    checklist: tr.checklist,
  }
}

export function getLocalizedFrameWarnings(
  frame: SimulationFrame,
  language: Language
): string[] {
  if (language !== 'zh-TW') return frame.warnings

  const edgeZh = frame.edge.edgeType === 'toe' ? '腳尖刃' : '腳跟刃'
  const facingZh = frame.inputs.facing === 'downhill' ? '面朝山下' : '面朝山上'

  return frame.warningCodes.map((code) => {
    switch (code) {
      case 'downhill-edge':
        return `目前在${facingZh}時使用了下坡側的「${edgeZh}」— 具有極高的卡刃 (Edge-catch) 風險。`
      case 'front-heavy-hips-back':
        return '教學示意不一致：前腳壓力偏高，但髖部卻明顯偏往板尾。'
      case 'rear-heavy-hips-forward':
        return '教學示意不一致：後腳壓力偏高，但髖部卻明顯偏往板頭。'
      case 'com-outside-support':
        return '重心投影落出雪板支撐區外（示意平衡風險偏高）。'
      case 'pose-limited':
        return '髖部偏移已達人體雙腿最大伸展極限並已自動夾限。'
    }
  })
}

export function localizeFeedbackItems(
  items: FeedbackItem[],
  frame: SimulationFrame,
  language: Language
): FeedbackItem[] {
  if (language !== 'zh-TW') return items

  const { inputs, joints, posture } = frame
  return items.map((item) => {
    switch (item.code) {
      case 'downhill-edge':
        return {
          ...item,
          title: '卡刃風險（Downhill Edge Risk）',
          detail: '你立起了下坡側的板刃。請換邊讓上坡側的板刃吃雪。',
        }
      case 'knees-straight':
        return {
          ...item,
          title: '膝蓋過於伸直（運動站姿不足）',
          detail: `目前平均屈膝角度為 ${((joints.frontKneeFlexion + joints.rearKneeFlexion) / 2).toFixed(0)}°。請保持 20–40° 屈膝，以維持穩定平衡並吸收震動。`,
        }
      case 'backward-torso':
        return {
          ...item,
          title: '上半身過度後仰',
          detail: '軀幹後仰會將重心拉離雪板，容易造成失去平衡或板頭失控。',
        }
      case 'waist-bending':
        return {
          ...item,
          title: '折腰鞠躬（請用屈膝代替彎腰）',
          detail: `軀幹前傾 (${inputs.torsoLean}°) 相對於屈膝幅度過大。請保持上半身直立，靠彎曲膝蓋與腳踝來立刃。`,
        }
      case 'com-outside':
        return {
          ...item,
          title: '重心投影超出雪板支撐區',
          detail: `目前重心投影距離雪板中心 ${Math.round(posture.comDistanceToBoardCenterM * 100)} 公分，超出有效支撐範圍，代表姿勢已失衡或極為極端。`,
        }
      case 'hip-offset':
        return {
          ...item,
          title: '髖部偏離雪板中心',
          detail: `髖部明顯往${inputs.hipForeAft > 0 ? '板頭' : '板尾'}偏移。請確認這是刻意引導方向，而非不自主的重心偏後。`,
        }
      case 'pressure-mismatch':
        return {
          ...item,
          title: '壓力與髖部位置示意不一致',
          detail:
            frame.frontFootPressure > 65
              ? '前腳壓力設定較高，但髖部卻偏往板尾。'
              : '後腳壓力設定較高，但髖部卻偏往板頭。',
        }
      case 'balanced':
        return {
          ...item,
          title: '居中且平衡的運動站姿',
          detail: '雙膝微屈、上半身穩定直立，重心投影良好地落在雪板支撐範圍內。',
        }
    }
  })
}
