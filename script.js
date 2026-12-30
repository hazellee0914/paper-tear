// 종이 찢기: 드래그로 선을 긋고, 충분히 찢으면 종이가 떨어진다
const paper = document.getElementById('paper'),
  countEl = document.getElementById('count'),
  label = document.getElementById('label');
const names = [
  '회의록',
  '보고서',
  '청구서',
  '업무 지시서',
  '야근 신청서',
  '잔소리 메모',
];
let down = false,
  last = null,
  tears = 0,
  count = 0;
let audioCtx = null;
async function sound() {
  try {
    const c =
      audioCtx ||
      (audioCtx = new (window.AudioContext || window.webkitAudioContext)());
    await c.resume();
    const b = c.createBuffer(1, c.sampleRate * 0.35, c.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++)
      d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(),
      g = c.createGain(),
      f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 800;
    s.buffer = b;
    g.gain.setValueAtTime(1, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.01, c.currentTime + 0.35);
    s.connect(f).connect(g).connect(c.destination);
    s.start();
  } catch (e) {}
}
function pos(e) {
  const r = paper.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
paper.addEventListener('pointerdown', (e) => {
  down = true;
  last = pos(e);
  paper.setPointerCapture(e.pointerId);
  sound();
});
paper.addEventListener('pointermove', (e) => {
  if (!down) return;
  const p = pos(e),
    dx = p.x - last.x,
    dy = p.y - last.y,
    len = Math.hypot(dx, dy);
  if (len > 14) {
    const t = document.createElement('div');
    t.className = 'tear';
    t.style.left = last.x + 'px';
    t.style.top = last.y + 'px';
    t.style.width = len + 'px';
    t.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    paper.appendChild(t);
    last = p;
    tears++;
    sound();
    if (navigator.vibrate) navigator.vibrate(15);
    if (tears >= 14 && !paper.classList.contains('done')) {
      paper.classList.add('done');
      count++;
      countEl.textContent = count;
      setTimeout(reset, 650);
    }
  }
});
paper.addEventListener('pointerup', () => (down = false));
function reset() {
  paper.querySelectorAll('.tear').forEach((t) => t.remove());
  paper.classList.remove('done');
  tears = 0;
  label.textContent = names[count % names.length];
}
document.getElementById('next').onclick = reset;
