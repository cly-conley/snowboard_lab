import type { LessonTranslation } from './types'

export const basicStanceZh: LessonTranslation = {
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
}
