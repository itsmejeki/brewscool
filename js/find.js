/* Search, shared by the app and by Learn and News. One look, one way of matching */
(function (BC) {
  var IC = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L20.500 20.500"/></svg>';
  var NO = ["I looked everywhere!", "Not a bean in sight.", "Nope. Not under the bun either."], no = -1, lastNo = "";
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, ""); }
  function words(q) { return norm(q).trim().split(/\s+/).filter(Boolean); }
  /* every word must be found; 0 means no match. Names count more than details */
  function score(q, name, more) {
    var w = words(q), n = norm(name), m = norm(more), s = 0;
    for (var i = 0; i < w.length; i++) { var t = w[i], k = n.indexOf(t) === 0 ? 6 : (" " + n).indexOf(" " + t) >= 0 ? 4 : n.indexOf(t) >= 0 ? 3 : (" " + m).indexOf(" " + t) >= 0 ? 2 : m.indexOf(t) >= 0 && t.length > 2 ? 1 : 0; if (!k) return 0; s += k; }
    return s;
  }
  function pun(q) { if (q !== lastNo) { lastNo = q; no = (no + 1) % NO.length; } return NO[no]; }
  BC.find = {
    ic: IC, esc: esc, score: score, pun: pun, has: function (q) { return words(q).length > 0; },
    bar: function (id, ph, val) { return '<div class="fbar" role="search">' + IC + '<input id="' + id + '" type="search" class="fin" value="' + esc(val) + '" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="button" class="fx" data-fx="' + id + '" aria-label="Clear search"' + (val ? "" : " hidden") + '>✕</button></div>'; },
    /* nothing found: Siopao looked for it with his magnifying glass. bare = there is already one of him on the page */
    none: function (q, bare) {
      var s = BC.sio && BC.sio.on() && !bare;
      return '<div class="fnone" role="status">' + (s ? '<p class="sobub now">' + pun(q) + '</p><span class="so">' + BC.sio.art("unsure", { prop: "lens" }) + "</span>" : "") + "<h2>Nothing for “" + esc(q.trim()) + "”</h2><p>Check the spelling, or try just one word.</p></div>";
    },
    line: function (b, small, attr) { return '<button type="button" class="fline" ' + attr + '><span><b>' + esc(b) + "</b><small>" + esc(small) + '</small></span><i aria-hidden="true">›</i></button>'; }
  };
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-fx]"); if (!b) return; var i = document.getElementById(b.dataset.fx); if (!i) return; i.value = ""; i.dispatchEvent(new Event("input", { bubbles: true })); i.focus({ preventScroll: true }); });
  document.addEventListener("input", function (e) { if (!e.target.classList || !e.target.classList.contains("fin")) return; var x = e.target.parentNode.querySelector(".fx"); if (x) x.hidden = !e.target.value; });
  document.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.classList && e.target.classList.contains("fin")) { e.preventDefault(); e.target.blur(); } });
  var c = document.createElement("style"); c.textContent = ".fbar{display:flex;align-items:center;gap:10px;min-height:52px;padding:0 6px 0 16px;border:1.5px solid var(--edge);border-radius:26px;background:var(--card);color:var(--ink);box-shadow:3px 4px 0 var(--sh);box-sizing:border-box;position:relative;z-index:2}.fbar>svg{flex:none}.fbar .fin{flex:1;min-width:0;width:100%;height:49px;margin:0;padding:0;border:0!important;outline:0!important;box-shadow:none!important;background:none!important;color:inherit;font:500 calc(16px*var(--fs))/1.2 'Instrument Sans',sans-serif;-webkit-appearance:none;appearance:none}.fbar .fin::-webkit-search-cancel-button{display:none}.fbar .fin::placeholder{color:var(--muted,#6E5548);opacity:1}.fbar:focus-within{outline:3px solid var(--coral);outline-offset:2px}.fbar .fx{flex:none;width:44px;height:44px;border:0;background:none;color:inherit;font-size:17px;cursor:pointer}.fbar .fx[hidden]{display:none}" +
    ".fgrp{margin:22px 0 0}.fgrp>h2{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:0 0 10px;font-size:calc(20px*var(--fs))}.fgrp>h2 span{font:600 calc(14px*var(--fs))/1.2 'Instrument Sans',sans-serif}.fgrp .flist{display:flex;flex-direction:column;gap:10px}.fline{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 14px;border:1.5px solid var(--edge);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;text-align:left;cursor:pointer;box-sizing:border-box}.fline span{flex:1;min-width:0}.fline b{display:block;font-size:calc(16px*var(--fs));line-height:1.25}.fline small{display:block;margin-top:2px;font-size:calc(13.5px*var(--fs));line-height:1.3}.fline i{font-style:normal;font-size:22px;line-height:1}.fmore{margin-top:10px;min-height:44px;border:0;background:none;color:inherit;font:700 calc(15px*var(--fs))/1.2 'Instrument Sans',sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:0 4px}" +
    ".fnone{display:grid;justify-items:center;text-align:center;padding:30px 10px 20px}.fnone .sobub{position:relative;margin:0 0 14px;max-width:260px}.fnone .sobub:after{right:auto;left:calc(50% - 5px);bottom:-5.8px;transform:rotate(135deg)}.fnone .so{width:150px;display:block}.fnone .so svg{display:block;width:100%;height:auto;overflow:visible}.fnone h2{margin:16px 0 4px;font-size:calc(21px*var(--fs));overflow-wrap:anywhere}.fnone p:last-child{margin:0}";
  document.head.appendChild(c);
})(window.BC = window.BC || {});
