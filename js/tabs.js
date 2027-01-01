/* Brew's Cool: long pages become notebook tabs. Used by the app and by the lessons. Layout: tabs, boxes or long (one long page) */
window.BC = window.BC || {};
(function (BC) {
  "use strict";
  var K = "brewscool:layout", learn = /\/learn\//.test(location.pathname), root = document.getElementById(learn ? "app" : "view"), AT = {}, last = "";
  function read() { var o; try { o = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) {} o = o || {}; return { mode: o.mode || "tabs", look: o.look || "folder", home: o.home || "list", card: o.card || "compact", clean: o.clean !== false, tea: o.tea || "switch" }; }
  BC.lay = { mode: function () { return read().mode; }, home: function () { return read().home; }, tea: function () { return read().tea; } };
  var has = function (r) { return function (e) { return r.test(((e.querySelector("h2,h3,.flabel,label") || e).textContent || "").trim()); }; };
  /* for each page: the tab names, and which tab a section belongs to (-1 = always there) */
  var PAGES = {
    journal: [["Today", "Drinks", "To try", "Passport"], function (e) { return e.dataset.p ? +e.dataset.p : e.querySelector(".week") ? 0 : -1; }],
    me: [["Me", "My coffee", "Settings", "Backup"], function (e) { return has(/^Back up/)(e) ? 3 : has(/^(How I like|My fav)/)(e) ? 1 : e.querySelector(".hero") || has(/^Gold/)(e) ? 0 : 2; }],
    log: [["Drink", "Coffee", "Recipe", "Taste", "Score"], function (e) { return e.matches(".seg,.lmode,.kask,.hint,.savebar,datalist") ? -1 : e.matches(".rcp") ? 2 : has(/^(Where|What did)/)(e) ? 0 : has(/^(How was it\?|Flavors)/)(e) ? 3 : has(/^Tasting score/)(e) ? 4 : 1; }],
    passport: [["Stamps", "Goals"], function (e) { return e.matches(".chips,.chips~*") ? 0 : 1; }],
    tasting: [["Steps", "Notice", "Flavor wheel"], function (e) { return has(/^5 easy/)(e) ? 0 : has(/^7 things/)(e) ? 1 : 2; }],
    about: [["Hello", "The app", "More"], function (e) { return has(/^(Try the|Why do)/)(e) ? 1 : e.querySelector(".polaroid") || has(/^(Hi,|Say hi)/)(e) ? 0 : e.matches(".sec") && !e.textContent.trim() ? 0 : 2; }],
    news: [["This week", "Earlier", "Events"], function (e) { return e.matches(".fslot,#fout") ? -1 : e.matches("#npile") ? 0 : e.matches(".thead,.nearly,.chips,.newsgrid") ? 1 : 2; }]
  };
  function page() { return learn ? (root.querySelector("#npile,.newsgrid") ? "news" : "") : (location.hash || "#journal").slice(1).split("/")[0] || "journal"; }
  function kids() { return [].filter.call(root.children, function (e) { return !e.matches(".tbs,header.top,script,style"); }); }
  function put() {
    var o = read(); document.documentElement.setAttribute("data-tabs", o.look); document.documentElement.setAttribute("data-lay", o.mode); document.documentElement.setAttribute("data-home", o.home); document.documentElement.setAttribute("data-card", o.card); document.documentElement.setAttribute("data-clean", o.clean ? 1 : 0);
    var k = page(), P = PAGES[k], bar = root.querySelector(":scope>.tbs");
    if (last !== k) { if (k === "log") AT.log = 0; last = k; }
    if (o.mode !== "tabs" || !P || (k === "log" && root.querySelector("#kask")) || document.body.classList.contains("ob") || (k === "journal" && !root.querySelector(".tbp"))) { if (bar) bar.remove(); kids().forEach(function (e) { e.classList.remove("tb-off"); }); return; }
    var L = kids(), G = L.map(function (e) { return P[1](e); }), on = P[0].map(function (n, i) { return G.indexOf(i) >= 0; });
    if (!on[AT[k] || 0]) AT[k] = on.indexOf(true); var a = AT[k] || 0;
    if (!bar) { bar = document.createElement("div"); bar.className = "tbs"; bar.setAttribute("role", "tablist"); var hd = root.querySelector(":scope>header.top"), sg = k === "log" && root.querySelector(":scope>.lmode"); if (sg) sg.after(bar); else if (hd) hd.after(bar); else root.prepend(bar); }
    var nm = function (i, n) { return k === "log" && i === 1 && root.querySelector("#teabox") ? "Tea" : n; };
    var want = P[0].map(function (n, i) { return on[i] ? '<button type="button" role="tab" data-tb="' + i + '" aria-selected="' + (i === a) + '"><span>' + nm(i, n) + "</span></button>" : ""; }).join("");
    if (bar.dataset.h !== want) { bar.dataset.h = want; bar.innerHTML = want; }
    L.forEach(function (e, i) { e.classList.toggle("tb-off", G[i] >= 0 && G[i] !== a); });
    if (k === "log") { var s = root.querySelector(".savebar"), nx = -1; for (var i = a + 1; i < on.length && nx < 0; i++) if (on[i]) nx = i; if (s) { var b = s.querySelector(".tbn"); if (nx < 0) { if (b) b.remove(); } else { if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "btn tbn"; s.prepend(b); } if (b.textContent !== "Next: " + nm(nx, P[0][nx])) { b.dataset.tb = nx; b.textContent = "Next: " + nm(nx, P[0][nx]); } } } }
  }
  function show(i) { var k = page(); AT[k] = i; put(); scrollTo(0, 0); root.classList.remove("tb-in"); void root.offsetWidth; root.classList.add("tb-in"); dispatchEvent(new Event("scroll")); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-tb]"); if (b) { show(+b.dataset.tb); return; }
    /* saving with the drink missing goes back to the first tab, where the empty box is */
    if (!learn && page() === "log" && e.target.closest && e.target.closest(".savebar")) setTimeout(function () { if (page() === "log" && !document.getElementById("cel") && document.querySelector(".toast")) show(0); }, 60);
  });
  /* compact lesson cards: sources stay closed until tapped */
  if (learn) document.addEventListener("click", function (e) { var h = e.target.closest && e.target.closest("#detail .srcs h4"); if (h && read().card === "compact") h.parentNode.classList.toggle("open"); });
  document.addEventListener("keydown", function (e) { var t = e.target.closest && e.target.closest(".tbs"); if (!t || !/^Arrow(Left|Right)$/.test(e.key)) return; var l = [].slice.call(t.children), i = l.indexOf(e.target) + (e.key === "ArrowRight" ? 1 : -1), n = l[(i + l.length) % l.length].dataset.tb; show(+n); var f = root.querySelector('.tbs [data-tb="' + n + '"]'); if (f) f.focus(); });
  if (root) { new MutationObserver(put).observe(root, { childList: true }); put(); }
  addEventListener("storage", function (e) { if (!e.key || e.key === K) { put(); if (!learn && BC.redraw) BC.redraw(); } });
  BC.lay.set = function (o) { var c = read(); for (var k in o) c[k] = o[k]; try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} put(); };
})(window.BC);
