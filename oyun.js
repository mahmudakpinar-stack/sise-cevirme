// Oyun akışı: menü, sıra, savurma, market, ses ve çevrim içi maç.
(function () {
  'use strict';
  const K = window.Kural, C = window.Cizim, Ag = window.Ag, $ = id => document.getElementById(id);
  const cv = $('sahne'), c = cv.getContext('2d'), az = matchMedia('(prefers-reduced-motion: reduce)');
  const simdi = () => performance.now() / 1000;

  // ---- kayıt
  const ANAHTAR = 'sise-cevirme-1';
  let kayit;
  try { kayit = K.cleanSave(JSON.parse(localStorage.getItem(ANAHTAR))); } catch { kayit = K.cleanSave(null); }
  function kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch { /* gizli pencere: bu oturumda kalır */ } $('puan').textContent = $('puan2').textContent = kayit.puan; }
  const benimGorunum = () => ({ ad: kayit.ad || 'Sen', sise: kayit.sise, kostum: kayit.kostum });

  // ---- ses
  let ac = null;
  function ton(f, sure, tip, g, f2, gec) {
    if (!kayit.ses || !ac) return;
    const t = ac.currentTime + (gec || 0), o = ac.createOscillator(), v = ac.createGain();
    o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure);
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.001, t + sure);
    o.connect(v).connect(ac.destination); o.start(t); o.stop(t + sure);
  }
  const SES = {
    firlat: () => ton(260, 0.28, 'triangle', 0.2, 900), vur: () => { ton(170, 0.12, 'square', 0.12, 70); ton(1500, 0.07, 'sine', 0.12); },
    dik: () => [523, 659, 784].forEach((f, i) => ton(f, 0.16, 'triangle', 0.22, 0, i * 0.08)), alev: () => { ton(120, 0.6, 'sawtooth', 0.13, 700); [784, 988, 1319].forEach((f, i) => ton(f, 0.2, 'triangle', 0.2, 0, 0.1 + i * 0.08)); },
    dus: () => ton(300, 0.4, 'triangle', 0.2, 90), al: () => [880, 1175].forEach((f, i) => ton(f, 0.14, 'square', 0.08, 0, i * 0.09)),
    kazan: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => ton(f, 0.2, 'triangle', 0.24, 0, i * 0.12)), kaybet: () => [392, 330, 262].forEach((f, i) => ton(f, 0.3, 'triangle', 0.2, 0, i * 0.2))
  };
  addEventListener('pointerdown', () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { /* ses yok */ } }, true);
  const sesYaz = () => { $('ses').textContent = kayit.ses ? 'Ses açık' : 'Ses kapalı'; $('ses').setAttribute('aria-pressed', kayit.ses); };
  $('ses').onclick = () => { kayit.ses = !kayit.ses; kaydet(); sesYaz(); };

  // ---- durum
  // faz: menu | nisan | ucus | bekle | son
  let faz = 'menu', mac = null, mod = '', ben = 0, kisi = [], zorluk = 'orta', lv = K.level(0, 1), bas = simdi(), anim = null, zaman = 0;
  let aiPlan = null, kuyruk = [], tut = null, parca = [], gece = 0, kayma = 0, ilkKim = 0, tekrarBen = false, tekrarO = false, kurucu = false;
  const T = () => simdi() - bas;
  const el = () => mod === 'yerel' || (mac && mac.sira === ben);     // bu cihazdaki kişi mi atıyor?

  // ---- görünüm alanı
  const v = { W: 0, H: 0, s: 1, ox: 0, oy: 0 };
  function olcu() {
    const d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    c.setTransform(d, 0, 0, d, 0, 0);
    let sol = 0, ust = 84, alt = H - 66;
    if (faz === 'menu') { const r = $('menu').getBoundingClientRect(); if (r.left + r.width / 2 < W * 0.4) { sol = r.right; ust = 40; alt = H; } else { alt = r.top; ust = 50; } }
    const aw = W - sol, ah = Math.max(120, alt - ust);
    v.W = W; v.H = H; v.s = Math.min(aw / 5.9, ah / 5.5); v.ox = sol + (aw - 5.9 * v.s) / 2 + 0.98 * v.s;
    v.oy = alt - 2.05 * v.s - Math.max(0, ah - 5.5 * v.s) * 0.35;
  }

  let haberSon = 0;
  function haber(a, b, sure = 1.7) { const h = $('haber'); h.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; h.append(s); } h.classList.add('acik'); haberSon = simdi() + sure; }

  // ---- maç
  function basla(m, oyuncular, benim, seed, ilk) {
    mod = m; kisi = oyuncular; ben = benim; mac = K.createMatch(seed, ilk); ilkKim = ilk; bas = simdi(); parca = []; kuyruk = []; anim = null;
    tekrarBen = tekrarO = false; $('guc').querySelector('b').hidden = true;
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    $('menu').hidden = $('ust').hidden = true; $('hud').hidden = $('alt').hidden = false;
    kisi.forEach((k, i) => { $('k' + i).querySelector('.ad').textContent = k.ad; onizle($('k' + i).querySelector('canvas'), k); });
    sira();
  }
  function sira() {
    const eski = faz === 'bekle' ? masaX : null;
    lv = K.level(mac.atis[mac.sira], mac.seed); faz = 'nisan'; tut = null; anim = null; zaman = simdi() + 0.45;
    kayma = eski === null ? 0 : eski - K.tableX(lv, T());
    if (mod === 'ai' && mac.sira !== ben) aiPlan = { t: 0 }; else aiPlan = null;
    if (mod === 'yerel' || mac.sira === ben) haber(mod === 'yerel' ? `Sıra: ${kisi[mac.sira].ad}` : 'Senin sıran', mac.atis[mac.sira] === 0 ? 'Şişeyi tut, ok yönünde hızla savur' : '', 1.5);
    else haber(`${kisi[mac.sira].ad} atıyor`, '', 1.2);
    hud();
  }
  function hud() {
    [0, 1].forEach(i => {
      const k = $('k' + i), x = K.carpan(mac.seri[i]), e = k.querySelector('em');
      k.classList.toggle('sira', mac.sira === i && !mac.bitti); k.querySelector('.skor').textContent = mac.puan[i];
      e.textContent = x > 1 ? `Alev x${x}` : ''; e.classList.toggle('mavi', x === 3);
    });
    const n = mac.atis[mac.sira] + 1;
    $('tur').querySelector('b').textContent = mac.bitti ? 'Bitti' : n > K.ATIS ? 'Uzatma' : `Atış ${n}/${K.ATIS}`;
    $('tur').querySelector('span').textContent = lv.wind ? `Rüzgâr ${lv.wind > 0 ? 'sağa' : 'sola'}` : lv.amp ? 'Masa kayıyor' : '';
  }
  function at(shot, t0) {
    const o = K.simulate(lv, shot, t0); o.p = shot.p;
    if (mod === 'ag') Ag.yolla({ t: 'atis', frames: o.frames, ok: o.ok, neden: o.neden, vurus: o.vurus });
    oynat(o);
  }
  function oynat(o) { anim = { ...o, bas: simdi(), vurdu: false }; faz = 'ucus'; SES.firlat(); }
  function indi() {
    const bizim = el(), r = K.applyResult(mac, anim.ok);
    faz = 'bekle'; zaman = simdi() + (anim.ok ? 1.3 : 1.7);
    if (r.puan) {
      if (bizim) { kayit.puan += r.puan; kaydet(); }
      const yandi = r.seri === 3 || r.seri === 5;
      haber(yandi ? (r.seri === 3 ? 'Şişe alev aldı!' : 'Mavi alev!') : 'Dik durdu!', `+${r.puan} puan${r.carpan > 1 ? ` (x${r.carpan})` : ''}`);
      yandi ? SES.alev() : SES.dik();
    } else {
      const ip = !bizim ? '' : anim.neden === 'kisa' ? 'Biraz daha sağa savur' : anim.neden === 'uzun' ? 'Daha dik savur' : anim.p < IDEAL[0] ? 'Biraz daha hızlı savur' : anim.p > IDEAL[1] ? 'Biraz daha yavaş savur' : 'Çok az kaldı';
      haber({ devrildi: 'Devrildi', kisa: 'Kısa kaldı', uzun: 'Uzun gitti' }[anim.neden], ip); SES.dus();
    }
    hud();
  }
  function son() {
    faz = 'son';
    const k = mac.kazanan, kazandim = mod !== 'yerel' && k === ben;
    if (kazandim) { kayit.puan += 25; kaydet(); }
    (mod === 'yerel' || kazandim ? SES.kazan : SES.kaybet)();
    soru(mod === 'yerel' ? `${kisi[k].ad} kazandı!` : kazandim ? 'Kazandın!' : 'Bu sefer olmadı', `${kisi[0].ad} ${mac.puan[0]}, ${kisi[1].ad} ${mac.puan[1]}.${kazandim ? ' Galibiyet ödülü: +25 puan.' : ''}`,
      'Tekrar oyna', () => {
        if (mod !== 'ag') return basla(mod, kisi, ben, tohum(), 1 - ilkKim);
        tekrarBen = true; Ag.yolla({ t: 'tekrar' }); if (tekrarO) tekrarla(); else haber('Rakibin bekleniyor', '', 9999);
      }, 'Menü', menu, true);
  }
  function menu() {
    if (mod === 'ag') Ag.kapat();
    faz = 'menu'; mac = null; mod = ''; anim = null; parca = []; lv = K.level(0, 1); demo = null; $('haber').classList.remove('acik');
    $('menu').hidden = $('ust').hidden = false; $('hud').hidden = $('alt').hidden = true;
  }
  const tohum = () => 1 + Math.floor(Math.random() * 1e6);

  let soruKapat = null;
  function soru(b, p, evet, evetF, hayir, hayirF, zorunlu) {
    const d = $('d-soru'), [h, e] = [d.querySelector('.hayir'), d.querySelector('.evet')];
    if (d.open) d.close();
    d.querySelector('h2').textContent = b; d.querySelector('p').textContent = p; e.textContent = evet; h.textContent = hayir || ''; h.hidden = !hayir;
    e.onclick = () => { d.close(); evetF(); }; h.onclick = () => { d.close(); if (hayirF) hayirF(); };
    soruKapat = zorunlu ? hayirF || evetF : null; d.showModal();
  }
  $('d-soru').addEventListener('cancel', () => { const f = soruKapat; if (f) setTimeout(f); });

  // ---- savurma
  const IDEAL = [0.86, 1.05], GMIN = 0.5, GMAX = 1.45, yer = p => Math.max(0, Math.min(100, (p - GMIN) / (GMAX - GMIN) * 100));
  { const i = $('guc').querySelector('i'); i.style.left = yer(IDEAL[0]) + '%'; i.style.width = yer(IDEAL[1]) - yer(IDEAL[0]) + '%'; }
  cv.addEventListener('pointerdown', e => {
    if (faz !== 'nisan' || !el() || tut || simdi() < zaman || e.button) return;
    try { cv.setPointerCapture(e.pointerId); } catch { /* yakalanamadı, sorun değil */ }
    tut = { id: e.pointerId, x: e.clientX, y: e.clientY, iz: [[e.clientX, e.clientY, e.timeStamp]] };
  });
  cv.addEventListener('pointermove', e => { if (!tut || e.pointerId !== tut.id) return; tut.iz.push([e.clientX, e.clientY, e.timeStamp]); if (tut.iz.length > 60) tut.iz.shift(); });
  cv.addEventListener('pointercancel', e => { if (tut && e.pointerId === tut.id) tut = null; });
  cv.addEventListener('pointerup', e => {
    if (!tut || e.pointerId !== tut.id) return;
    const iz = tut.iz.concat([[e.clientX, e.clientY, e.timeStamp]]); tut = null;
    if (faz !== 'nisan') return;
    const z = iz[iz.length - 1], a = iz.find(q => z[2] - q[2] <= 110), dt = Math.max(16, z[2] - a[2]);
    const dy = (a[1] - z[1]) / dt, dx = (z[0] - a[0]) / dt;
    if (dy < 0.2 || a[1] - z[1] < 15) return haber('Yukarı doğru hızla savur', '', 1.2);
    const ref = Math.max(1, Math.min(1.7, v.s * 0.017)), p = 0.95 * Math.pow(dy / ref, 0.6);
    const g = $('guc').querySelector('b'); g.hidden = false; g.style.left = yer(p) + '%';
    at({ p, dx: dx / dy }, T());
  });

  // ---- çizim döngüsü
  let masaX = 0, once = simdi(), demo = null, demoSon = 0;
  function kareAl(o) {
    const f = Math.max(0, (simdi() - o.bas) * K.FPS), i = Math.min(o.frames.length - 1, Math.floor(f)), a = o.frames[i], b = o.frames[Math.min(o.frames.length - 1, i + 1)], k = Math.min(1, f - i);
    return { p: a.map((x, j) => x + (b[j] - x) * k), bitti: f >= o.frames.length - 1 };
  }
  function ciz() {
    requestAnimationFrame(ciz);
    const t = simdi(), dt = Math.min(0.05, t - once); once = t; olcu();
    if (haberSon && t > haberSon) { $('haber').classList.remove('acik'); haberSon = 0; }

    let kim = mac ? kisi[mac.sira] : benimGorunum(), x = 0, y = K.B.alt, a = 0, tip = 'normal', kat = mac ? K.carpan(mac.seri[mac.sira]) : 1;
    if (faz === 'menu') {
      if (!demo || t > demoSon) { demo = { ...K.simulate(lv, { p: 0.95, dx: lv.d / 6 }, 0), bas: t + 0.8 }; demoSon = t + 0.8 + demo.frames.length / K.FPS + 1.6; }
      const f = az.matches ? { p: demo.frames[demo.frames.length - 1], bitti: true } : kareAl(demo); [x, y, a, masaX] = f.p;
      tip = f.bitti ? 'mutlu' : t > demo.bas ? 'ucus' : 'normal';
    } else if (faz === 'nisan') {
      kayma *= Math.exp(-dt * 12); masaX = K.tableX(lv, T()) + kayma;
      if (tut) { const z = tut.iz[tut.iz.length - 1]; x = Math.max(-0.3, Math.min(0.3, (z[0] - tut.x) / v.s * 0.3)); y += Math.max(0, Math.min(0.35, (tut.y - z[1]) / v.s * 0.3)); a = -x * 0.5; }
      if (aiPlan) {
        if (!aiPlan.shot && t > zaman + 0.6) { aiPlan.t = T() + 0.7; aiPlan.shot = K.aiShot(lv, aiPlan.t, zorluk, Math.random); }
        else if (aiPlan.shot && T() >= aiPlan.t) at(aiPlan.shot, aiPlan.t);
      }
      if (mod === 'ag' && mac.sira !== ben && t > zaman && kuyruk.length) oynat(kuyruk.shift());
    } else if (anim) {
      const f = kareAl(anim); [x, y, a, masaX] = f.p; kim = kisi[faz === 'ucus' ? mac.sira : 1 - mac.sira];
      if (faz === 'ucus') {
        tip = 'ucus';
        if (!anim.vurdu && anim.vurus && t - anim.bas >= anim.vurus) { anim.vurdu = true; SES.vur(); }
        if (f.bitti) indi();
      } else {
        tip = anim.ok ? 'mutlu' : 'bas'; kat = K.carpan(mac.seri[1 - mac.sira]);
        if (faz === 'bekle' && t > zaman) mac.bitti ? son() : sira();
      }
    }

    const hedef = mac ? Math.min(1, (mac.atis[0] + mac.atis[1]) / 18) : 0; gece += (hedef - gece) * Math.min(1, dt * 1.5);
    C.sahne(c, v, gece, az.matches ? 0 : t, faz === 'menu' ? 0 : lv.wind); C.masa(c, v, masaX, lv.w);

    if (faz === 'nisan' && el() && mac.atis[mac.sira] < 3 && !tut) {      // ilk atışlarda yön oku
      const e = lv.d / 6, n = Math.hypot(e, 1), ux = e / n, uy = -1 / n, g = az.matches ? 0 : (t * 0.9) % 1 * 0.25, sx = v.ox + ux * v.s * 0.95, sy = v.oy - 0.3 * v.s + uy * v.s * (0.95 + g), L = v.s * 0.9;
      c.save(); c.translate(sx + ux * v.s * g, sy); c.rotate(Math.atan2(uy, ux)); c.beginPath(); const h = v.s * 0.09; c.moveTo(0, -h); c.lineTo(L * 0.6, -h); c.lineTo(L * 0.6, -h * 2.6); c.lineTo(L, 0); c.lineTo(L * 0.6, h * 2.6); c.lineTo(L * 0.6, h); c.lineTo(0, h); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = v.s * 0.035; c.strokeStyle = C.INK; c.lineJoin = 'round'; c.stroke(); c.restore();
    }
    if (kat > 1) for (let i = 0, n = az.matches ? 1 : 3; i < n; i++) {
      const b = (Math.random() - 0.5) * 0.42, q = Math.random() * 0.85 - 0.3;
      parca.push({ x: x + b * Math.cos(a) - q * Math.sin(a), y: y + b * Math.sin(a) + q * Math.cos(a), r: 0.1 + Math.random() * 0.12, o: 1 });
    }
    parca = parca.filter(p => (p.o -= dt * 2.2) > 0); parca.forEach(p => { p.y += dt * 1.3; p.kat = p.kat || kat; });
    for (const q of [2, 3]) { const l = parca.filter(p => p.kat === q); if (l.length) C.alev(c, v, l, q); }
    C.sise(c, v.ox + x * v.s, v.oy - y * v.s, a, v.s, kim, tip, t);
  }

  // ---- market
  function onizle(k, g) { const x = k.getContext('2d'); x.clearRect(0, 0, k.width, k.height); C.sise(x, k.width / 2, k.height * 0.74, 0, k.height * 0.72, g, 'normal', 0); }
  function raf(kutu, liste, kostumMu) {
    kutu.replaceChildren(...liste.map(u => {
      const d = document.createElement('div'), k = document.createElement('canvas'), ad = document.createElement('b'), b = document.createElement('button');
      const var_ = kayit.alinan.includes(u.id), takili = (kostumMu ? kayit.kostum : kayit.sise) === u.id;
      d.className = 'urun' + (takili ? ' takili' : ''); k.width = 192; k.height = 248; onizle(k, kostumMu ? { sise: kayit.sise, kostum: u.id } : { sise: u.id, kostum: null }); ad.textContent = u.ad;
      if (var_) { b.textContent = takili ? (kostumMu ? 'Çıkar' : 'Seçili') : (kostumMu ? 'Giy' : 'Seç'); b.disabled = takili && !kostumMu; }
      else { const i = document.createElement('i'); i.className = 'para'; b.append(i, String(u.fiyat)); b.disabled = kayit.puan < u.fiyat; }
      b.setAttribute('aria-label', `${u.ad}: ${b.textContent}${var_ ? '' : ' puana al'}`);
      b.onclick = () => { if (var_ ? K.equip(kayit, u.id) : K.buy(kayit, u.id)) { SES.al(); kaydet(); market(); } };
      d.append(k, ad, b); return d;
    }));
  }
  function market() { raf($('siseler'), K.SISELER, false); raf($('kostumler'), K.KOSTUMLER, true); if (!$('d-market').open) $('d-market').showModal(); }

  // ---- çevrim içi
  const link = kod => location.protocol.startsWith('http') ? `${location.origin}${location.pathname}?oda=${kod}` : kod;
  function agEkran(bekle, metin) { $('ag-giris').hidden = bekle; $('ag-bekle').hidden = !bekle; $('oda-kodu').textContent = ''; $('kopyala').hidden = true; if (bekle) $('ag-durum').textContent = metin; else $('ag-hata').textContent = metin || ''; }
  function agMac(m) {   // iki taraf da kurucuyu 0, katılanı 1 sayar
    const o = K.cleanLook(m), b = { ...benimGorunum(), ad: kayit.ad || 'Sen' };
    return kurucu ? [b, o] : [o, b];
  }
  let rakip = null;
  function tekrarla() { if (!kurucu) return; const seed = tohum(), ilk = 1 - ilkKim; Ag.yolla({ t: 'basla', seed, ilk, ...gonder() }); basla('ag', agMac(rakip), 0, seed, ilk); }
  const gonder = () => ({ ad: kayit.ad, sise: kayit.sise, kostum: kayit.kostum });
  const geri = {
    oda(kod) { agEkran(true, 'Oda hazır. Arkadaşın bu kodu yazınca maç başlar.'); $('oda-kodu').textContent = kod; $('kopyala').hidden = false; $('kopyala').textContent = 'Davet linkini kopyala'; $('kopyala').onclick = async () => { try { await navigator.clipboard.writeText(link(kod)); $('kopyala').textContent = 'Kopyalandı'; } catch { $('kopyala').textContent = 'Kopyalanamadı, kodu söyle'; } }; },
    baglandi() { if (!kurucu) Ag.yolla({ t: 'selam', ...gonder() }); },
    mesaj(m) {
      if (m.t === 'selam' && kurucu && !mac) { rakip = m; const seed = tohum(), ilk = seed % 2; Ag.yolla({ t: 'basla', seed, ilk, ...gonder() }); basla('ag', agMac(m), 0, seed, ilk); }
      else if (m.t === 'basla' && !kurucu && (!mac || faz === 'son') && Number.isInteger(m.seed) && (m.ilk === 0 || m.ilk === 1)) basla('ag', agMac(m), 1, m.seed, m.ilk);
      else if (m.t === 'atis' && mac && kuyruk.length < 2) { const a = K.cleanThrow(m); if (a) kuyruk.push(a); }
      else if (m.t === 'tekrar' && mac) { tekrarO = true; if (tekrarBen) tekrarla(); else if (faz === 'son') $('d-soru').querySelector('p').textContent += ' Rakibin tekrar oynamak istiyor.'; }
    },
    koptu(neden) {
      if (mod === 'ag') { $('haber').classList.remove('acik'); const b = faz === 'son' && mac ? 'Maç bitti' : 'Maç yarıda kaldı'; menu(); soru(b, neden + ' Kazandığın puanlar sende.', 'Menü', () => {}); }
      else agEkran(false, neden);
    }
  };
  const adAl = () => { kayit.ad = K.adTemiz($('ad').value); kaydet(); };
  const kapatAg = () => { if (mod !== 'ag') Ag.kapat(); };
  $('oda-kur').onclick = () => { adAl(); kurucu = true; agEkran(true, 'Oda kuruluyor…'); Ag.kur(geri); };
  $('kod-form').onsubmit = e => { e.preventDefault(); adAl(); const k = Ag.kodTemiz($('kod').value); if (k.length < 4) return void ($('ag-hata').textContent = 'Kod 4 harfli olmalı.'); kurucu = false; agEkran(true, 'Odaya bağlanılıyor…'); Ag.katil(k, geri); };
  $('d-ag').addEventListener('close', kapatAg);
  function agAc() { $('ad').value = kayit.ad; agEkran(false); $('d-ag').showModal(); }

  // ---- düğmeler
  const AI = { kolay: { ad: 'Çaylak', sise: 'su', kostum: 'atki' }, orta: { ad: 'Usta', sise: 'kola', kostum: 'gozluk' }, zor: { ad: 'Kaptan', sise: 'iksir', kostum: 'korsan' } };
  $('b-ai').onclick = () => { zorluk = document.querySelector('[name=z]:checked').value; basla('ai', [benimGorunum(), AI[zorluk]], 0, tohum(), 0); };
  $('b-yerel').onclick = () => basla('yerel', [{ ...benimGorunum(), ad: '1. kişi' }, { ad: '2. kişi', sise: kayit.sise === 'kola' ? 'su' : 'kola', kostum: null }], 0, tohum(), 0);
  $('b-ag').onclick = agAc; $('b-market').onclick = $('cuzdan').onclick = market;
  $('cik').onclick = () => { if (faz !== 'son') soru('Maçtan çıkılsın mı?', 'Kazandığın puanlar sende kalır, maç yarıda biter.', 'Çık', menu, 'Devam et'); else menu(); };
  document.querySelectorAll('dialog .kapat').forEach(b => b.onclick = () => b.closest('dialog').close());

  kaydet(); sesYaz(); ciz();
  const davet = Ag.kodTemiz(new URLSearchParams(location.search).get('oda'));
  if (davet.length === 4) { agAc(); $('kod').value = davet; }
})();
