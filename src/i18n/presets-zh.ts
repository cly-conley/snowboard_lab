export interface PresetTranslation {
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
  'fall-line-transition': {
    name: '滾落線平底換刃過渡',
    description: '板頭指向接近滾落線 (75°) 時維持平底板麵 (0°)、屈膝站姿與微幅前腳引導 (55/45)。',
  },
  'carved-toe-turn': {
    name: '腳尖刃刻滑轉彎',
    description: '面朝山上 14° 腳尖刃刻滑，搭配 +22° 上半身順轉引導與 58/42 前腳發起壓力。',
  },
  'downhill-edge-catch': {
    name: '過早立下坡刃卡刃錯誤',
    description: '在 55° 面朝山下時過早立起下坡腳尖刃 (20°) 且上半身反擰 (-24°)——極易卡刃失衡。',
  },
}
