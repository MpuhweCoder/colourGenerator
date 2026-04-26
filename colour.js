  let currentHex = '#FF6B6B';
  let mode = 'random';
  let autoTimer = null;
  let history = [];
  let histIdx = -1;

  const colorNames = [
    'Crimson Flame','Coral Blush','Peach Glow','Tangerine Dream','Amber Wave',
    'Golden Hour','Lemon Zest','Lime Surge','Mint Breeze','Seafoam Tide',
    'Teal Current','Sky Drift','Ocean Deep','Cobalt Rush','Iris Field',
    'Violet Haze','Lavender Mist','Rose Quartz','Berry Burst','Cherry Pop',
    'Slate Storm','Graphite Edge','Midnight Ink','Dusk Purple','Forest Shade',
    'Olive Smoke','Sand Storm','Desert Blush','Copper Tone','Bronze Spark'
  ];

  function rnd(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }

  function toHex(r, g, b) {
    return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function hexToRgb(hex) {
    return {
      r: parseInt(hex.slice(1,3), 16),
      g: parseInt(hex.slice(3,5), 16),
      b: parseInt(hex.slice(5,7), 16)
    };
  }

  function hslToHex(h, s, l) {
    s /= 100; l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return toHex(Math.round(f(0)*255), Math.round(f(8)*255), Math.round(f(4)*255));
  }

  function generateColor() {
    switch (mode) {
      case 'pastel': return toHex(rnd(160,240), rnd(160,240), rnd(160,240));
      case 'vivid':  return hslToHex(rnd(0,360), rnd(80,100), rnd(45,60));
      case 'dark':   return toHex(rnd(10,80), rnd(10,80), rnd(10,80));
      default:       return toHex(rnd(0,255), rnd(0,255), rnd(0,255));
    }
  }

  function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    return 0.2126*(r/255) + 0.7152*(g/255) + 0.0722*(b/255);
  }

  function pickName(hex) {
    const { r, g, b } = hexToRgb(hex);
    const idx = Math.floor((r + g + b) / 3 / (256 / colorNames.length));
    return colorNames[Math.min(idx, colorNames.length - 1)];
  }

  function apply(hex, push = true) {
    currentHex = hex;
    document.body.style.background = hex;

    const { r, g, b } = hexToRgb(hex);
    document.getElementById('hex-display').textContent = hex;
    document.getElementById('rgb-display').textContent = `rgb(${r}, ${g}, ${b})`;
    document.getElementById('color-name').textContent = pickName(hex);

    // Auto text contrast
    const bright = luminance(hex) > 0.45;
    const tc = bright ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.95)';
    const tcm = bright ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.65)';
    document.getElementById('hex-display').style.color = tc;
    document.getElementById('rgb-display').style.color = tcm;
    document.getElementById('color-name').style.color = tcm;
    document.getElementById('hint').style.color = tcm;

    if (push) {
      history = history.slice(0, histIdx + 1);
      history.push(hex);
      histIdx = history.length - 1;
    }
    addSwatch(hex);
  }

  function generate() { apply(generateColor()); }

  function addSwatch(hex) {
    const row = document.getElementById('palette-row');
    document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
    const existing = Array.from(row.children).find(s => s.dataset.hex === hex);
    if (existing) { existing.classList.add('active'); return; }
    if (row.children.length >= 10) row.removeChild(row.firstChild);
    const sw = document.createElement('div');
    sw.className = 'swatch active';
    sw.dataset.hex = hex;
    sw.style.background = hex;
    sw.title = hex;
    sw.onclick = () => apply(hex, false);
    row.appendChild(sw);
  }

  function copyHex() {
    navigator.clipboard.writeText(currentHex).catch(() => {});
    showToast('Copied ' + currentHex);
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 1800);
  }

  function setMode(m, btn) {
    mode = m;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    generate();
  }

  function toggleAuto() {
    const btn = document.getElementById('auto-btn');
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
      btn.textContent = 'Auto: OFF';
    } else {
      autoTimer = setInterval(generate, 1800);
      btn.textContent = 'Auto: ON';
      generate();
    }
  }

  document.addEventListener('keydown', e => {
    if (e.code === 'Space')       { e.preventDefault(); generate(); }
    if (e.code === 'ArrowLeft'  && histIdx > 0)                { histIdx--; apply(history[histIdx], false); }
    if (e.code === 'ArrowRight' && histIdx < history.length-1) { histIdx++; apply(history[histIdx], false); }
    if (e.code === 'KeyC')        copyHex();
  });

  // Init
  apply('#FF6B6B');

