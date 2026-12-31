// Bütün çizimler. Şişe uzayı: ağırlık merkezi (0,0), y aşağı, taban +0.3, tepe -0.7.
(function () {
  'use strict';
  const K = window.Kural, INK = '#2a1745', TAU = Math.PI * 2;

  function yol(c, pts) {               // [yarıEn, y] listesinden simetrik gövde
    c.beginPath(); c.moveTo(-pts[0][0], pts[0][1]);
    const sol = pts.map(p => [-p[0], p[1]]), sag = pts.map(p => [p[0], p[1]]).reverse(), h = sol.concat(sag);
    for (let i = 1; i < h.length - 1; i++) {
      const [x, y] = h[i], [nx, ny] = h[i + 1];
      c.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
    }
    c.lineTo(h[h.length - 1][0], h[h.length - 1][1]); c.closePath();
  }
  const boya = (c, f, w) => { c.fillStyle = f; c.fill(); if (w !== 0) { c.strokeStyle = INK; c.lineWidth = w || 0.032; c.lineJoin = 'round'; c.stroke(); } };
  const kutu = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const elips = (c, x, y, a, b, r) => { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); };

  const GOVDE = {
    su: [[0.08, -0.6], [0.08, -0.52], [0.19, -0.42], [0.19, -0.2], [0.17, -0.1], [0.19, 0], [0.19, 0.29], [0.17, 0.3]],
    kola: [[0.075, -0.62], [0.08, -0.48], [0.18, -0.3], [0.18, -0.1], [0.14, 0.02], [0.2, 0.14], [0.17, 0.3], [0.15, 0.3]],
    cam: [[0.065, -0.62], [0.065, -0.4], [0.08, -0.3], [0.19, -0.2], [0.19, 0], [0.19, 0.3], [0.16, 0.3]],
    sut: [[0.11, -0.6], [0.11, -0.46], [0.2, -0.3], [0.2, -0.1], [0.2, 0.3], [0.17, 0.3]],
    termos: [[0.17, -0.5], [0.19, -0.44], [0.19, -0.2], [0.19, 0.3], [0.16, 0.3]],
    iksir: [[0.07, -0.6], [0.07, -0.38], [0.1, -0.3], [0.25, -0.18], [0.26, 0.12], [0.19, 0.3], [0.13, 0.3]]
  };
  function govde(c, id) {
    const g = GOVDE[id];
    const ic = f => { c.save(); yol(c, g); c.clip(); f(); c.restore(); };
    const kapak = (r, w, y, h) => { kutu(c, -w, y, w * 2, h, 0.025); boya(c, r); };
    if (id === 'su') {
      yol(c, g); boya(c, '#d9f4ff', 0);
      ic(() => { c.fillStyle = '#52c5f5'; c.fillRect(-0.3, -0.12, 0.6, 0.5); c.fillStyle = '#1b86d6'; c.fillRect(-0.3, 0.13, 0.6, 0.1); c.fillStyle = '#fff9'; c.fillRect(-0.14, -0.4, 0.05, 0.7); });
      yol(c, g); boya(c, 'transparent'); kapak('#1b6fe0', 0.1, -0.7, 0.12);
    } else if (id === 'kola') {
      yol(c, g); boya(c, '#5a2114', 0);
      ic(() => { c.fillStyle = '#e8242f'; c.fillRect(-0.3, 0.1, 0.6, 0.13); c.strokeStyle = '#fff'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.2, 0.18); c.quadraticCurveTo(-0.07, 0.1, 0, 0.165); c.quadraticCurveTo(0.08, 0.23, 0.2, 0.14); c.stroke(); c.fillStyle = '#ffffff40'; c.fillRect(-0.13, -0.5, 0.045, 0.9); });
      yol(c, g); boya(c, 'transparent'); kapak('#e8242f', 0.1, -0.7, 0.1);
    } else if (id === 'cam') {
      yol(c, g); boya(c, '#1fa05a', 0);
      ic(() => { c.fillStyle = '#fff3d6'; c.fillRect(-0.3, 0.1, 0.6, 0.13); c.fillStyle = '#ffffff59'; c.fillRect(-0.14, -0.6, 0.04, 0.95); });
      yol(c, g); boya(c, 'transparent'); kapak('#d79a55', 0.055, -0.7, 0.1);
    } else if (id === 'sut') {
      yol(c, g); boya(c, '#fffdf5', 0);
      ic(() => { c.fillStyle = INK; elips(c, -0.17, 0.17, 0.09, 0.07, 0.4); c.fill(); elips(c, 0.17, -0.24, 0.08, 0.09, 0.2); c.fill(); elips(c, 0.12, 0.28, 0.07, 0.05); c.fill(); });
      yol(c, g); boya(c, 'transparent'); kapak('#ff7bac', 0.13, -0.7, 0.13);
    } else if (id === 'termos') {
      yol(c, g); boya(c, '#ff6b3d', 0);
      ic(() => { c.fillStyle = '#ffd23f'; c.fillRect(-0.3, 0.12, 0.6, 0.06); c.fillStyle = '#17b3a6'; c.fillRect(-0.3, 0.18, 0.6, 0.06); c.fillStyle = '#ffffff66'; c.fillRect(-0.14, -0.5, 0.045, 0.9); });
      yol(c, g); boya(c, 'transparent'); kapak('#cfd6e4', 0.15, -0.7, 0.21);
    } else {
      yol(c, g); boya(c, '#ecd9ff', 0);
      ic(() => { c.fillStyle = '#a03df0'; c.fillRect(-0.3, -0.16, 0.6, 0.5); c.fillStyle = '#e29bff'; [[-0.13, 0.17, 0.03], [0.12, 0.2, 0.04], [0.02, 0.23, 0.022], [0.16, -0.1, 0.025]].forEach(b => { elips(c, b[0], b[1], b[2], b[2]); c.fill(); }); c.fillStyle = '#fff8'; elips(c, -0.17, -0.06, 0.025, 0.08, 0.2); c.fill(); });
      yol(c, g); boya(c, 'transparent'); kapak('#d79a55', 0.075, -0.7, 0.12);
    }
  }

  function yuz(c, tip, kostum) {
    const y = -0.07;
    if (kostum !== 'gozluk') for (const s of [-1, 1]) {
      const x = s * 0.075;
      if (kostum === 'korsan' && s > 0) { elips(c, x, y, 0.05, 0.05); boya(c, INK, 0); c.strokeStyle = INK; c.lineWidth = 0.02; c.beginPath(); c.moveTo(-0.17, y - 0.09); c.lineTo(0.18, y + 0.01); c.stroke(); continue; }
      if (tip === 'bas') { c.strokeStyle = INK; c.lineWidth = 0.026; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 0.03, y - 0.03); c.lineTo(x + 0.03, y + 0.03); c.moveTo(x + 0.03, y - 0.03); c.lineTo(x - 0.03, y + 0.03); c.stroke(); continue; }
      const b = tip === 'ucus' ? 0.062 : 0.05;
      elips(c, x, y, b, b * 1.15); boya(c, '#fff', 0.02);
      elips(c, x + 0.008, y + 0.008, tip === 'ucus' ? 0.018 : 0.027, tip === 'ucus' ? 0.018 : 0.032); boya(c, INK, 0);
    }
    c.strokeStyle = INK; c.lineWidth = 0.024; c.lineCap = 'round'; c.beginPath();
    if (tip === 'ucus') { elips(c, 0, y + 0.105, 0.025, 0.035); boya(c, '#a11d3a', 0.018); }
    else if (tip === 'mutlu') { c.arc(0, y + 0.06, 0.06, 0, Math.PI); c.closePath(); boya(c, '#a11d3a', 0.02); }
    else if (tip === 'bas') { c.arc(0, y + 0.13, 0.04, Math.PI, 0); c.stroke(); }
    else { c.arc(0, y + 0.055, 0.045, 0.2, Math.PI - 0.2); c.stroke(); }
  }

  function kostumArka(c, id, sal) {
    if (id !== 'pelerin') return;
    c.beginPath(); c.moveTo(-0.1, -0.36); c.lineTo(0.1, -0.36);
    c.quadraticCurveTo(0.26, -0.05, 0.36 + sal, 0.24); c.lineTo(0.18, 0.18); c.lineTo(0, 0.26); c.lineTo(-0.18, 0.18); c.lineTo(-0.36 + sal, 0.24);
    c.quadraticCurveTo(-0.26, -0.05, -0.1, -0.36); c.closePath(); boya(c, '#e8242f');
  }
  function kostumOn(c, id) {
    if (id === 'gozluk') {
      for (const s of [-1, 1]) { kutu(c, s * 0.09 - 0.08, -0.125, 0.16, 0.105, 0.035); boya(c, INK, 0.02); c.strokeStyle = '#fff'; c.lineWidth = 0.018; c.beginPath(); c.moveTo(s * 0.09 - 0.045, -0.055); c.lineTo(s * 0.09 - 0.01, -0.1); c.stroke(); }
    } else if (id === 'atki') {
      kutu(c, -0.17, -0.38, 0.34, 0.11, 0.05); boya(c, '#17b3a6'); kutu(c, 0.04, -0.31, 0.11, 0.25, 0.03); boya(c, '#17b3a6');
      c.fillStyle = '#fff'; c.fillRect(0.057, -0.17, 0.076, 0.035); c.fillRect(-0.07, -0.364, 0.035, 0.078);
    } else if (id === 'biyik') {
      c.beginPath(); c.moveTo(0, -0.02); c.bezierCurveTo(0.08, -0.05, 0.12, 0.05, 0.2, -0.04); c.bezierCurveTo(0.18, 0.09, 0.05, 0.08, 0, 0.03); c.bezierCurveTo(-0.05, 0.08, -0.18, 0.09, -0.2, -0.04); c.bezierCurveTo(-0.12, 0.05, -0.08, -0.05, 0, -0.02); boya(c, '#4a2412', 0.015);
    } else if (id === 'sapka') {
      kutu(c, -0.13, -0.98, 0.26, 0.3, 0.02); boya(c, '#3b2a63'); c.fillStyle = '#ff4d4d'; c.fillRect(-0.115, -0.78, 0.23, 0.06); kutu(c, -0.22, -0.72, 0.44, 0.055, 0.027); boya(c, '#3b2a63');
    } else if (id === 'fes') {
      c.beginPath(); c.moveTo(-0.15, -0.66); c.lineTo(-0.11, -0.9); c.lineTo(0.11, -0.9); c.lineTo(0.15, -0.66); c.closePath(); boya(c, '#d3202c');
      c.strokeStyle = INK; c.lineWidth = 0.025; c.beginPath(); c.moveTo(0, -0.9); c.quadraticCurveTo(0.17, -0.93, 0.17, -0.8); c.stroke(); kutu(c, 0.145, -0.81, 0.05, 0.1, 0.015); boya(c, '#ffd23f', 0.018);
    } else if (id === 'korsan') {
      c.beginPath(); c.moveTo(-0.27, -0.68); c.quadraticCurveTo(-0.2, -0.78, -0.13, -0.86); c.quadraticCurveTo(0, -0.99, 0.13, -0.86); c.quadraticCurveTo(0.2, -0.78, 0.27, -0.68); c.quadraticCurveTo(0, -0.6, -0.27, -0.68); boya(c, '#322255');
      elips(c, 0, -0.79, 0.045, 0.045); boya(c, '#fff', 0); c.strokeStyle = '#fff'; c.lineWidth = 0.022; c.beginPath(); c.moveTo(-0.07, -0.71); c.lineTo(0.07, -0.75); c.moveTo(0.07, -0.71); c.lineTo(-0.07, -0.75); c.stroke();
    } else if (id === 'tac') {
      c.beginPath(); c.moveTo(-0.16, -0.66); c.lineTo(-0.19, -0.9); c.lineTo(-0.08, -0.79); c.lineTo(0, -0.94); c.lineTo(0.08, -0.79); c.lineTo(0.19, -0.9); c.lineTo(0.16, -0.66); c.closePath(); boya(c, '#ffc414');
      [['#ff4d4d', 0], ['#17b3a6', -0.09], ['#17b3a6', 0.09]].forEach(([r, x]) => { elips(c, x, -0.715, 0.024, 0.024); boya(c, r, 0.014); });
    }
  }

  function sise(c, px, py, aci, olcek, gorunum, tip, t) {
    c.save(); c.translate(px, py); c.rotate(-aci); c.scale(olcek, olcek);
    kostumArka(c, gorunum.kostum, Math.sin((t || 0) * 5) * 0.04);
    govde(c, gorunum.sise); yuz(c, tip || 'normal', gorunum.kostum); kostumOn(c, gorunum.kostum);
    c.restore();
  }

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function ara(renkler, k) {
    const x = Math.max(0, Math.min(0.9999, k)) * (renkler.length - 1), i = Math.floor(x), a = hex(renkler[i]), b = hex(renkler[i + 1]);
    return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * (x - i))).join()})`;
  }

  // v: {W,H,s,ox,oy}; k: 0 gündüz, 0.5 gün batımı, 1 gece
  function sahne(c, v, k, t, ruzgar) {
    const { W, H, s } = v, X = x => v.ox + x * s, Y = y => v.oy - y * s;
    const ufuk = Y(-0.75), yer = Y(K.ZEMIN), gx = W * 0.72, gy = ufuk - s * lerp(3.9, 0.9, k);
    c.fillStyle = ara(['#ffd23f', '#ff8a5c', '#43257f'], k); c.fillRect(0, 0, W, ufuk + 2);
    c.fillStyle = ara(['#ffdf6e', '#ffa06b', '#50308f'], k);
    const R = W + H;
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.03; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(a) * R, gy + Math.sin(a) * R); c.lineTo(gx + Math.cos(a + 0.26) * R, gy + Math.sin(a + 0.26) * R); c.fill(); }
    elips(c, gx, gy, s * 0.55, s * 0.55); c.fillStyle = ara(['#fffbe0', '#fff0c2', '#fff6cf'], k); c.fill();
    if (k > 0.6) { c.globalAlpha = (k - 0.6) * 2.5; c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const x = (i * 197.3) % W, y = (i * 91.7) % ufuk; elips(c, x, y, 1.6, 1.6); c.fill(); } c.globalAlpha = 1; }
    c.fillStyle = ara(['#ffffff', '#ffd9c2', '#7b5cc0'], k);
    for (let i = 0; i < 4; i++) {
      const w = W + s * 4, x = ((i * w / 4 + t * s * (0.06 + ruzgar * 0.5)) % w + w) % w - s * 2, y = ufuk - s * (2 + (i * 1.37) % 2.6);
      elips(c, x, y, s * 0.6, s * 0.17); c.fill(); elips(c, x - s * 0.15, y - s * 0.14, s * 0.28, s * 0.22); c.fill(); elips(c, x + s * 0.2, y - s * 0.09, s * 0.2, s * 0.16); c.fill();
    }
    c.fillStyle = ara(['#5cbf6a', '#b5587a', '#33206b'], k);  // uzak adalar
    [[0.12, 1.7, 0.75], [0.36, 1.2, 0.4], [0.93, 2, 0.6]].forEach(([x, a, b]) => { c.beginPath(); c.ellipse(W * x, ufuk, s * a, s * b, 0, Math.PI, 0); c.fill(); });
    c.fillStyle = ara(['#17b3a6', '#8a3f8f', '#1d1650'], k); c.fillRect(0, ufuk, W, H - ufuk);
    c.strokeStyle = ara(['#7fe3d8', '#ffb08a', '#5a48a8'], k); c.lineWidth = Math.max(2, s * 0.03); c.lineCap = 'round';
    for (let r = 0; r < 4; r++) for (let x = (r % 2) * s * 0.7 + ((t * s * 0.12) % (s * 1.4)) - s * 1.4; x < W; x += s * 1.4) { const y = ufuk + s * (0.16 + r * 0.22); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.13, y - s * 0.07, x + s * 0.26, y); c.stroke(); }
    // iskele
    c.fillStyle = ara(['#e08a4a', '#b8574f', '#4b2a66'], k); c.fillRect(0, yer - s * 0.14, W, H);
    c.fillStyle = ara(['#c46f35', '#97423f', '#3a1f55'], k); c.fillRect(0, yer + s * 0.32, W, H);
    c.strokeStyle = INK; c.lineWidth = Math.max(2, s * 0.03); c.beginPath(); c.moveTo(0, yer - s * 0.14); c.lineTo(W, yer - s * 0.14); c.moveTo(0, yer + s * 0.32); c.lineTo(W, yer + s * 0.32);
    for (let x = v.ox % s - s; x < W + s; x += s) { c.moveTo(x, yer - s * 0.14); c.lineTo(x - s * 0.12, yer + s * 0.32); } c.stroke();
    // rüzgâr bayrağı
    const fx = X(-0.75), fy = Y(1.55), yon = ruzgar < 0 ? -1 : 1, g = 0.18 + Math.min(1, Math.abs(ruzgar)) * 0.6, d = Math.sin(t * (3 + Math.abs(ruzgar) * 9)) * 0.05;
    c.lineWidth = s * 0.055; c.strokeStyle = INK; c.beginPath(); c.moveTo(fx, yer); c.lineTo(fx, fy - s * 0.08); c.stroke();
    c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + yon * g * s * 0.5, fy + s * (0.02 + d), fx + yon * g * s, fy + s * (0.2 + (0.78 - g) * 0.35 + d)); c.lineTo(fx, fy + s * 0.38); c.closePath(); c.fillStyle = '#ff4d4d'; c.fill(); c.lineWidth = s * 0.03; c.stroke();
    if (ruzgar) { c.strokeStyle = '#ffffffb0'; c.lineWidth = s * 0.025; for (let i = 0; i < 6; i++) { const L = W + s * 2, x = ((i * L / 6 + t * ruzgar * s * 3) % L + L) % L - s, y = Y(0.6 + (i * 0.83) % 2.9); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.3, y - s * 0.09, x + s * 0.65, y); c.stroke(); } }
    // fırlatma sandığı
    const w = K.TABLA * s, sx = X(0) - w / 2, sy = Y(0), sh = yer - sy + s * 0.05;
    kutu(c, sx, sy, w, sh, s * 0.04); c.fillStyle = '#d98a3d'; c.fill(); c.lineWidth = s * 0.035; c.strokeStyle = INK; c.stroke();
    c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(sx, sy + sh * i / 4); c.lineTo(sx + w, sy + sh * i / 4); } c.stroke();
    c.fillStyle = '#f2b263'; for (const x of [0, w - s * 0.16]) { c.fillRect(sx + x, sy, s * 0.16, sh); c.strokeRect(sx + x, sy, s * 0.16, sh); }
  }
  const lerp = (a, b, k) => a + (b - a) * k;

  function masa(c, v, x, w) {
    const { s } = v, X = v.ox + x * s, y = v.oy, yer = v.oy - K.ZEMIN * s, W = w * s, h = s * 0.36, n = Math.max(6, Math.round(w / 0.19)), d = W / n;
    c.lineWidth = s * 0.035; c.strokeStyle = INK; c.lineJoin = 'round';
    kutu(c, X - s * 0.09, y, s * 0.18, yer - y, 0); c.fillStyle = '#f2b263'; c.fill(); c.stroke();
    kutu(c, X - s * 0.42, yer - s * 0.1, s * 0.84, s * 0.14, s * 0.05); c.fillStyle = '#d98a3d'; c.fill(); c.stroke();
    c.save(); c.beginPath(); c.moveTo(X - W / 2, y); c.lineTo(X + W / 2, y); c.lineTo(X + W / 2, y + h - d / 2);
    for (let i = n - 1; i >= 0; i--) c.arc(X - W / 2 + (i + 0.5) * d, y + h - d / 2, d / 2, 0, Math.PI);
    c.closePath(); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff4d4d';
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) c.fillRect(X - W / 2 + i * d, y + j * h / 3, d, h / 3);
    c.restore(); c.stroke(); c.restore();
  }

  // Düz renkli çizgi film alevi: aynı damlalar üç kat üst üste.
  const ALEV = { 2: ['#ff4b1f', '#ff9d1c', '#ffe75e'], 3: ['#1f4bff', '#27b4ff', '#d8fbff'] };
  function alev(c, v, parca, kat) {
    ALEV[kat].forEach((r, i) => { c.fillStyle = r; for (const p of parca) { const b = p.r * p.o * v.s * [1, 0.68, 0.36][i]; if (b < 0.5) continue; const x = v.ox + p.x * v.s, y = v.oy - p.y * v.s; c.beginPath(); c.moveTo(x, y - b * 1.9); c.quadraticCurveTo(x + b * 1.1, y - b * 0.4, x + b, y); c.arc(x, y, b, 0, Math.PI); c.quadraticCurveTo(x - b * 1.1, y - b * 0.4, x, y - b * 1.9); c.fill(); } });
  }
  window.Cizim = { sise, sahne, masa, alev, INK };
})();
