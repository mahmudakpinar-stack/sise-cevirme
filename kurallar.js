// Oyunun kuralları ve fiziği. Ekrana dokunmaz; tarayıcıda window.Kural, Node'da module.exports olur.
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  // Dünya birimi: şişe boyu 1. y yukarı doğru artar, masa ve fırlatma tablası üstü y=0.
  const B = { hw: 0.19, alt: 0.3, ust: 0.7 };       // ağırlık merkezinden yarı en, alt, üst
  const G = 14, VY = 8.5, VX = 5, SPIN = 5.05, I = 0.085, ZEMIN = -1.7, TABLA = 1.1;
  const DT = 1 / 480, KARE = 16;                      // her 16 adımda bir kare: saniyede 30
  const ATIS = 10;

  function rnd(seed) {
    let t = (seed + 0x6d2b79f5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const lerp = (a, b, k) => a + (b - a) * k;

  // r: oyuncunun kaçıncı atışı (0'dan başlar). İki oyuncu aynı r ve seed ile aynı masayı görür.
  function level(r, seed) {
    const k = Math.min(r, 9) / 9;
    const amp = r < 4 ? 0 : lerp(0.12, 0.42, Math.min(r - 4, 5) / 5);
    const guc = r < 7 ? 0 : lerp(0.35, 0.9, Math.min(r - 7, 3) / 3);
    return {
      w: lerp(2.1, 1.15, k),
      d: lerp(2.5, 3.5, k) + (rnd(seed * 31 + r) - 0.5) * 0.3,
      amp, hiz: 1.5,
      wind: guc * (rnd(seed * 17 + r * 7) < 0.5 ? -1 : 1)
    };
  }
  const tableX = (l, t) => l.d + l.amp * Math.sin(l.hiz * t);
  const tableV = (l, t) => l.amp * l.hiz * Math.cos(l.hiz * t);
  const norm = a => a - TAU * Math.round(a / TAU);

  // shot: {p: savurma gücü (1 = ideal civarı), dx: yatay/dikey oranı}
  // hizli: yalnızca tutup tutmadığı gerekiyorsa kareleri tutmaz, düşünce bırakır.
  function simulate(l, shot, t0, hizli) {
    const p = Math.max(0.1, Math.min(2.2, shot.p));
    const s = { x: 0, y: B.alt, a: 0, vx: VX * Math.max(-1.5, Math.min(1.5, shot.dx)), vy: VY * (0.7 + 0.3 * p), w: SPIN };
    const frames = [];
    let dur = 0, yer = 0, masa = false, vurus = -1, ok = false;
    const N = Math.round(6 / DT);

    function push(px, py, nx, ny, pen, sv) {
      const rx = px - s.x, ry = py - s.y;
      const vx = s.vx - s.w * ry - sv, vy = s.vy + s.w * rx;
      const vn = vx * nx + vy * ny;
      s.x += nx * pen * 0.25; s.y += ny * pen * 0.25;
      if (vn >= 0) return;
      const rn = rx * ny - ry * nx, e = vn < -1.5 ? 0.12 : 0;
      const j = -(1 + e) * vn / (1 + rn * rn / I);
      const tx = -ny, ty = nx, rt = rx * ty - ry * tx, vt = vx * tx + vy * ty;
      const f = Math.max(-0.5 * j, Math.min(0.5 * j, -vt / (1 + rt * rt / I)));
      const ix = j * nx + f * tx, iy = j * ny + f * ty;
      s.vx += ix; s.vy += iy; s.w += (rx * iy - ry * ix) / I;
    }

    for (let i = 0; i <= N; i++) {
      const t = t0 + i * DT, tx = tableX(l, t), tv = tableV(l, t);
      if (!hizli && i % KARE === 0) frames.push([+s.x.toFixed(3), +s.y.toFixed(3), +s.a.toFixed(3), +tx.toFixed(3)]);
      s.vy -= G * DT;
      if (vurus < 0) s.vx += l.wind * DT;
      s.x += s.vx * DT; s.y += s.vy * DT; s.a += s.w * DT;

      if (s.y > 0.78) { dur = 0; continue; }   // hiçbir yere değemez
      if (hizli && s.y < -0.4) return { ok: false };

      let temas = false, c = Math.cos(s.a), n = Math.sin(s.a), hedef = false;
      const kose = [[-B.hw, -B.alt], [B.hw, -B.alt], [-B.hw * 0.6, B.ust], [B.hw * 0.6, B.ust]];
      for (let q = 0; q < 2; q++) {
        const mx = q ? tx : 0, hw = (q ? l.w : TABLA) / 2, sv = q ? tv : 0;
        for (const [kx, ky] of kose) {
          const wx = s.x + kx * c - ky * n, wy = s.y + kx * n + ky * c;
          if (wy < 0 && wy > -0.16 && Math.abs(wx - mx) < hw) { push(wx, wy, 0, 1, -wy, sv); temas = true; if (q) hedef = true; }
        }
        for (const e of [-1, 1]) {             // masa köşesi şişenin gövdesine girdiyse
          const ex = mx + e * hw, dx = ex - s.x, dy = -s.y;
          const lx = dx * c + dy * n, ly = -dx * n + dy * c;
          if (Math.abs(lx) < B.hw && ly > -B.alt && ly < B.ust) {
            const yan = B.hw - Math.abs(lx), alt = ly + B.alt, ust = B.ust - ly, m = Math.min(yan, alt, ust);
            const ln = m === yan ? [lx > 0 ? -1 : 1, 0] : m === alt ? [0, 1] : [0, -1];
            push(ex, 0, ln[0] * c - ln[1] * n, ln[0] * n + ln[1] * c, m, sv);
            temas = true; if (q) hedef = true;
          }
        }
      }
      for (const [kx, ky] of kose) {
        const wx = s.x + kx * c - ky * n, wy = s.y + kx * n + ky * c;
        if (wy < ZEMIN) { push(wx, wy, 0, 1, ZEMIN - wy, 0); temas = true; yer++; }
      }
      if (temas) {
        if (vurus < 0) vurus = i * DT;
        s.w *= Math.exp(-11 * DT);              // içindeki su dönüşü yutar
        masa = hedef;
        const sv = hedef ? tv : 0;
        dur = Math.abs(s.vx - sv) < 0.09 && Math.abs(s.vy) < 0.09 && Math.abs(s.w) < 0.15 ? dur + 1 : 0;
      }
      if (dur > 0.22 / DT) { ok = masa && !yer && Math.abs(norm(s.a)) < 0.1; break; }
    }
    if (hizli) return { ok };
    const fark = s.x - tableX(l, t0 + (frames.length - 1) * KARE * DT);
    const neden = ok ? 'dik' : Math.abs(fark) <= l.w / 2 && !yer ? 'devrildi' : fark < 0 ? 'kisa' : 'uzun';
    return { frames, ok, neden, vurus: vurus < 0 ? 0 : +vurus.toFixed(3) };
  }

  // Başarılı atışların en geniş bölgesinin ortasını bulur. oran: denenen atışların ne kadarı tuttu.
  function solve(l, t0) {
    const P = 21, D = 15, ok = [], orta = l.d / 1.2 / VX;
    const at = (i, j) => ({ p: 0.5 + i * 0.05, dx: orta + (j - 7) * 0.03 });
    let say = 0;
    for (let i = 0; i < P; i++) for (let j = 0; j < D; j++) { const o = simulate(l, at(i, j), t0, true).ok; ok.push(o); say += o; }
    let best = null, bs = -1;
    for (let i = 0; i < P; i++) for (let j = 0; j < D; j++) {
      if (!ok[i * D + j]) continue;
      let sc = 0;
      for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++)
        if (ok[(i + a) * D + j + b] && i + a >= 0 && j + b >= 0 && j + b < D) sc += 1 / (1 + a * a + b * b);
      if (sc > bs) { bs = sc; best = at(i, j); }
    }
    return { shot: best || at(10, 7), oran: say / (P * D), bulundu: !!best };
  }

  const SAPMA = { kolay: 0.26, orta: 0.15, zor: 0.075 };
  function aiShot(l, t0, zorluk, rng) {
    const g = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(TAU * rng());
    const { shot } = solve(l, t0), k = SAPMA[zorluk];
    return { p: shot.p + g() * k, dx: shot.dx + g() * k * 0.45 };
  }

  const carpan = seri => seri >= 5 ? 3 : seri >= 3 ? 2 : 1;
  const createMatch = (seed, ilk) => ({ seed, ilk, sira: ilk, atis: [0, 0], puan: [0, 0], seri: [0, 0], bitti: false, kazanan: -1 });
  function applyResult(m, ok) {
    const k = m.sira;
    m.atis[k]++;
    m.seri[k] = ok ? m.seri[k] + 1 : 0;
    const puan = ok ? 10 * carpan(m.seri[k]) : 0;
    m.puan[k] += puan;
    m.sira = 1 - k;
    if (m.atis[0] === m.atis[1] && m.atis[0] >= ATIS && m.puan[0] !== m.puan[1]) {
      m.bitti = true; m.kazanan = m.puan[0] > m.puan[1] ? 0 : 1;
    }
    return { oyuncu: k, puan, seri: m.seri[k], carpan: carpan(m.seri[k]) };
  }

  const SISELER = [
    { id: 'su', ad: 'Su şişesi', fiyat: 0 }, { id: 'kola', ad: 'Kola', fiyat: 100 },
    { id: 'cam', ad: 'Cam şişe', fiyat: 200 }, { id: 'sut', ad: 'Süt', fiyat: 350 },
    { id: 'termos', ad: 'Termos', fiyat: 500 }, { id: 'iksir', ad: 'İksir', fiyat: 900 }];
  const KOSTUMLER = [
    { id: 'gozluk', ad: 'Güneş gözlüğü', fiyat: 60 }, { id: 'atki', ad: 'Atkı', fiyat: 100 },
    { id: 'biyik', ad: 'Bıyık', fiyat: 140 }, { id: 'sapka', ad: 'Silindir şapka', fiyat: 220 },
    { id: 'fes', ad: 'Fes', fiyat: 280 }, { id: 'pelerin', ad: 'Pelerin', fiyat: 400 },
    { id: 'korsan', ad: 'Korsan', fiyat: 550 }, { id: 'tac', ad: 'Taç', fiyat: 1000 }];
  const urun = id => SISELER.concat(KOSTUMLER).find(u => u.id === id);
  const var_ = (liste, id) => liste.some(u => u.id === id);
  const adTemiz = a => (typeof a === 'string' ? a : '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 12);

  function cleanSave(r) {
    r = r && typeof r === 'object' ? r : {};
    const alinan = Array.isArray(r.alinan) ? [...new Set(r.alinan.filter(i => typeof i === 'string' && urun(i)))] : [];
    if (!alinan.includes('su')) alinan.unshift('su');
    return {
      puan: Number.isFinite(r.puan) && r.puan > 0 ? Math.floor(r.puan) : 0, alinan,
      sise: var_(SISELER, r.sise) && alinan.includes(r.sise) ? r.sise : 'su',
      kostum: var_(KOSTUMLER, r.kostum) && alinan.includes(r.kostum) ? r.kostum : null,
      ad: adTemiz(r.ad), ses: r.ses !== false
    };
  }
  function buy(s, id) {
    const u = urun(id);
    if (!u || s.alinan.includes(id) || s.puan < u.fiyat) return false;
    s.puan -= u.fiyat; s.alinan.push(id); equip(s, id);
    return true;
  }
  function equip(s, id) {
    if (!s.alinan.includes(id)) return false;
    if (var_(SISELER, id)) s.sise = id; else s.kostum = s.kostum === id ? null : id;
    return true;
  }

  // Ağdan gelenler güvenilmezdir: bilinen biçime uymuyorsa null.
  function cleanThrow(m) {
    if (!m || typeof m.ok !== 'boolean' || !Array.isArray(m.frames) || m.frames.length < 2 || m.frames.length > 200) return null;
    if (!m.frames.every(f => Array.isArray(f) && f.length === 4 && f.every(v => Number.isFinite(v) && Math.abs(v) < 100))) return null;
    return {
      frames: m.frames, ok: m.ok, vurus: Number.isFinite(m.vurus) ? m.vurus : 0,
      neden: ['dik', 'devrildi', 'kisa', 'uzun'].includes(m.neden) ? m.neden : 'devrildi'
    };
  }
  function cleanLook(m) {
    m = m || {};
    return { ad: adTemiz(m.ad) || 'Rakip', sise: var_(SISELER, m.sise) ? m.sise : 'su', kostum: var_(KOSTUMLER, m.kostum) ? m.kostum : null };
  }

  const K = { B, ZEMIN, TABLA, ATIS, FPS: 30, SISELER, KOSTUMLER, level, tableX, simulate, solve, aiShot, carpan, createMatch, applyResult, urun, cleanSave, buy, equip, cleanThrow, cleanLook, adTemiz };
  if (typeof module !== 'undefined') module.exports = K; else root.Kural = K;
})(typeof window !== 'undefined' ? window : globalThis);
