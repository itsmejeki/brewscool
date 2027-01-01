/* Photos live in IndexedDB on this phone, as small JPEGs. Entries keep only the photo ids */
(function (BC) {
  "use strict";
  const mem = {}, cut = {}, tiny = {};
  const open = () => new Promise((ok, no) => { const r = indexedDB.open("brewscool", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const run = (mode, fn) => open().then(db => new Promise((ok, no) => { const t = db.transaction("photos", mode), q = fn(t.objectStore("photos")); t.oncomplete = () => { db.close(); ok(q && q.result); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; }));
  const okURL = u => typeof u === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
  BC.photos = {
    put(id, url) { if (!okURL(url)) return Promise.reject(new Error("not a photo")); return run("readwrite", s => s.put(url, id)).then(() => { mem[id] = url; return id; }); },
    get(id) { return mem[id] ? Promise.resolve(mem[id]) : run("readonly", s => s.get(id)).then(u => { if (okURL(u)) mem[id] = u; return mem[id]; }); },
    del(ids) { ids.forEach(i => { delete mem[i]; delete cut[i]; delete tiny[i]; }); return ids.length ? run("readwrite", s => { ids.forEach(i => s.delete(i)); }) : Promise.resolve(); },
    /* the photo the way it was edited; BC.pv is set by app.js */
    view(id) { const v = BC.pv ? BC.pv(id) : null; if (!v) return BC.photos.get(id); const k = id + JSON.stringify(v); return cut[id] && cut[id][0] === k ? Promise.resolve(cut[id][1]) : BC.photos.get(id).then(u => u && BC.shot.view(u, v).then(c => { cut[id] = [k, c]; return c; })); },
    /* a tiny copy for the calendar, so a month of photos stays light */
    small(id) { return BC.photos.view(id).then(u => { if (!u) return u; const t = tiny[id]; if (t && t[0] === u) return t[1]; return new Promise(ok => { const i = new Image(); i.onload = () => { const S = 144, k = Math.max(S / i.width, S / i.height), c = document.createElement("canvas"); c.width = c.height = S; c.getContext("2d").drawImage(i, (S - i.width * k) / 2, (S - i.height * k) / 2, i.width * k, i.height * k); tiny[id] = [u, c.toDataURL("image/jpeg", .8)]; ok(tiny[id][1]); }; i.onerror = () => ok(u); i.src = u; }); }); },
    keys() { return run("readonly", s => s.getAllKeys()); },
    /* shrink to 1280px; redrawing also drops location data hidden in the original */
    shrink(file) {
      const load = window.createImageBitmap ? createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => viaImg(file)) : viaImg(file);
      return load.then(im => { const w = im.width, h = im.height, k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .8); });
    },
    /* fill in every <img data-ph="id"> inside el */
    fill(el) { (el || document).querySelectorAll("img[data-pt]:not([src])").forEach(i => BC.photos.small(i.dataset.pt).then(u => { if (u) i.src = u; else i.remove(); }).catch(() => {})); (el || document).querySelectorAll("img[data-ph]:not([src])").forEach(i => BC.photos.view(i.dataset.ph).then(u => { if (u) i.src = u; else (i.closest("[data-phbox]") || i).remove(); }).catch(() => {})); }
  };
  function viaImg(file) { return new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 1000); }; i.onerror = no; i.src = u; }); }
})(window.BC);
