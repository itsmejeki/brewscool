/* Photo editor: move, zoom, turn, shape and size. The photo itself is never changed; the app only remembers how to show it. */
(function (BC) {
  "use strict";
  const SHAPES = { Wide: 4 / 3, Square: 1, Tall: 4 / 5 }, SIZES = { Small: 48, Medium: 70, Large: 90 }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* anything odd from an old or hand-edited backup falls back to the plain photo */
  const ok = v => v && typeof v === "object" && SHAPES[v.shape] && SIZES[v.size] ? { shape: v.shape, size: v.size, t: (v.t | 0) & 3, s: clamp(+v.s || 1, 1, 4), x: clamp(isFinite(v.x) ? +v.x : .5, 0, 1), y: clamp(isFinite(v.y) ? +v.y : .5, 0, 1) } : null;
  const load = url => new Promise((yes, no) => { const i = new Image(); i.onload = () => yes(i); i.onerror = no; i.src = url; });
  function turned(im, t) { const c = document.createElement("canvas"), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, g = c.getContext("2d"); c.width = t % 2 ? h : w; c.height = t % 2 ? w : h; g.translate(c.width / 2, c.height / 2); g.rotate(t * Math.PI / 2); g.drawImage(im, -w / 2, -h / 2); return c; }
  /* the part of the picture that shows: x and y are the middle of the frame on the picture, from 0 to 1 */
  function part(im, v) { const ar = SHAPES[v.shape], w = Math.min(im.width, im.height * ar) / v.s, h = w / ar, hx = w / 2 / im.width, hy = h / 2 / im.height; v.x = clamp(v.x, hx, 1 - hx); v.y = clamp(v.y, hy, 1 - hy); return [v.x * im.width - w / 2, v.y * im.height - h / 2, w, h]; }
  function paint(c, im, v) { const g = c.getContext("2d"), p = part(im, v); g.imageSmoothingQuality = "high"; g.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, c.width, c.height); }
  BC.shot = {
    ok,
    style(v) { v = ok(v); return v ? "--ar:" + SHAPES[v.shape].toFixed(4) + ";--w:" + SIZES[v.size] + "%;" : ""; },
    view(url, v) { v = ok(v); return v ? load(url).then(i => { const im = turned(i, v.t), c = document.createElement("canvas"), p = part(im, v); c.width = Math.round(clamp(p[2], 480, 1280)); c.height = Math.round(c.width / SHAPES[v.shape]); paint(c, im, v); return c.toDataURL("image/jpeg", .9); }).catch(() => url) : Promise.resolve(url); }
  };
  BC.editPhoto = function (url, now, two, done, closed) {
    const fresh = () => ({ shape: "Wide", size: "Medium", t: 0, s: 1, x: .5, y: .5 }), v = ok(now) || fresh(), el = document.createElement("div"); let raw, im;
    const seg = (k, o) => '<div class="pe-r" role="group" aria-label="' + (k === "shape" ? "Shape" : "Size in your log") + '">' + Object.keys(o).map(n => '<button type="button" class="chip" data-pe="' + k + '" data-n="' + n + '">' + (k === "shape" ? '<i style="aspect-ratio:' + o[n] + '" aria-hidden="true"></i>' : "") + n + "</button>").join("") + "</div>";
    el.className = "phed"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Edit your photo");
    el.innerHTML = '<div class="pe-in"><div class="pe-h"><h2>Edit your photo</h2><button type="button" class="rbtn" data-pe="x" aria-label="Close without changing">✕</button></div><div class="pe-f"><canvas tabindex="0" role="img" aria-label="Photo preview. Drag to move it, or use the arrow keys"></canvas></div><p class="small" style="text-align:center;margin:0">Drag to move it. Pinch or slide to zoom.</p>' +
      '<div class="pe-z"><label class="flabel" for="pe-zoom">Zoom</label><input type="range" id="pe-zoom" min="1" max="4" step="0.01"><button type="button" class="btn" data-pe="turn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v4.5h-4.5"/></svg>Turn</button></div>' +
      '<div><span class="flabel">Shape</span>' + seg("shape", SHAPES) + '</div><div><span class="flabel">Size in your log</span>' + (two ? '<p class="small" style="margin:4px 0 0">This log has 2 photos, so they share the space side by side.</p>' : seg("size", SIZES)) + '</div><div class="pe-e"><button type="button" class="btn" data-pe="reset">Start over</button><button type="button" class="btn d" data-pe="use" disabled>Use this photo</button></div></div>';
    document.body.appendChild(el); const cv = el.querySelector("canvas"), zoom = el.querySelector("input"); let W = 1;
    const draw = () => { if (im) paint(cv, im, v); }, ui = () => { zoom.value = v.s; el.querySelectorAll("[data-n]").forEach(b => b.setAttribute("aria-pressed", String(v[b.dataset.pe] === b.dataset.n))); };
    const fit = () => { const ar = SHAPES[v.shape], box = cv.parentNode, mh = box.clientHeight - 24, d = Math.min(devicePixelRatio || 1, 2); W = Math.min(box.clientWidth - 28, mh * ar); cv.style.width = W + "px"; cv.style.height = W / ar + "px"; cv.width = Math.round(W * d); cv.height = Math.round(W / ar * d); draw(); };
    const zoomTo = s => { v.s = clamp(s, 1, 4); zoom.value = v.s; draw(); }, move = (dx, dy) => { if (!im) return; const p = part(im, v), k = p[2] / W; v.x -= dx * k / im.width; v.y -= dy * k / im.height; draw(); };
    const off = () => { removeEventListener("resize", fit); if (el.isConnected) el.remove(); };
    load(url).then(i => { raw = i; im = turned(i, v.t); el.querySelector("[data-pe=use]").disabled = false; fit(); }).catch(() => { off(); closed(true); });
    const pt = new Map(); let gap = 0;
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; };
    cv.onpointermove = e => { const o = pt.get(e.pointerId); if (!o) return; pt.set(e.pointerId, [e.clientX, e.clientY]); move((e.clientX - o[0]) / pt.size, (e.clientY - o[1]) / pt.size); if (pt.size === 2) { const q = [...pt.values()], d = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); if (gap) zoomTo(v.s * d / gap); gap = d; } };
    cv.onpointerup = cv.onpointercancel = e => { pt.delete(e.pointerId); gap = 0; };
    cv.addEventListener("wheel", e => { e.preventDefault(); zoomTo(v.s * (e.deltaY < 0 ? 1.08 : .93)); }, { passive: false });
    cv.onkeydown = e => { const m = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key]; if (m) { e.preventDefault(); move(m[0], m[1]); } };
    zoom.oninput = () => zoomTo(+zoom.value); addEventListener("resize", fit);
    el.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); off(); closed(); } else if (e.key === "Tab") { const f = [...el.querySelectorAll("button:not(:disabled),input,canvas")], i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } });
    el.addEventListener("click", e => {
      const b = e.target.closest("[data-pe]"); if (!b) return; e.stopPropagation(); const a = b.dataset.pe;
      if (a === "x") { off(); closed(); } else if (a === "use") { off(); done(ok(v)); }
      else if (!raw) return; else if (a === "turn") { v.t = (v.t + 1) % 4; const x = v.x; v.x = 1 - v.y; v.y = x; im = turned(raw, v.t); draw(); }
      else if (a === "reset") { Object.assign(v, fresh()); im = turned(raw, 0); ui(); fit(); } else { v[a] = b.dataset.n; ui(); fit(); }
    });
    ui(); fit(); el.querySelector("[data-pe=x]").focus({ preventScroll: true });
  };
})(window.BC);
