export const ZODIAC_SIGNS = [
  { name: 'Овен', symbol: '♈', element: 'Огонь', startDeg: 0, endDeg: 30, ruler: 'Марс' },
  { name: 'Телец', symbol: '♉', element: 'Земля', startDeg: 30, endDeg: 60, ruler: 'Венера' },
  { name: 'Близнецы', symbol: '♊', element: 'Воздух', startDeg: 60, endDeg: 90, ruler: 'Меркурий' },
  { name: 'Рак', symbol: '♋', element: 'Вода', startDeg: 90, endDeg: 120, ruler: 'Луна' },
  { name: 'Лев', symbol: '♌', element: 'Огонь', startDeg: 120, endDeg: 150, ruler: 'Солнце' },
  { name: 'Дева', symbol: '♍', element: 'Земля', startDeg: 150, endDeg: 180, ruler: 'Меркурий' },
  { name: 'Весы', symbol: '♎', element: 'Воздух', startDeg: 180, endDeg: 210, ruler: 'Венера' },
  { name: 'Скорпион', symbol: '♏', element: 'Вода', startDeg: 210, endDeg: 240, ruler: 'Плутон' },
  { name: 'Стрелец', symbol: '♐', element: 'Огонь', startDeg: 240, endDeg: 270, ruler: 'Юпитер' },
  { name: 'Козерог', symbol: '♑', element: 'Земля', startDeg: 270, endDeg: 300, ruler: 'Сатурн' },
  { name: 'Водолей', symbol: '♒', element: 'Воздух', startDeg: 300, endDeg: 330, ruler: 'Уран' },
  { name: 'Рыбы', symbol: '♓', element: 'Вода', startDeg: 330, endDeg: 360, ruler: 'Нептун' }
];

export const PLANET_SYMBOLS: { [key: string]: string } = {
  'Солнце': '☉',
  'Луна': '☽',
  'Меркурий': '☿',
  'Венера': '♀',
  'Марс': '♂',
  'Юпитер': '♃',
  'Сатурн': '♄',
  'Уран': '♅',
  'Нептун': '♆',
  'Плутон': '♇'
};

export const HOUSE_SYSTEMS = {
  P: 'Placidus',
  K: 'Koch',
  R: 'Regiomontanus',
  C: 'Campanus',
  E: 'Equal',
  W: 'Whole Sign',
  H: 'Horizon',
  T: 'Topocentric',
  B: 'Alcabitus',
  M: 'Morinus'
};

export const ASPECTS = [
  { degrees: 0, name: 'Conjunction', symbol: '🗿', orb: 8 },
  { degrees: 60, name: 'Sextile', symbol: '⚡', orb: 4 },
  { degrees: 90, name: 'Square', symbol: '⬛', orb: 6 },
  { degrees: 120, name: 'Trine', symbol: '🔺', orb: 6 },
  { degrees: 180, name: 'Opposition', symbol: '⚖️', orb: 8 }
];

export const ELEMENTS_COLORS = {
  Огонь: '#FF6B6B',
  Земля: '#4ECDC4',
  Воздух: '#45B7D1',
  Вода: '#96CEB4'
};

export const PLANET_COLORS: { [key: string]: string } = {
  'Солнце': '#FFD700',
  'Луна': '#C0C0C0',
  'Меркурий': '#A9A9A9',
  'Венера': '#FF69B4',
  'Марс': '#FF4500',
  'Юпитер': '#FFA500',
  'Сатурн': '#808080',
  'Уран': '#40E0D0',
  'Нептун': '#4169E1',
  'Плутон': '#800080'
};