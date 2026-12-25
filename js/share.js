/* Brew's Cool share cards: a drink, an achievement or a month, drawn as one 1080 x 1350 picture on the phone. Nothing is uploaded. */
(function (BC) {
  "use strict";
  const W = 1080, H = 1350, F1 = '"Bricolage Grotesque",sans-serif', F2 = '"Instrument Sans",sans-serif';
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  /* read it the way the page does, then write it out as a clean standalone picture */
  const svg = (s, w, h) => { const t = document.createElement("div"); t.innerHTML = BC.solid(s); const e = t.querySelector("svg"); e.setAttribute("width", w); e.setAttribute("height", h || w); e.style.transform = ""; return img("data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(e))); };
  const fonts = () => document.fonts ? Promise.all(["800 60px " + F1, "500 30px " + F2, "700 30px " + F2].map(f => document.fonts.load(f, "Aé").catch(() => {}))) : Promise.resolve();
  function pen(g, p) {
    const P = {
      rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); },
      box(x, y, w, h, r, fill, dash) { P.rr(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = 4.5; g.strokeStyle = dash ? p.dash : p.ink; g.setLineDash(dash ? [11, 9] : []); g.stroke(); g.setLineDash([]); },
      /* shrinks text to fit, then trims it */
      text(t, x, y, size, o) { o = o || {}; let s = size, f = z => (o.w || 800) + " " + z + "px " + (o.body ? F2 : F1); g.font = f(s); const min = o.min || size * .6; while (o.max && s > min && g.measureText(t).width > o.max) g.font = f(--s); if (o.max && g.measureText(t).width > o.max) { while (t.length > 1 && g.measureText(t + "…").width > o.max) t = t.slice(0, -1); t = t.trimEnd() + "…"; } g.fillStyle = o.c || p.ink; g.textAlign = o.a || "left"; g.fillText(t, x, y); return g.measureText(t).width; },
      /* how many lines it will take */
      rows(t, size, max, lines) { g.font = "500 " + size + "px " + F2; let l = "", n = 1; t.split(/\s+/).forEach(z => { if (l && g.measureText(l + " " + z).width > max) { n++; l = z; } else l = l ? l + " " + z : z; }); return Math.min(n, lines); },
      wrap(t, x, y, size, max, lines, lh) { g.font = "500 " + size + "px " + F2; const w = t.split(/\s+/); let l = "", out = []; w.forEach(z => { if (l && g.measureText(l + " " + z).width > max) { out.push(l); l = z; } else l = l ? l + " " + z : z; }); if (l) out.push(l); const cut = out.length > lines; out = out.slice(0, lines); if (cut) { let l = out[lines - 1]; while (l.includes(" ") && g.measureText(l + "…").width > max) l = l.slice(0, l.lastIndexOf(" ")); out[lines - 1] = l.replace(/[,.;:]$/, "") + "…"; } out.forEach((z, i) => P.text(z, x, y + i * lh, size, { body: 1, w: 500, max, min: size })); return out.length; },
      pill(t, x, y, fill) { g.font = "700 38px " + F2; const w = g.measureText(t).width + 62; P.box(x, y, w, 74, 37, fill); P.text(t, x + 31, y + 50, 38, { body: 1, w: 700 }); return w; },
      grid() { g.fillStyle = p.paper; g.fillRect(0, 0, W, H); g.fillStyle = p.grid; for (let i = 54; i < W; i += 54) g.fillRect(i, 0, 2.5, H); for (let i = 54; i < H; i += 54) g.fillRect(0, i, W, 2.5); },
      cover(im, x, y, w, h) { const r = Math.max(w / im.width, h / im.height), a = w / r, b = h / r; g.drawImage(im, (im.width - a) / 2, (im.height - b) / 2, a, b, x, y, w, h); },
      round(im, x, y, d) { g.save(); g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, 7); g.clip(); g.drawImage(im, x, y, d, d); g.restore(); g.beginPath(); g.arc(x + d / 2, y + d / 2, d / 2, 0, 7); g.lineWidth = 4.5; g.strokeStyle = p.ink; g.stroke(); },
      /* his callout. side: beside him, on one or two lines, pointing right at (x, y). Otherwise above him, narrow and stacked, its right edge at o.right, pointing down at (x, y) */
      say(t, x, y, o) {
        const z = o.size, one = o.side, wd = v => g.measureText(v).width, bit = t.split(/ |(?<=-)/); g.font = "700 " + z + "px " + F2; let L = [t], n = 1;
        const fit = m => { const out = []; let l = ""; bit.forEach(b => { const v = !l ? b : l + (l.slice(-1) === "-" ? "" : " ") + b; if (l && wd(v) > m) { out.push(l); l = b; } else l = v; }); out.push(l); return out; };
        for (; n < 5; n++) { let m = Math.max(...bit.map(wd)); while (fit(m).length > n && m < 600) m += 4; L = fit(m); if (m <= (one ? 292 : 220)) break; }
        const lh = z * 1.2, bw = Math.max(...L.map(wd)) + z * 1.2, bh = L.length * lh + z * .8, X = one ? x - 20 - bw : Math.min(o.right - bw, x - 46), Y = one ? y - bh / 2 : y - 20 - bh;
        P.rr(X + 5, Y + 8, bw, bh, 24); g.fillStyle = p.ink; g.fill(); P.box(X, Y, bw, bh, 24, p.card);
        const a = one ? [[X + bw, y - 15], [x, y], [X + bw, y + 15]] : [[x - 15, Y + bh], [x, y], [x + 15, Y + bh]], k = one ? [-4, 0] : [0, -4];
        g.beginPath(); a.forEach((q, i) => g[i ? "lineTo" : "moveTo"](q[0] + (i === 1 ? 0 : k[0]), q[1] + (i === 1 ? 0 : k[1]))); g.closePath(); g.fillStyle = p.card; g.fill();
        g.beginPath(); a.forEach((q, i) => g[i ? "lineTo" : "moveTo"](q[0], q[1])); g.lineWidth = 4.5; g.lineJoin = "round"; g.strokeStyle = p.ink; g.stroke();
        L.forEach((v, i) => P.text(v, X + bw / 2, Y + z * .4 + lh * i + z * .93, z, { body: 1, w: 700, a: "center" }));
      },
      line(y) { g.fillStyle = p.ink; g.fillRect(0, y, W, 4.5); }
    };
    return P;
  }
  async function brand(g, P, logo, x, y) { g.drawImage(logo, x, y, 108, 108); P.text("Brew’s Cool", x + 124, y + 50, 48); P.text("brewscool.com", x + 124, y + 92, 36, { body: 1, w: 500 }); }
  const medal = (n, c) => `<svg viewBox="0 0 96 122"><path d="M30 70 L20 118 L38 107 L48 120 L48 78Z M66 70 L76 118 L58 107 L48 120 L48 78Z" fill="var(--teal)" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/><path d="M${Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? 45 : 39, a = i * .19635; return (48 + r * Math.cos(a)).toFixed(1) + " " + (47 + r * Math.sin(a)).toFixed(1); }).join("L")}Z" fill="${c}" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round"/><circle cx="48" cy="47" r="29" fill="var(--card)" stroke="var(--ink)" stroke-width="2.2"/></svg>`;

  /* d.kind: drink {title, rating, chips, where, place, notes, date, photo, icon} | award {n, title, sub, stamps, seal} | month {label, lead, days, on, stats, more}; o: photo, name, place, notes, av */
  BC.card = async function (d, o) {
    await fonts();
    const p = BC.pal(), c = document.createElement("canvas"), g = c.getContext("2d"), P = pen(g, p); c.width = W; c.height = H;
    const who = o.name ? (d.me.name || "").trim() : "", face = o.av !== false, lv = o.badge !== false && d.level || "", bd = z => svg(BC.badge(lv, z), z), logo = await svg(d.logo, 108), av = (x, s) => { const A = d.me.av || BC.CHARACTERS[7][1], y = Object.assign({}, x); if (A.v === 2) { delete y.eyes; delete y.mouth; } const Z = Object.assign({}, A, y); /* on a drink card the shoulder buddy stays home */ if (d.kind === "drink" && Array.isArray(Z.ex)) Z.ex = Z.ex.filter(k => k !== "buddy"); return svg(BC.avatar(Z, s), s); };
    if (d.kind === "drink") {
      P.grid(); const notes = o.notes && d.notes, felt = o.feel && d.feel, lines = notes ? P.rows("“" + d.notes.replace(/\s+/g, " ").trim() + "”", 42, W - 120, 3) : 0, ph = notes ? 568 - 56 * lines : 520, photo = o.photo && d.photo ? await img(d.photo).catch(() => null) : null, two = photo && d.photo2 ? await img(d.photo2).catch(() => null) : null, big = photo ? null : await svg(d.icon, 330);
      let y, tags = 0;
      if (two) {
        /* two photos: worked out from the bottom up, so the photos get all the room that is left. With a feeling, the place goes under the stars and he sits at the right */
        const end = notes ? 1106 - 56 * (lines - 1) - (d.chips.length ? 138 : 60) : d.chips.length ? 1030 : 1110, under = felt ? d.rating ? 204 : 174 : 136; let T = end - under, h = T - 90 - 179, more = Math.max(0, h - 480); h -= more; T -= more * .5; tags = end - more * .3;
        [[photo, 286, 76, -.045, h + 52], [two, 786, 128, .045, h]].forEach(a => { const k = a[4]; g.save(); g.translate(a[1], a[2]); g.rotate(a[3]); P.box(-250, 0, 500, k + 40, 6, p.card); P.cover(a[0], -230, 20, 460, k); g.lineWidth = 4.5; g.strokeStyle = p.ink; g.strokeRect(-230, 20, 460, k); g.fillStyle = "rgba(214,201,176,.94)"; g.rotate(-a[3] * 2.4); g.fillRect(-88, -28, 176, 56); g.restore(); });
        const tw = 58 + P.text(d.title, 58, T, 88, { max: 964, min: 50 }), up = tw < 565 ? 46 : tw < 835 ? 28 : 0; y = T + 100;
        if (felt) { const s = await svg(BC.sio.art(d.feel), 166), t = T + (d.rating ? 26 : 4) - up; g.drawImage(s, W - 226, t, 166, 166 * s.naturalHeight / s.naturalWidth); if (d.pun) P.say(d.pun, W - 232, t + 82, { side: 1, size: 36 }); }
      } else {
      g.save(); g.translate(540, 90); g.rotate(-.04);
      P.box(-410, 0, 820, ph + 172, 6, p.card); g.save(); g.beginPath(); g.rect(-382, 28, 764, ph); g.clip();
      if (photo) P.cover(photo, -382, 28, 764, ph); else { g.fillStyle = p.sky; g.fillRect(-382, 28, 764, ph); g.drawImage(big, -165, 28 + (ph - 330) / 2, 330, 330); }
      g.restore(); g.lineWidth = 4.5; g.strokeStyle = p.ink; g.strokeRect(-382, 28, 764, ph); P.text(d.title, -372, ph + 124, 92, { max: felt ? 590 : 744, min: 54 });
      g.fillStyle = "rgba(214,201,176,.94)"; g.rotate(-.05); g.fillRect(-116, -34, 232, 66); g.restore();
      /* one photo: small, on the corner of the picture, with his pun above him at the right edge */
      if (felt) { const s = await svg(BC.sio.art(d.feel), 156), h = 156 * s.naturalHeight / s.naturalWidth; g.save(); g.translate(540, 90); g.rotate(-.04); g.drawImage(s, 240, ph + 20, 156, h); g.restore(); if (d.pun) P.say(d.pun, 540 + 318 * Math.cos(.04) + (ph + 20) * Math.sin(.04), 90 + (ph + 20) - 318 * Math.sin(.04) - 6, { right: W - 34, size: 36 }); }
      }
      /* the stars and everything under them sit lower, so the pictures have room */
      if (!two) y = 90 + ph + 262 + 46;
      if (d.rating) { for (let i = 0; i < 5; i++) { const x = 66 + i * 84, f = Math.min(1, Math.max(0, d.rating - i)); g.font = "84px sans-serif"; g.textAlign = "left"; star(g, x + 36, y - 32, 38, p, f); } }
      const at = o.place && d.place ? d.place : d.where; if (two && felt) { P.text(at, 62, y + (d.rating ? 58 : -20), 44, { body: 1, w: 700, max: 430, min: 30 }); } else { P.text(at, W - 60, y - 14, 44, { body: 1, w: 700, a: "right", max: d.rating ? 500 : 900, min: 32 }); }
      if (two) y = tags; else y += 40; let x = 60; const cols = [p.lighty, p.peach, p.pink, p.mint]; for (let i = 0; i < d.chips.length; i++) { g.font = "700 38px " + F2; const w = g.measureText(d.chips[i]).width + 62; if (x + w > W - 60) break; P.pill(d.chips[i], x, y, cols[i % 4]); x += w + 20; }
      if (notes) P.wrap("“" + d.notes.replace(/\s+/g, " ").trim() + "”", 60, y + (d.chips.length ? 138 : 60), 42, W - 120, 3, 56);
      g.fillStyle = p.crema; g.fillRect(0, 1150, W, 200); P.line(1148); let tx = 56;
      if (face) { P.round(await av({ eyes: "open", mouth: "side" }, 144), 50, 1180, 144); tx = 216; if (lv) { g.drawImage(await bd(72), 138, 1266, 72, 72); tx = 230; } } else if (lv) { g.drawImage(await bd(96), 50, 1202, 96, 96); tx = 166; }
      const line2 = lv ? lv + " · " + d.day : d.date;
      if (who) { P.text(who + "’s cup", tx, 1246, 48, { body: 1, w: 700, max: 400, min: 32 }); P.text(line2, tx, 1294, 36, { body: 1, w: 500, max: 400, min: 26 }); } else P.text(lv ? line2 : d.date, tx, 1266, 44, { body: 1, w: 700, max: 410, min: 30 });
      await brand(g, P, logo, 648, 1196);
    } else if (d.kind === "award") {
      g.fillStyle = p.sky; g.fillRect(0, 0, W, H); g.fillStyle = p.skyl; for (let a = 0; a < 360; a += 24) { const r = 1400, q = z => z * Math.PI / 180; g.beginPath(); g.moveTo(540, 540); g.lineTo(540 + r * Math.cos(q(a)), 540 + r * Math.sin(q(a))); g.lineTo(540 + r * Math.cos(q(a + 12)), 540 + r * Math.sin(q(a + 12))); g.fill(); }
      if (face) { const a = d.me.av || BC.CHARACTERS[7][1], ex = (a.ex || []).filter(z => z !== "cup").concat("cup"); g.drawImage(await av({ ex, bg: "transparent" }, 720), 180, 160, 720, 720); }
      if (d.stamps) { const n = Math.min(3, d.stamps.length), s = face ? 218 : 300; for (let i = 0; i < n; i++) { const im = await svg(d.stamps[i], s), X = face ? [W - s - 34, 34, W - s - 40][i] : 540 - (n * (s + 20)) / 2 + i * (s + 20), Y = face ? [40, 70, 300][i] : 300; g.drawImage(im, X, Y, s, s); } }
      else if (d.seal) { const s = face ? 290 : 560; g.drawImage(await svg(d.seal, s), face ? W - s - 36 : 260, face ? 50 : 160, s, s); }
      else { const s = face ? 292 : 560, X = face ? W - s - 40 : 260, Y = face ? 56 : 80, h = s * 122 / 96; g.save(); g.translate(X + s / 2, Y + h / 2); if (face) g.rotate(.14); g.drawImage(await svg(medal(d.n, p.coral), s, Math.round(h)), -s / 2, -h / 2, s, h); P.text(String(d.n), 0, -h / 2 + s * .605, s * .32, { a: "center" }); g.restore(); }
      g.fillStyle = p.card; g.fillRect(0, 870, W, 480); P.line(868);
      P.text(who ? d.title.replace("{who}", who + d.verb[0]) : d.title.replace("{who}", d.verb[1]), 56, 990, 96, { max: 968, min: 50 }); P.text(d.sub, 56, 1062, 44, { body: 1, w: 500, max: 968, min: 30 }); await brand(g, P, logo, 50, 1182);
      if (lv && !(d.n && !d.stamps && !d.seal)) { g.drawImage(await bd(104), W - 160, 1184, 104, 104); P.text(lv, W - 178, 1252, 46, { a: "right", max: 320 }); }
    } else {
      g.fillStyle = p.pink; g.fillRect(0, 0, W, H); P.text(who ? who + "’s " + d.label : "My " + d.label, 56, 142, 90, { max: face ? 780 : 960, min: 52 }); if (face) P.round(await av({ eyes: "open", mouth: "calm" }, 168), W - 224, 40, 168); if (lv) { P.text(lv, 58, 204, 44, { body: 1, w: 700 }); if (face) g.drawImage(await bd(80), W - 110, 142, 80, 80); }
      const cw = 126, gp = 15, x0 = 54, rows = Math.ceil((d.lead + d.days) / 7), ch = rows > 5 ? 84 : 99; "MTWTFSS".split("").forEach((z, i) => P.text(z, x0 + i * (cw + gp) + cw / 2, 278, 36, { body: 1, w: 700, a: "center" }));
      for (let i = 1; i <= d.days; i++) { const q = d.lead + i - 1, x = x0 + (q % 7) * (cw + gp), y = 304 + Math.floor(q / 7) * (ch + gp), on = d.on[i]; P.box(x, y, cw, ch, 26, on ? p.crema : null, !on); P.text(String(i), x + cw / 2, y + ch / 2 + 14, 40, { body: 1, w: 700, a: "center" }); }
      d.stats.forEach((s, i) => { const x = 54 + i * 328, f = [p.card, p.mint, p.sky][i]; P.box(x, 916, 316, 178, 36, f); P.text(s[0], x + 30, 1002, 76, { max: 258, min: 36 }); P.text(s[1], x + 30, 1058, 38, { body: 1, w: 600 }); });
      g.fillStyle = p.card; g.fillRect(0, 1160, W, 190); P.line(1158); await brand(g, P, logo, 50, 1200); if (d.more) P.text(d.more, W - 56, 1270, 42, { body: 1, w: 700, a: "right" });
    }
    return c;
  };
  function star(g, x, y, r, p, f) { const path = () => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; g[i ? "lineTo" : "moveTo"](x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(); }; path(); g.fillStyle = p.star0; g.fill(); if (f > 0) { g.save(); g.beginPath(); g.rect(x - r, y - r, 2 * r * f, 2 * r); g.clip(); path(); g.fillStyle = p.star; g.fill(); g.restore(); } }
  /* phone share menu when there is one, a download otherwise */
  BC.sendPicture = function (canvas, name, title, saveOnly) {
    return new Promise(ok => canvas.toBlob(b => {
      const f = new File([b], name, { type: "image/png" });
      if (!saveOnly && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title }).then(() => ok("shared"), () => ok("closed"));
      const u = URL.createObjectURL(b), l = document.createElement("a"); l.href = u; l.download = name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); ok("saved");
    }, "image/png"));
  };
})(window.BC);
