/* Brew's Cool: long pages become notebook tabs. Used by the app and by the lessons. Layout: tabs, boxes or long (one long page) */
window.BC = window.BC || {};
(function (BC) {
  "use strict";
  var K = "brewscool:layout", learn = /\/learn\//.test(location.pathname), root = document.getElementById(learn ? "app" : "view"), AT = {}, last = "";
  /* lessons opened on their own, outside the app, keep their first design */
  if (learn && !window.BCPV && !/[?&]app=1/.test(location.search)) return;
  /* Jeki's picks (Jan 1, 2027). Only the Power Builder preview (window.BCPV) can switch to the other looks */
  function read() { var o; if (window.BCPV) try { o = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) {} o = o || {}; return { mode: o.mode || "tabs", look: o.look || "auto", home: o.home || "list", card: o.card || "compact", clean: o.clean === true, tea: o.tea || "ask", ls: o.ls || "first", days: o.days || "yellow", want: o.want || "list", drinks: o.drinks || "wall", favs: o.favs || "board", month: o.month || "tape", tiles: o.tiles || "note", nw: o.nw || "clip", peel: o.peel || "on", lc: o.lc || "note" }; }
  /* the day, drink and want-to-try looks are sticky notes, so they only apply to the Notebook style */
  function shown() { var o = read(); if (o.look === "auto") o.look = BC.theme && BC.theme.read().style === "note" ? "flags" : "folder"; if (BC.theme && BC.theme.read().style === "classic") { o.days = "box"; o.tiles = o.nw = o.peel = o.lc = "now"; if (!/^(now|list)$/.test(o.want)) o.want = "wall"; if (o.drinks !== "now") o.drinks = "strips"; } return o; }
  BC.lay = { mode: function () { return read().mode; }, home: function () { return read().home; }, tea: function () { return read().tea; }, want: function () { return shown().want; }, drinks: function () { return shown().drinks; }, favs: function () { return read().favs; }, month: function () { return read().month; } };
  var has = function (r) { return function (e) { return r.test(((e.querySelector("h2,h3,.flabel,label") || e).textContent || "").trim()); }; };
  /* for each page: the tab names, and which tab a section belongs to (-1 = always there) */
  var PAGES = {
    journal: [["Today", "Drinks", "To try", "Passport"], function (e) { return e.dataset.p ? +e.dataset.p : e.querySelector(".week") ? 0 : -1; }],
    me: [["Me", "My coffee", "Settings", "Backup"], function (e) { return has(/^Back up/)(e) ? 3 : has(/^(How I like|My fav|My usual)/)(e) ? 1 : e.querySelector(".hero") || has(/^Gold/)(e) ? 0 : 2; }],
    log: [["Drink", "Coffee", "Recipe", "Taste", "Score"], function (e) { return e.matches(".seg,.lmode,.kask,.hint,.savebar,datalist") ? -1 : e.matches(".rcp") ? 2 : has(/^(Where|What did)/)(e) ? 0 : has(/^(How was it\?|Flavors)/)(e) ? 3 : has(/^Tasting score/)(e) ? 4 : 1; }],
    passport: [["Stamps", "Goals"], function (e) { return e.matches(".chips,.chips~*") ? 0 : 1; }],
    tasting: [["Steps", "Notice", "Flavor wheel"], function (e) { return has(/^5 easy/)(e) ? 0 : has(/^7 things/)(e) ? 1 : 2; }],
    about: [["Hello", "The app", "More"], function (e) { return has(/^(Try the|Why do)/)(e) ? 1 : e.querySelector(".polaroid") || has(/^(Hi,|Say hi)/)(e) ? 0 : e.matches(".sec") && !e.textContent.trim() ? 0 : 2; }],
    news: [["This week", "Earlier", "Events"], function (e) { return e.matches(".fslot,#fout") ? -1 : e.matches("#npile") ? 0 : e.matches(".thead,.nearly,.chips,.newsgrid") ? 1 : 2; }]
  };
  function page() { return learn ? (root.querySelector("#npile,.newsgrid") ? "news" : "") : (location.hash || "#journal").slice(1).split("/")[0] || "journal"; }
  function kids() { return [].filter.call(root.children, function (e) { return !e.matches(".tbs,header.top,script,style"); }); }
  function put() {
    var o = shown(); document.documentElement.setAttribute("data-tabs", o.look); document.documentElement.setAttribute("data-lay", o.mode); document.documentElement.setAttribute("data-home", o.home); document.documentElement.setAttribute("data-card", o.card); document.documentElement.setAttribute("data-ls", o.ls); document.documentElement.setAttribute("data-days", o.days); document.documentElement.setAttribute("data-want", o.want); document.documentElement.setAttribute("data-drinks", o.drinks); document.documentElement.setAttribute("data-month", o.month); ["tiles", "nw", "peel", "lc"].forEach(function (k) { if (o[k] === "now") document.documentElement.removeAttribute("data-" + k); else document.documentElement.setAttribute("data-" + k, o[k]); }); if (learn) lessons(o.ls); document.documentElement.setAttribute("data-clean", o.clean ? 1 : 0);
    pin(); fitSoon();
    var k = page(), P = PAGES[k], bar = root.querySelector(":scope>.tbs");
    if (last !== k) { if (k === "log") AT.log = 0; last = k; }
    if (o.mode !== "tabs" || !P || (k === "log" && root.querySelector("#kask")) || document.body.classList.contains("ob") || (k === "journal" && !root.querySelector(".tbp"))) { if (bar) bar.remove(); kids().forEach(function (e) { e.classList.remove("tb-off"); }); return; }
    var L = kids(), G = L.map(function (e) { return P[1](e); }), on = P[0].map(function (n, i) { return G.indexOf(i) >= 0; });
    if (!on[AT[k] || 0]) AT[k] = on.indexOf(true); var a = AT[k] || 0;
    if (!bar) { bar = document.createElement("div"); bar.className = "tbs"; bar.setAttribute("role", "tablist"); var hd = root.querySelector(":scope>header.top"), sg = k === "log" && root.querySelector(":scope>.lmode"); if (sg) sg.after(bar); else if (hd) hd.after(bar); else root.prepend(bar); }
    var nm = function (i, n) { return k === "log" && i === 1 && root.querySelector("#teabox") ? "Tea" : n; };
    var want = P[0].map(function (n, i) { return on[i] ? '<button type="button" role="tab" data-tb="' + i + '" aria-selected="' + (i === a) + '"><span>' + nm(i, n) + "</span></button>" : ""; }).join("");
    if (bar.dataset.h !== want) { bar.dataset.h = want; bar.innerHTML = want; }
    if (k === "news") earlier();
    if (k === "news") { var ev = root.querySelector(":scope>.evsec"), lv = root.querySelector(":scope>.livebox"); if (ev && lv && (lv.compareDocumentPosition(ev) & 4)) { lv.before(ev); return; } if (ev && BC.sio && BC.sio.on() && !ev.querySelector(".evn")) { var nt = document.createElement("div"); nt.className = "kasks evn"; nt.innerHTML = '<p class="sobub">Looking for events near you?</p>' + BC.sio.bun("smile", 150, { prop: "lens" }, "find"); ev.prepend(nt); } }
    L.forEach(function (e, i) { e.classList.toggle("tb-off", G[i] >= 0 && G[i] !== a); });
    if (k === "log") { var s = root.querySelector(".savebar"), nx = -1; for (var i = a + 1; i < on.length && nx < 0; i++) if (on[i]) nx = i; if (s) { var b = s.querySelector(".tbn"); if (nx < 0) { if (b) b.remove(); } else { if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "btn tbn"; s.prepend(b); } if (b.textContent !== "Next: " + nm(nx, P[0][nx])) { b.dataset.tb = nx; b.textContent = "Next: " + nm(nx, P[0][nx]); } } } }
  }
  /* the list of lessons in a subject. list: slim lines, pics: small drawings, first: the lesson first and the list in a pop-up, now: buttons above the card */
  var H = document.documentElement, CHEV = '<svg class="lsv" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';
  function T() { return topic(state.view); }
  var SHORT = { milk: "Pick a milk, or learn to steam it.", brewing: "A recipe for every brewer.", beans: "Where coffee comes from.", drinks: "What goes into each drink.", world: "Coffee drinks from around the world." };
  /* groups of lessons fold up: one open at a time, starting with the one you were reading */
  function fold(g, sel) {
    if (g.dataset.fold) return; g.dataset.fold = 1; var L = [].filter.call(g.children, function (d) { return d.querySelector(".chips"); }); if (L.length < 2) return; g.classList.add("lgs");
    L.forEach(function (d) { var l = d.querySelector(".glabel"), n = l && l.firstChild ? l.firstChild.textContent.trim() : "Lessons", b = document.createElement("button"), c = d.querySelectorAll("[data-item]").length, x = l && l.firstElementChild; b.type = "button"; b.className = "lgh"; b.innerHTML = "<b></b><small>" + c + (c === 1 ? " lesson" : " lessons") + "</small>" + CHEV; b.firstChild.textContent = n; d.classList.add("lg"); d.prepend(b); if (l) { if (x) { l.innerHTML = ""; l.appendChild(x); } else l.remove(); } });
    var o = L.filter(function (d) { return sel && d.querySelector('[data-item="' + sel + '"]'); })[0] || L[0]; L.forEach(function (d) { d.classList.toggle("open", d === o); d.firstChild.setAttribute("aria-expanded", d === o); });
  }
  function lessons(ls) {
    var g = root.querySelector(":scope>.groups"), t = g && T(), old = root.querySelector(":scope>.lsback"); H.classList.toggle("ls-on", !!t); if (!t) return;
    if (ls === "now") { if (old) old.remove(); return; }
    if (ls === "pics" && !g.dataset.pics) { g.dataset.pics = 1; g.querySelectorAll("[data-item]").forEach(function (b) { var it = t.items.filter(function (x) { return x.id === b.dataset.item; })[0], s = document.createElement("i"); s.className = "lspic"; s.setAttribute("aria-hidden", "true"); s.innerHTML = art(it.art, t.id, it.id); s.querySelectorAll(".rv").forEach(function (x) { x.classList.remove("rv"); }); b.prepend(s); }); }
    fold(g, state.sel[t.id]);
    var th = root.querySelector(":scope>.thead"), tp = th && th.querySelector("p"), tq = th && th.querySelector(".btn");
    if (tp && !tp.dataset.s) { tp.dataset.s = 1; tp.textContent = SHORT[t.id] || tp.textContent.split(/\. /)[0].replace(/\.$/, "") + "."; if (tq) { tq.setAttribute("aria-label", tq.textContent.trim()); tq.textContent = "Quiz me"; } }
    var i = t.items.findIndex(function (x) { return x.id === state.sel[t.id]; }); if (i < 0) i = 0;
    var h = ls === "first" ? "<span><b>" + t.items[i].name + "</b><small>" + (i + 1) + " of " + t.items.length + " · All lessons</small></span>" + CHEV : "← All lessons";
    if (!old) { old = document.createElement("button"); old.type = "button"; old.className = "lsback"; var a = root.querySelector(":scope>.pinfo") || g.nextElementSibling; a.before(old); }
    if (old.dataset.h !== h) { old.dataset.h = h; old.innerHTML = h; if (ls === "first") { old.setAttribute("aria-haspopup", "dialog"); } }
    stick();
  }
  /* Lesson first: the drop-down sits beside Siopao, then stays under the top bar while you scroll */
  function stick() { var b = root.querySelector(":scope>.lsback"), t = document.querySelector(".inapp-back"); if (!b || !t) return; var y = t.offsetHeight; if (stick.y !== y) H.style.setProperty("--ib", (stick.y = y) + "px"); b.classList.toggle("stuck", scrollY > 4 && b.getBoundingClientRect().top <= y + 1); }
  function openList() { var m = document.createElement("div"), sn = root.querySelector(".subnav"); m.className = "locask lbox"; m.id = "lslist"; m.innerHTML = '<div class="locbox" role="dialog" aria-modal="true" aria-label="All lessons"><div class="lbh"><h3>' + T().title + '</h3><button type="button" data-lsx aria-label="Close">✕</button></div>' + (sn ? '<div class="subnav">' + sn.innerHTML + "</div>" : "") + '<div class="' + root.querySelector(".groups").className + '">' + root.querySelector(".groups").innerHTML + "</div></div>"; document.body.appendChild(m); m.querySelector("[data-lsx]").focus({ preventScroll: true }); }
  if (learn) {
    addEventListener("scroll", stick, { passive: true }); addEventListener("resize", stick);
    var card = function (on) { H.classList.toggle("ls-card", on); }, lsn = function () { return read().ls; }, top0 = function () { scrollTo({ top: 0, behavior: "instant" }); [30, 90, 180].forEach(function (m) { setTimeout(function () { if (lsn() !== "now" && H.classList.contains("ls-on")) scrollTo({ top: 0, behavior: "instant" }); }, m); }); };
    var _stc = window.scrollToCard; window.scrollToCard = function () { if (lsn() === "now") return _stc.apply(this, arguments); card(true); top0(); };
    window.addEventListener("click", function (e) {
      var q = function (s) { return e.target.closest && e.target.closest(s); }, ls = lsn(), b; if (ls === "now") return;
      if ((b = q("#lslist [data-item]"))) { e.stopPropagation(); var s = Object.assign({}, history.state); delete s.pop; history.replaceState(s, ""); document.getElementById("lslist").remove(); document.body.style.overflow = ""; state.sel[state.view] = b.dataset.item; render(); card(true); top0(); return; }
      if (q("#lslist") && (q("[data-lsx]") || e.target.id === "lslist")) { e.stopPropagation(); document.getElementById("lslist").remove(); return; }
      /* another part of the same subject: its lessons show right there in the list */
      if ((b = q("#lslist .subnav [data-go]"))) { e.stopPropagation(); document.getElementById("lslist").remove(); go(b.dataset.go); top0(); if (T()) setTimeout(openList, 30); return; }
      if ((b = q(".lgh"))) { e.stopPropagation(); var me = b.parentNode, was = me.classList.contains("open"); [].forEach.call(me.parentNode.children, function (d) { if (d.classList.contains("lg")) { var on = d === me && !was; d.classList.toggle("open", on); d.firstChild.setAttribute("aria-expanded", on); } }); return; }
      if (q(".lsback")) { e.stopPropagation();
        if (ls === "first") openList();
        else if (history.state && history.state.lsc) history.back(); else { card(false); top0(); } return; }
      if ((b = q(".groups [data-item]"))) { history.replaceState(Object.assign({}, history.state, { lsl: 1 }), ""); var h0 = location.hash; setTimeout(function () { if (location.hash === h0) history.pushState({ bc: 1, v: state.view, lsc: 1 }, ""); else history.replaceState(Object.assign({}, history.state, { lsc: 1 }), ""); card(true); top0(); }, 0); return; }
      if ((b = q("[data-fgo],[data-go]"))) card(!!(b.dataset.fitem || b.dataset.item || b.dataset.dtgo)); else if (q("[data-item],[data-dtgo],[data-path]")) card(true);
    }, true);
    window.addEventListener("popstate", function (e) { if (e.state && e.state.lsl) { card(false); top0(); } });
    window.addEventListener("message", function (e) { var d = e.data || {}; if (e.origin === location.origin && d.bcCard) { card(d.bcCard.split("/").length > 1); } else if (d.bcTab) card(false); });
  }
  /* Earlier news: a topic menu, search and refresh in one line, then slim stories, six at first */
  var NALL = false;
  function earlier() {
    var g = root.querySelector(":scope>.newsgrid"), c = root.querySelector(":scope>.chips"), h = root.querySelector(":scope>.thead .hact"); if (!g || !c || !h) return;
    if (!h.querySelector("select")) { var s = document.createElement("select"); s.className = "nsel"; s.setAttribute("aria-label", "News topic"); [].forEach.call(c.querySelectorAll("[data-cat]"), function (b) { var o = document.createElement("option"); o.value = b.dataset.cat; o.textContent = b.dataset.cat === "All" ? "All topics" : b.dataset.cat; o.selected = b.getAttribute("aria-pressed") === "true"; s.appendChild(o); }); s.addEventListener("change", function () { var b = c.querySelector('[data-cat="' + s.value + '"]'); AT.news = 1; if (b) b.click(); }); h.prepend(s); [].forEach.call(h.querySelectorAll(".pill"), function (b) { b.setAttribute("aria-label", b.textContent.trim()); }); }
    var L = g.querySelectorAll(".ncard"), m = g.querySelector(".nmore"); [].forEach.call(L, function (x, i) { x.classList.toggle("nhid", !NALL && i > 5); slim(x); });
    function slim(x) { if (x.dataset.slim) return; x.dataset.slim = 1; var v = x.querySelector("svg"), n = x.querySelector(".nsrc"); if (v) v.setAttribute("preserveAspectRatio", "xMidYMid slice"); if (n) [].forEach.call(n.childNodes, function (k) { if (k.nodeType === 3) k.nodeValue = k.nodeValue.replace(/^\s*Source:\s*/, "").replace(/,\s*\d{4}\s*$/, ""); }); }
    if (!earlier.on) { earlier.on = true; document.addEventListener("input", function (e) { if (e.target.id === "fq-news") document.querySelectorAll("#fout .ncard").forEach(slim); }); }
    if (L.length > 6 && !NALL) { if (!m) { m = document.createElement("button"); m.type = "button"; m.className = "nmore"; m.textContent = "Show " + (L.length - 6) + " more"; m.addEventListener("click", function () { NALL = true; earlier(); }); g.appendChild(m); } } else if (m) m.remove();
  }
  /* when everything on a page (or tab) already fits above the bottom menu, there is nothing to scroll to, so the scroller goes away.
     "snug" trims the gaps a little when only a few pixels are missing */
  var FT = 0;
  function low() {
    var b = 0, sv = root.querySelector(":scope>.savebar"), L = [].filter.call(root.children, function (e) { return e.offsetHeight && e !== sv; }).slice(-3);
    L.forEach(function (c) { [c].concat([].slice.call(c.querySelectorAll("*"))).forEach(function (e) {
      if (e.ownerSVGElement) return; var r = e.getBoundingClientRect(); if (r.width < 3 || !r.height) return; if (e.children.length && !/^(BUTTON|svg|A|IMG)$/.test(e.tagName)) { var s = getComputedStyle(e); if (!parseFloat(s.borderBottomWidth) && s.backgroundColor === "rgba(0, 0, 0, 0)") return; }
      b = Math.max(b, r.bottom + scrollY); }); });
    return b + (sv && sv.offsetHeight ? sv.offsetHeight + 8 : 0);
  }
  function fit() {
    FT = 0; var d = document.scrollingElement, n = !learn && document.querySelector(".nav"), t = learn ? innerHeight : n && n.offsetHeight ? n.getBoundingClientRect().top : innerHeight;
    /* measured with the scroller off, because a computer's scroller also makes the page narrower */
    H.classList.remove("snug"); H.classList.add("fits"); var over = d.scrollHeight - d.clientHeight;
    if (over > 0 && over <= 260) { var g = t - low(); if (g < 0 && g >= -48) { H.classList.add("snug"); g = t - low(); } if (g >= 0) { if (scrollY) scrollTo(0, 0); return; } }
    H.classList.remove("fits", "snug");
  }
  function fitSoon() { if (!FT) FT = setTimeout(fit, 40); }
  if (window.ResizeObserver) new ResizeObserver(fitSoon).observe(root);
  ["resize", "load"].forEach(function (x) { addEventListener(x, fitSoon); }); ["animationend", "transitionend", "toggle"].forEach(function (x) { root.addEventListener(x, fitSoon, true); });
  /* the journal's title row and tabs stay put; the tabs need to know how tall the row above them is */
  /* every page: the title stays put, and so do the search under it and the month; each needs the height of what is above it */
  var SR = window.ResizeObserver ? new ResizeObserver(function () { stay(); }) : null, SE = null;
  function stay() { var h = !learn && root.querySelector(":scope>.top:not(.hometop)"), l = h && h.nextElementSibling; if (!h) { SE = null; return; } if (!l || !l.classList.contains("lbar")) l = null; var a = h.offsetHeight; H.style.setProperty("--st", a + "px"); H.style.setProperty("--sl", a + (l ? l.offsetHeight : 0) + "px"); if (h !== SE && SR) { SE = h; SR.disconnect(); SR.observe(h); if (l) SR.observe(l); } }
  var HR = window.ResizeObserver ? new ResizeObserver(function (E) { var h = E[E.length - 1].target.offsetHeight; if (h) H.style.setProperty("--hh", h + "px"); }) : null, HE = null;
  function pin() { stay(); var h = !learn && root.querySelector(":scope>.hometop"); if (h && h !== HE) { HE = h; if (HR) { HR.disconnect(); HR.observe(h); } H.style.setProperty("--hh", h.offsetHeight + "px"); } }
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
  addEventListener("storage", function (e) { if (!e.key || e.key === K || e.key === "brewscool:theme") { put(); if (!learn && BC.redraw) BC.redraw(); } });
  BC.lay.set = function (o) { var c = read(); for (var k in o) c[k] = o[k]; if (window.BCPV) try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} put(); };
})(window.BC);
