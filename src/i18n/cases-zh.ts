export interface ComparisonTranslation {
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
  'counter-rotation-turns': {
    title: '7. 轉彎時上半身反擰（Counter-Rotation）',
    correctLabel: '上半身順轉引導 (+24°)',
    incorrectLabel: '上半身反向擰轉 (-36°)',
    problemExplanation:
      '肩膀與軀幹朝與雪板轉向相反的方向擰轉（反擰，-36°），會使前腳失去穩定支撐並迫使板尾橫掃打滑，無法順暢刻滑過彎。',
    suggestedCorrection:
      '讓視線、肩膀與髖部順著轉彎方向朝板頭引導 (+24°)，並維持穩定的前腳引導壓力（約 58/42）。',
  },
  'premature-edge-engagement': {
    title: '8. 滾落線前過早立刃',
    correctLabel: '平底過渡直至通過滾落線',
    incorrectLabel: '面朝山下過早立起腳尖刃（卡刃風險）',
    problemExplanation:
      '當雪板仍面朝山下（偏航角 60°、尚未進入 ±15° 滾落線換刃過渡區）就提前立起下坡側腳尖刃 (22°)，會使下坡刃直接咬雪卡刃並將重心大幅甩出支撐區。',
    suggestedCorrection:
      '在通過滾落線前維持平底板麵 (0°) 與屈膝準備姿勢，待板頭通過滾落線後再將重心與刃角平順轉換至新的上坡刃。',
  },
  'lagging-hip-transfer': {
    title: '9. 換刃時重心／髖部轉移滯後',
    correctLabel: '髖部同步引導至新跟刃',
    incorrectLabel: '髖部滯留舊刃側＋過度前折腰',
    problemExplanation:
      '換至腳跟刃時未將重心跟進轉移，反而把髖部留在舊的腳尖刃側 (+95%) 並大幅向前折腰 (+32°)，會使重心投影滯留在下坡側支撐區外（+19.3 公分），導致新跟刃無法吃雪並提高卡刃風險。',
    suggestedCorrection:
      '在雪板放平並轉入新跟刃時主動將骨盆引導至腳跟側，保持雙膝屈曲與上半身挺直 (+8°)，讓重心投影穩穩落在支撐區內。',
  },
}
