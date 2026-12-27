/* PixYourFrame – Startfilm, rund 13 Sekunden: Einzelne Fotos fliegen herein und setzen sich zu einem großen Bild zusammen.
   Dann fährt die Kamera nah heran, danach Marke und Seite. Jedes Tippen überspringt den Film, gespeichert wird nichts. */
(function (root) {
  'use strict';
  /* Mosaik SP mal ZE Kacheln, NAHE = Ausschnitt in Kacheln, der in voller Schärfe vorliegt */
  var SP = 28, ZE = 21, NAHE = [10, 7, 8, 6];
  var doc = document, EN = doc.documentElement.lang === 'en', G = '#ffcf1a', T = '#17161b', WS = '#ffffff', GRAU = '#5e5b57', los, auf, BI = new Image(), M = new Image(), N = new Image(), api = { bald: Promise.resolve(), ende: Promise.resolve(), spiel: spiel, laeuft: false };
  var SATZ = EN ? [['From afar', 'ONE', 'picture'], ['Up close', 'YOUR', 'life']] : [['Von Weitem', 'EIN', 'Bild'], ['Von Nahem', 'DEIN', 'Leben']], WORT = EN ? 'Your photos' : 'Deine Fotos';
  root.Startfilm = api; BI.src = 'img/icon.svg';
  function laden(i, u) { return new Promise(function (ok) { if (i.complete && i.naturalWidth) { ok(); return; } i.onload = i.onerror = ok; if (!i.src) i.src = u; }); }
  function bilder() { return Promise.all([laden(M, 'img/film/mosaik.webp'), laden(N, 'img/film/nah.webp')]); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; } function pr(t, a, d) { return cl((t - a) / d); } function out(q) { return 1 - Math.pow(1 - q, 3); } function io(q) { return q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; } function back(q) { return 1 + 2.9 * Math.pow(q - 1, 3) + 1.9 * Math.pow(q - 1, 2); } function weich(q) { return q * q * (3 - 2 * q); }
  function zuf(i, a) { var v = Math.sin(i * 12.9898 + a * 78.233) * 43758.5453; return v - Math.floor(v); }
  /* Reihenfolge der Kacheln: zuerst die großen aus dem scharfen Ausschnitt, dann immer mehr auf einmal */
  var K = []; (function () { for (var j = 0; j < ZE; j++) for (var i = 0; i < SP; i++) { var n = i >= NAHE[0] && i < NAHE[0] + NAHE[2] && j >= NAHE[1] && j < NAHE[1] + NAHE[3]; K.push({ i: i, j: j, n: n, o: zuf(i + j * 31, 1) + (n ? 0 : .02) }); } var v = K.filter(function (k) { return k.n; }).sort(function (a, b) { return a.o - b.o; }).slice(0, 12); K = v.concat(K.filter(function (k) { return v.indexOf(k) < 0; }).sort(function (a, b) { return a.o - b.o; })); K.forEach(function (k, n) { k.t = n < 5 ? n * .42 : n < 12 ? 2.1 + (n - 5) * .14 : 3.0 + 2.3 * Math.pow((n - 12) / (K.length - 13), .62); k.d = n < 5 ? 1.55 : n < 12 ? 1.1 : .75; k.g = n < 5 ? 1 : n < 12 ? .62 : .16 + zuf(n, 3) * .16; k.w = zuf(n, 4) * 6.283; k.r = (zuf(n, 5) - .5) * (n < 5 ? .5 : 1.6); }); })();
  function spiel(ganz) {
    if (api.laeuft) return api.ende; api.laeuft = true; api.bald = new Promise(function (r) { los = r; }); api.ende = new Promise(function (r) { auf = r; });
    var box = doc.getElementById('startfilm'); if (!box) { box = doc.createElement('div'); box.id = 'startfilm'; doc.body.appendChild(box); } box.innerHTML = '<canvas aria-hidden="true"></canvas><button type="button">' + (EN ? 'Skip' : 'Überspringen') + '</button>'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', EN ? 'Intro' : 'Startfilm'); box.hidden = false; doc.documentElement.classList.add('mit-film');
    var cv = box.firstChild, x = cv.getContext('2d'), W = 0, H = 0, FERTIG = 6.35, RAN = 8.9, NAH = RAN + .85, SCHNITT = NAH + 2.35, OFF = SCHNITT + 1.5, ENDE = OFF + .6, t = ganz ? 0 : SCHNITT, vor = 0, weg = false, ueber = false, halt0 = 0, lahm = 0, acc = null, gelegt = 0;
    function mass() { var d = Math.min(2, root.devicePixelRatio || 1), b = box.getBoundingClientRect(), q = Math.min(1, Math.sqrt(2.2e6 / (b.width * b.height * d * d || 1))); W = cv.width = Math.round(b.width * d * q); H = cv.height = Math.round(b.height * d * q); }
    mass(); root.addEventListener('resize', mass);
    function raus() { if (!weg) { weg = true; if (t < OFF) { ueber = t < SCHNITT; halt0 = t; t = OFF; } } } box.onclick = raus; function taste(e) { if (e.key === 'Tab') return; raus(); } doc.addEventListener('keydown', taste);
    function HOCHK() { return W < H * .9; }
    function stoss(u, a) { var d = u - a; return d < 0 ? 0 : Math.exp(-d * 11) * Math.cos(d * 38); }
    /* Kamera: Punkt des Mosaiks (x, y in Kacheln), der an der Stelle (X, Y) des Bildes liegt, k = Bildpunkte je Kachel */
    function kamera(u) {
      var h = HOCHK(), b = h ? W * .9 : Math.min(W * .5, H * .86 * SP / ZE), fern = { x: SP / 2, y: ZE / 2, k: b / SP * (1 + .02 * Math.sin(Math.PI * pr(u, FERTIG - .1, .5)) + .02 * pr(u, FERTIG, 2.5)), X: h ? W / 2 : W * .97 - b / 2, Y: h ? H * .36 : H / 2, r: 0 }; if (u <= RAN) return fern;
      var e = weich(pr(u, RAN, NAH - RAN)), k = h ? H / NAHE[3] * 1.02 : Math.max(W / NAHE[2], H / NAHE[3]) * 1.02, z = 1 + .05 * pr(u, NAH, SCHNITT - NAH + 1); return { x: fern.x + (NAHE[0] + NAHE[2] / 2 - fern.x) * out(e), y: fern.y + (NAHE[1] + NAHE[3] / 2 - fern.y) * out(e), k: fern.k * Math.pow(k * z / fern.k, e), X: fern.X + (W / 2 - fern.X) * e, Y: fern.Y + (H / 2 - fern.Y) * e, r: 0 };
    }
    function kachel(q, sx, sy, sw, r, rand) { // ein Foto, Mitte sx/sy, Kante sw, mit weißem Rand solange es fliegt
      x.save(); x.translate(sx, sy); x.rotate(r); if (rand > 0) { x.fillStyle = WS; x.shadowColor = 'rgba(23,22,27,.35)'; x.shadowBlur = sw * .12; x.shadowOffsetY = sw * .04; var a = sw * (1 + .12 * rand); x.fillRect(-a / 2, -a / 2, a, a); x.shadowColor = 'transparent'; } var I = q.n && N.naturalWidth ? N : M, z = I === N ? N.naturalWidth / NAHE[2] : M.naturalWidth / SP, i = I === N ? q.i - NAHE[0] : q.i, j = I === N ? q.j - NAHE[1] : q.j; if (I.naturalWidth) x.drawImage(I, i * z + .5, j * z + .5, z - 1, z - 1, -sw / 2, -sw / 2, sw, sw); x.restore();
    }
    function wand(u) {
      var c = kamera(u), h = HOCHK(), k = c.k, L = c.X - c.x * k, O = c.Y - c.y * k, i, fz = M.naturalWidth / SP; x.fillStyle = G; x.fillRect(0, 0, W, H); if (!M.naturalWidth) { if (u > 1 && !weg) t = Math.max(t, SCHNITT); return; }
      /* leerer Rahmen */
      var rein = out(pr(u, .1, .6)), rb = Math.max(4, k * .22); x.fillStyle = 'rgba(23,22,27,.16)'; x.fillRect(L + 6, O + 10, SP * k * rein, ZE * k); x.fillStyle = T; x.fillRect(L - rb, O - rb, (SP * k + 2 * rb) * rein, ZE * k + 2 * rb); x.fillStyle = '#fff3c4'; x.fillRect(L, O, SP * k * rein, ZE * k);
      if (u >= FERTIG) x.drawImage(M, L, O, SP * k, ZE * k); else {
        /* liegende Kacheln sammeln sich auf einer eigenen Ebene */
        if (!acc) { acc = doc.createElement('canvas'); acc.width = M.naturalWidth; acc.height = M.naturalHeight; gelegt = 0; } var ax = acc.getContext('2d'), fl = []; for (i = gelegt; i < K.length; i++) { var q = K[i]; if (u < q.t) break; if (u >= q.t + q.d) { if (i === gelegt) { ax.drawImage(M, q.i * fz, q.j * fz, fz, fz, q.i * fz, q.j * fz, fz, fz); gelegt++; } else fl.push([q, 1]); } else fl.push([q, (u - q.t) / q.d]); } x.drawImage(acc, L, O, SP * k, ZE * k);
        for (i = fl.length - 1; i >= 0; i--) { var f = fl[i][0], p = fl[i][1], zx = L + (f.i + .5) * k, zy = O + (f.j + .5) * k, gr = Math.min(W, H) * f.g, halt = f.g === 1 ? .52 : f.g > .5 ? .42 : .1, a = back(pr(p, 0, .24)), e = weich(pr(p, halt, 1 - halt)), n5 = K.indexOf(f), qx = h ? W * (.5 + (n5 % 2 ? .16 : -.16) * (f.g > .5 ? 1 : 0)) : W * .23, qy = h ? H * .72 : H * .5; if (f.g < .5) { qx = L + SP * k * (.5 + Math.cos(f.w) * .95); qy = O + ZE * k * (.5 + Math.sin(f.w) * 1.05); } else if (f.g < 1) { qx += Math.cos(f.w) * W * (h ? .22 : .1); qy += Math.sin(f.w) * H * (h ? .1 : .26); } else gr = Math.min(h ? W * .62 : W * .36, H * .6);
          var s = f.g === 1 ? gr : f.g > .5 ? gr * .5 : gr, S = (s * a) * Math.pow(k / s, e); if (S < 1) continue; x.globalAlpha = f.g < .5 ? cl(p * 6) : 1; kachel(f, qx + (zx - qx) * e, qy + (zy - qy) * e - Math.sin(Math.PI * e) * H * .06, S, f.r * (1 - e), 1 - e); x.globalAlpha = 1; }
        zaehler(u, h, gelegt + fl.length);
      }
      var s2 = pr(u, FERTIG + .02, .55); if (s2 > 0 && s2 < 1) { x.save(); x.beginPath(); x.rect(L, O, SP * k, ZE * k); x.clip(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); var bx = L + (SP * k * 1.4) * s2 - SP * k * .2; x.moveTo(bx, O); x.lineTo(bx + SP * k * .12, O); x.lineTo(bx, O + ZE * k); x.lineTo(bx - SP * k * .12, O + ZE * k); x.fill(); x.restore(); }
      var nah = pr(u, RAN + .3, .4); if (nah > 0 && N.naturalWidth) { x.globalAlpha = nah; x.drawImage(N, L + NAHE[0] * k, O + NAHE[1] * k, NAHE[2] * k, NAHE[3] * k); x.globalAlpha = 1; }
      if (u < NAH - .1) satz(0, (u - FERTIG - .15) * .62, u > RAN ? pr(u, RAN, .3) : 0); else satz(1, (u - NAH + .1) * .62, 0);
    }
    /* mitlaufende Zahl der Fotos */
    function zaehler(u, h, n) { var q = out(pr(u, 2.3, .5)) * (1 - pr(u, FERTIG - .35, .3)); if (q <= 0) return; var px = h ? W * .16 : Math.min(W * .085, H * .16), X = h ? W * .07 : W * .055, Y = h ? H * .84 : H * .54; x.save(); x.globalAlpha = q; x.fillStyle = G; x.globalAlpha = q * .8; x.fillRect(X - px * .15, Y - px * 1.05, px * 3.1, px * 1.95); x.globalAlpha = q; x.fillStyle = T; x.font = px + 'px Dela, system-ui, sans-serif'; x.fillText(String(Math.min(n, SP * ZE)), X, Y); x.fillStyle = GRAU; x.font = '600 ' + px * .42 + 'px Figtree, system-ui, sans-serif'; x.fillText(WORT, X, Y + px * .62); x.restore(); }
    /* Leitsatz: kleine Zeile, dann schlägt das große Wort ein, dahinter das letzte Wort */
    function satz(nr, v, fort) {
      var w = SATZ[nr], h = HOCHK(), fa = '600 100px Figtree, system-ui, sans-serif'; x.font = fa; var b1 = x.measureText(w[0]).width / 100, b2 = x.measureText(w[1]).width / 100, b3 = x.measureText(w[2]).width / 100, l = .27, br = Math.max(b1, b2 + l + b3);
      var px = Math.min((h ? W * .84 : W * .36) / br, h ? H * .11 : H * .19), X = h ? W * .07 : W * .055, Y = h ? H * .8 : H * .5; X -= fort * W * .9; if (v <= 0) return; fa = fa.replace('100px', px + 'px');
      if (nr) { var q = out(pr(v, 0, .16)), o = Y - px * 1.12, un = Y + px * 1.52, s = (un - o) * .16; x.fillStyle = G; x.beginPath(); x.moveTo(-W * .2, o); x.lineTo(-W * .2 + (X + br * px + px * .6 + s + W * .2) * q, o); x.lineTo(-W * .2 + (X + br * px + px * .6 - s + W * .2) * q, un); x.lineTo(-W * .2, un); x.fill(); }
      x.fillStyle = T; x.font = fa; var a = out(pr(v, 0, .2)); if (a > 0) { x.save(); x.beginPath(); x.rect(X - 9, Y - px * .95, W * 2, px * 1.25); x.clip(); x.fillText(w[0], X, Y + (1 - a) * px * 1.2); x.restore(); }
      var y2 = Y + px * 1.12, e = pr(v, .2, .17); if (e > 0) { var m = 1 + 2.4 * Math.pow(1 - e, 3) + .07 * stoss(v, .37); x.save(); x.globalAlpha = cl(e * 3); x.translate(X + b2 * px / 2, y2 - px * .35); x.scale(m, m); x.rotate(-.12 * (1 - e)); x.fillStyle = GRAU; x.fillText(w[1], -b2 * px / 2, px * .35); x.fillStyle = T; x.restore(); }
      var f = back(pr(v, .42, .2)); if (v > .42) { x.save(); x.translate(X + (b2 + l) * px, y2); x.scale(f, f); x.fillText(w[2], 0, 0); x.restore(); }
    }
    function marke(u) {
      var s = 'PixYourFrame', px = Math.min(W * .085, H * .17), qa = pr(u, 0, .2), q = u < .34 ? 0 : back(pr(u, .34, .18)); x.font = px + 'px Dela, system-ui, sans-serif'; var w = x.measureText(s).width, x0 = (W - w) / 2, Y = H * .5 + px * .3, m = x0 + w * .5413, n = px * .09, txt = s.slice(0, Math.ceil(s.length * qa));
      function teil(l) { x.save(); if (!l) x.translate(px * .045 * q, px * .13 * q); x.beginPath(); if (l) { x.moveTo(0, Y - px * 1.4); x.lineTo(m + n, Y - px * 1.4); x.lineTo(m - n, Y + px * .6); x.lineTo(0, Y + px * .6); } else { x.moveTo(m + n, Y - px * 1.4); x.lineTo(W, Y - px * 1.4); x.lineTo(W, Y + px * .6); x.lineTo(m - n, Y + px * .6); } x.clip(); x.fillStyle = G; x.fillText(txt, x0, Y); x.restore(); } if (txt) { teil(1); teil(0); }
      var bq = back(pr(u, .36, .24)); if (u > .36 && BI.complete && BI.naturalWidth) { var bh = px * 1.15 * bq; x.drawImage(BI, W / 2 - bh / 2, Y - px * 1.62 - bh / 2, bh, bh); }
      var b = pr(u, .24, .12); if (b > 0 && b < 1) { x.strokeStyle = WS; x.lineWidth = px * .06; x.beginPath(); x.moveTo(m + n * 2, Y - px * 2); x.lineTo(m + n * 2 - n * 4 * b, Y - px * 2 + px * 3.2 * b); x.stroke(); }
      if (qa > 0 && qa < 1) { x.fillStyle = WS; x.fillRect(x0 + x.measureText(txt).width + px * .06, Y - px * .82, px * .07, px * .95); }
    }
    /* Schräger Schnitt: Hälfte A und B der alten Ebene rutschen auseinander */
    function haelften(q, mal) { var s = H * .16, e = io(q), d = e * (W * .62 + s); [[-1], [1]].forEach(function (r) { r = r[0]; x.save(); x.translate(r * d, r * d * .12); x.beginPath(); if (r < 0) { x.moveTo(-W, -H); x.lineTo(W / 2 + s * 1.5 + 2, -H); x.lineTo(W / 2 - s * 1.5 + 2, 2 * H); x.lineTo(-W, 2 * H); } else { x.moveTo(W / 2 + s * 1.5, -H); x.lineTo(2 * W, -H); x.lineTo(2 * W, 2 * H); x.lineTo(W / 2 - s * 1.5, 2 * H); } x.clip(); mal(); x.restore(); }); }
    function klinge(q) { if (q <= 0 || q >= 1) return; var s = H * .16; x.strokeStyle = WS; x.lineWidth = Math.max(6, W * .012); x.beginPath(); x.moveTo(W / 2 + s * .5, 0); x.lineTo(W / 2 + s * .5 - s * q, H * q); x.stroke(); }
    function flaeche(c) { x.fillStyle = c; x.fillRect(0, 0, W, H); }
    function A() { wand(ueber ? halt0 : Math.min(t, SCHNITT)); } function C() { flaeche('#1b1a1f'); marke((t - SCHNITT - .1) * .62); }
    function bild() {
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H);
      if (t < SCHNITT) { A(); klinge(pr(t, SCHNITT - .16, .16)); } else if (t < SCHNITT + .55 && ganz) { C(); haelften(pr(t, SCHNITT, .55), A); } else if (t < OFF) { C(); klinge(pr(t, OFF - .16, .16)); } else haelften(pr(t, OFF, ENDE - OFF), ueber ? A : C);
    }
    function lauf(z) {
      var d0 = vor ? (z - vor) / 1000 : 0, dt = Math.min(.11, d0); vor = z; lahm = d0 > .3 ? lahm + 1 : 0; if (lahm > 3 && t < OFF) raus(); t += dt; /* langsame Geräte: größere Sprünge, und wenn gar nichts mehr geht, gleich zur Seite */ bild(); if (t >= OFF) { los(); box.classList.add('offen'); }
      if (t < ENDE) { requestAnimationFrame(lauf); return; } root.removeEventListener('resize', mass); doc.removeEventListener('keydown', taste); box.hidden = true; box.classList.remove('offen'); box.innerHTML = ''; doc.documentElement.classList.remove('mit-film'); api.laeuft = false; auf();
    }
    var bereit = false; function start() { if (bereit) return; bereit = true; requestAnimationFrame(lauf); } setTimeout(start, 3000); Promise.all([bilder(), doc.fonts && doc.fonts.load ? Promise.all([doc.fonts.load('40px Dela'), doc.fonts.load('600 40px Figtree')]) : 0]).then(start, start); return api.ende;
  }
  if (doc.documentElement.classList.contains('mit-film')) spiel(true); /* bei jedem Öffnen der Startseite ganz, Wegklicken jederzeit */
})(window);
