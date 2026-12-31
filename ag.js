// İki kişilik oda. PeerJS yalnızca iki cihazı tanıştırır; oyun verisi cihazdan cihaza gider.
(function () {
  'use strict';
  const HARF = 'ABCDEFGHJKLMNPRSTUVYZ', ON = 'sise-cevirme-tr-';
  let peer = null, conn = null, nabiz = 0, bekleme = 0, son = 0, cb = null, no = 0;

  let yukle = null;
  const kitaplik = () => window.Peer ? Promise.resolve() : (yukle = yukle || new Promise((ok, hata) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
    s.integrity = 'sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR'; s.crossOrigin = 'anonymous';
    s.onload = ok; s.onerror = () => { yukle = null; s.remove(); hata(); };
    document.head.append(s);
  }));
  const kodTemiz = k => String(k || '').toLocaleUpperCase('en').split('').filter(h => HARF.includes(h)).join('').slice(0, 4);

  function kapat() {
    no++; clearInterval(nabiz); clearTimeout(bekleme); cb = null;
    const p = peer, c = conn; peer = conn = null;
    if (c && c.open) { try { c.send({ t: 'cik' }); } catch { /* zaten kopmuş */ } }
    if (p) setTimeout(() => p.destroy(), 250);   // veda mesajı yola çıksın
  }
  function bitir(mesaj) { const f = cb; kapat(); if (f) f.koptu(mesaj); }

  function bagla(c) {
    conn = c; son = Date.now(); clearTimeout(bekleme); clearInterval(nabiz);
    c.on('data', m => {
      if (c !== conn || !m || typeof m !== 'object') return;
      son = Date.now();
      if (m.t === 'nabiz') return;
      if (m.t === 'cik') return bitir('Rakibin oyundan ayrıldı.');
      if (m.t === 'dolu') return bitir('Bu oda dolu. Bir odada en fazla 2 kişi oynar.');
      cb.mesaj(m);
    });
    c.on('close', () => { if (c === conn) bitir('Rakibinle bağlantı koptu.'); });
    nabiz = setInterval(() => {
      if (Date.now() - son > 25000) return bitir('Rakibinle bağlantı koptu.');
      yolla({ t: 'nabiz' });
    }, 3000);
    cb.baglandi();
  }
  function yolla(m) { if (conn && conn.open) conn.send(m); }

  const HATA = 'Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.';
  function hazirla(geri) { kapat(); cb = geri; const benim = no; return kitaplik().then(() => benim === no, () => { if (benim === no) bitir(HATA); return false; }); }

  async function kur(geri, deneme = 0) {
    if (!await hazirla(geri)) return;
    let kod = ''; for (let i = 0; i < 4; i++) kod += HARF[Math.floor(Math.random() * HARF.length)];
    const p = peer = new window.Peer(ON + kod);
    p.on('open', () => { if (p === peer) cb.oda(kod); });
    p.on('connection', c => c.on('open', () => {
      if (p !== peer) return;
      if (conn) { c.send({ t: 'dolu' }); setTimeout(() => c.close(), 1500); return; }
      bagla(c);
    }));
    p.on('disconnected', () => { if (p === peer && !p.destroyed) p.reconnect(); });
    p.on('error', e => {
      if (p !== peer) return;
      if (e.type === 'unavailable-id' && deneme < 4) return kur(geri, deneme + 1);
      if (!conn) bitir(HATA);
    });
  }
  async function katil(kod, geri) {
    if (!await hazirla(geri)) return;
    const p = peer = new window.Peer();
    bekleme = setTimeout(() => { if (p === peer) bitir('Odaya bağlanılamadı. İkiniz de aynı Wi-Fi ağına geçip yeniden deneyin.'); }, 20000);
    p.on('open', () => { if (p !== peer || conn) return; const c = p.connect(ON + kod, { reliable: true, serialization: 'json' }); c.on('open', () => { if (p === peer) bagla(c); }); });
    p.on('error', e => { if (p === peer && !conn) bitir(e.type === 'peer-unavailable' ? 'Bu kodla açık bir oda yok. Kodu kontrol et.' : HATA); });
  }
  addEventListener('pagehide', () => { if (conn) kapat(); });
  window.Ag = { kur, katil, kapat, yolla, kodTemiz };
})();
