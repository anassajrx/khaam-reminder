// Drawn Scorecard Marketing cover as a data URL (same drawing as world.js, without three.js)
export function scorecard() {
  const c = document.createElement('canvas'); c.width = 330; c.height = 500; const g = c.getContext('2d'); const F = 'Readex, sans-serif';
  const T = (s, x, y, size, col, w = 400) => { g.font = `${w} ${size}px ${F}`; g.fillStyle = col; g.textAlign = 'center'; g.fillText(s, x, y); };
  const gr = g.createLinearGradient(0, 0, 0, 500); gr.addColorStop(0, '#0e2a47'); gr.addColorStop(1, '#071526'); g.fillStyle = gr; g.fillRect(0, 0, 330, 500);
  g.lineWidth = 16; g.strokeStyle = '#2f6db0'; g.beginPath(); g.arc(165, 250, 90, Math.PI, 0); g.stroke();
  g.strokeStyle = '#f7b928'; g.beginPath(); g.arc(165, 250, 90, Math.PI, Math.PI * 1.78); g.stroke();
  T('78', 165, 236, 40, '#fff', 700); T('SCORECARD', 165, 110, 44, '#fff', 700); T('MARKETING', 165, 160, 44, '#f7b928', 700); T('DANIEL PRIESTLEY', 165, 455, 24, '#fff', 700);
  return c.toDataURL();
}
