// Virus series: shared look for all 10 reels (dark terminal grid, red = danger, green = fix).
export const W = 1080, H = 1920;
export const C = {
  ink: '#22202A', paper: '#FFF8EC', skin: '#FFFFFF', under: '#E6E0F2', hair: '#17151C',
  anassSuit: '#2B3448', anassLapel: '#222A3B', anassTie: '#7A5CFF',
  hamzaShirt: '#FFC93C', hamzaHat: '#E23B3B', sellerVest: '#8B5A34', sellerShirt: '#F4F1EA',
  bg: '#061009', bg2: '#0B1A12', grid: 'rgba(57,255,136,.075)', panel: '#0F2219', panelEdge: '#24543A',
  green: '#39FF88', green2: '#1FCB64', red: '#FF3B4E', red2: '#C4142A', amber: '#FFC23D', blue: '#4DA3FF', purple: '#9B5CFF',
  white: '#F4FFF8', dim: '#8FB8A2', cap: '#FFFFFF', yellow: '#FFD23F', pink: '#FF6B8A',
};
export const FONTS = { ar: 'Cairo, sans-serif', label: '"Readex Pro", Cairo, sans-serif', ui: 'Inter, "Readex Pro", sans-serif', mono: '"DejaVu Sans Mono", monospace' };
// Instagram safe zone for 1080x1920: keep text out of the top ~220 px, the bottom ~400 px and the right-side buttons (x > 960, y 1150..1700)
export const SAFE = { top: 230, bottom: 1500, left: 60, right: 940 };
export const CAPTION = { y: 1395, size: 62, maxW: 820, cx: 505 };
