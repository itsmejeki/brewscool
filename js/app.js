/* Brew's Cool app: journal, quick and detailed log, passport, month view, lists, weekly try, picks, syrups, backup */
(function () {
  "use strict";
  var BC = window.BC, KEY = "brewscool:v1";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var today = function () { return iso(new Date()); };
  var parse = function (s) { var p = (s || "").split("-"); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); };
  var DOW = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var nice = function (s) { var d = parse(s); return MON[d.getMonth()] + " " + d.getDate(); };

  /* true inside the installed app, so invites to get the app only show on the website */
  var INAPP = (function () {
    var y = false; try { y = ["standalone", "fullscreen", "minimal-ui"].some(function (m) { return matchMedia("(display-mode: " + m + ")").matches; }) || navigator.standalone === true || /^android-app:/.test(document.referrer) || sessionStorage.getItem("brewscool:inapp") === "1"; if (y) sessionStorage.setItem("brewscool:inapp", "1"); } catch (e) {} return y;
  })(), IOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  var MAIL = "mailto:hello@brewscool.com?subject=" + encodeURIComponent("I’d like to test Brew’s Cool") + "&body=" + encodeURIComponent("Hi Jeki! Please add me as a tester. This is the Gmail I use on my Android phone.");

  /* ---------- storage ---------- */
  var DB = { entries: [], syrups: [], finished: {}, v: 1 };
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && Array.isArray(o.entries)) DB = o; } catch (e) {} if (!Array.isArray(DB.syrups)) DB.syrups = []; if (!DB.finished) DB.finished = {}; DB.entries.forEach(fill); fixKeys(); if (!DB.me) DB.me = null; if (DB.backedN == null && DB.backed) DB.backedN = DB.entries.length; if (DB.backedN > DB.entries.length) DB.backedN = DB.entries.length; if (DB.remindN > DB.entries.length) DB.remindN = DB.entries.length; }
  /* older tastings may miss newer fields */
  function fill(e) { e.coffee = e.coffee || {}; e.place = e.place || {}; e.recipe = e.recipe || {}; e.tea = e.tea || {}; e.score = e.score || {}; e.flavors = e.flavors || []; e.photos = Array.isArray(e.photos) ? e.photos : []; if (e.pv && typeof e.pv !== "object") delete e.pv; return e; }
  /* how each photo was moved, zoomed and shaped; the log being edited wins over the saved one */
  BC.pv = function (id) { if (F && F.pv && F.pv[id] && /^#log/.test(location.hash)) return BC.shot.ok(F.pv[id]); for (var i = 0; i < DB.entries.length; i++) { var p = DB.entries[i].pv; if (p && p[id]) return BC.shot.ok(p[id]); } return null; };
  function editPhoto(e, id, after) {
    BC.photos.get(id).then(function (u) { if (!u) throw 0; mark(); var shut = function () { if (!$("#sheet")) unmark(); };
      BC.editPhoto(u, (e.pv || {})[id], e.photos.length > 1, function (v) { e.pv = e.pv || {}; e.pv[id] = v; shut(); after(); }, function (bad) { shut(); if (bad) toast("That photo couldn’t be opened."); }); }).catch(function () { toast("That photo couldn’t be opened."); });
  }
  function has(o) { return Object.keys(o || {}).some(function (k) { return o[k]; }); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); return true; } catch (e) { toast("Couldn’t save on this phone. Is storage full?"); return false; } }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* old Coffee Tasting Notebook / Brew's Cool journal entries → new shape */
  function fromOld(e) {
    var c = e.coffee || {}, b = e.brew || {}, cf = e.cafe || {}, fl = [];
    (e.notesKw || []).forEach(function (k) { fl.push(k); });
    if (e.scores) Object.keys(e.scores).forEach(function (k) { (e.scores[k].notes || []).forEach(function (n) { fl.push(n); }); });
    var seen = {}; fl = fl.filter(function (x) { x = String(x).toLowerCase(); if (seen[x]) return false; seen[x] = 1; return true; }).slice(0, 8);
    var sc = {}; if (e.scores) Object.keys(e.scores).forEach(function (k) { if (+e.scores[k].s) sc[k] = +e.scores[k].s; });
    var rc = { dose: b.dose || "", water: b.water || "", grind: b.grind || "", temp: b.temp || "", time: b.time || "", grinder: b.grinder || "", milk: b.milk && b.milk !== "None" ? b.milk : "", syrup: b.flavorNote || (b.syrups || []).concat(b.sweeteners || []).filter(function (x) { return x !== "Other"; }).join(", ") };
    return { serve: b.serve || "", again: !!e.again, recipe: rc, score: sc, id: e.id || uid(), date: e.date || today(), setting: e.setting === "cafe" ? "cafe" : e.setting === "home" ? "home" : "other",
      drink: e.drinkName || b.drink || cf.drink || "", method: b.method || "", rating: +e.overall || 0, fav: !!e.fav,
      coffee: { name: c.name || "", roaster: c.roaster || "", origin: c.origin || "", process: c.process || "", roast: c.roast || "" },
      place: { name: (cf.name || (e.setting === "work" ? "Work" : "")).trim(), location: cf.location || "" }, flavors: fl, notes: e.notes || "", created: e.created || Date.now() };
  }
  function normalize(e) { return (e && (e.brew || e.scores || e.cafe)) ? fill(fromOld(e)) : e && e.id ? fill(e) : null; }

  /* ---------- stamps ---------- */
  function methodOf(e) {
    if (BC.isTea(e)) return "";
    var keys = [(e.method || "").toLowerCase(), (e.drink || "").toLowerCase()];
    for (var i = 0; i < BC.METHODS.length; i++) { var m = BC.METHODS[i]; for (var k = 0; k < keys.length; k++) if (keys[k] && (m[0].toLowerCase() === keys[k] || m[2].indexOf(keys[k]) >= 0)) return m[0]; }
    return "";
  }
  function drinkOf(e) { if (BC.isTea(e)) return ""; var d = (e.drink || "").toLowerCase(); for (var i = 0; i < BC.DRINKS.length; i++) if (BC.DRINKS[i].toLowerCase() === d) return BC.DRINKS[i]; return ""; }
  /* tea stamps are extra: they never change the 72 coffee stamps */
  function teaStamps(list) { var S = {}; list.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (e) { var t = BC.teaOf(e); if (t && !S[t]) S[t] = e.date; }); return S; }
  function stampsOf(list) {
    var S = { methods: {}, drinks: {}, origins: {}, processes: {} };
    var since = DB.vols && DB.vols.length ? DB.vols[DB.vols.length - 1].at : 0;
    list.filter(function (e) { return !since || (e.created || 0) > since; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (e) {
      var m = methodOf(e), d = drinkOf(e), o = e.coffee && e.coffee.origin, p = e.coffee && e.coffee.process;
      if (m && !S.methods[m]) S.methods[m] = e.date;
      if (d && !S.drinks[d]) S.drinks[d] = e.date;
      if (o && BC.ORIGINS.indexOf(o) >= 0 && !S.origins[o]) S.origins[o] = e.date;
      if (p && BC.PROCESSES.indexOf(p) >= 0 && !S.processes[p]) S.processes[p] = e.date;
    });
    return S;
  }
  var count = function (S) { return Object.keys(S.methods).length + Object.keys(S.drinks).length + Object.keys(S.origins).length + Object.keys(S.processes).length; };
  var PAGES = [["methods", "Brew methods"], ["drinks", "Drinks"], ["origins", "Origins"], ["processes", "Process"]];
  var TOTAL = BC.METHODS.length + BC.DRINKS.length + BC.ORIGINS.length + BC.PROCESSES.length;
  function rankOf(n) { var r = "New taster"; BC.MILESTONES.forEach(function (m) { if (n >= m.n) r = m.name; }); return n >= TOTAL ? "Golden" : r; }
  /* the badge by your name; a golden passport keeps its star even after you start a new one */
  /* "Espresso at home" + "Pour-over at home" read better as one tag */
  function homeTags(T) { var H = T.filter(function (x) { return / at home$/.test(x); }); if (H.length < 2) return T; return T.filter(function (x) { return H.indexOf(x) < 0; }).concat(H.map(function (x, i) { x = x.replace(/ at home$/, ""); return i && !/^[A-Z][a-z]*[A-Z]|^V60/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x; }).join(", ") + " at home"); }
  function level() { var r = (DB.vols || []).length ? "Golden" : rankOf(count(stampsOf(DB.entries))); return BC.BADGES[r] ? r : ""; }
  function badged(html, size) { var l = level(); return l ? '<span class="avw">' + html + '<span class="avb">' + BC.badge(l, size) + "</span></span>" : html; }
  function pageDone(S, k) { return Object.keys(S[k]).length >= catalog(k).length; }
  function stampSVG(icon, got, rot) {
    var ring = got ? "#8A5A3B" : "#B3A397", ink = got ? "#6B4530" : "#C9BCB1";
    return '<svg viewBox="0 0 64 64" aria-hidden="true" style="transform:rotate(' + (got ? rot : 0) + 'deg)"><circle cx="32" cy="32" r="29" fill="' + (got ? "#F6E7D2" : "none") + '" stroke="' + ring + '" stroke-width="2.6"' + (got ? "" : ' stroke-dasharray="5 4"') + '/>' +
      (got ? '<circle cx="32" cy="32" r="24" fill="none" stroke="' + ring + '" stroke-width="1.2" stroke-dasharray="2 3"/>' : "") +
      '<g transform="translate(12 12)" fill="none" stroke="' + ink + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + BC.ICONS[icon] + '"/></g></svg>';
  }
  var ROT = [-8, 6, -4, 9, -6, 4, -10, 7];
  function stampBtn(kind, name, icon, date, i) {
    var got = !!date;
    return '<button type="button" class="stamp' + (got ? "" : " no") + '" data-act="stamp" data-kind="' + kind + '" data-name="' + esc(name) + '" aria-label="' + esc(name) + (got ? ", stamped " + nice(date) : ", not stamped yet") + '">' + stampSVG(icon, got, ROT[i % ROT.length]) + "<span>" + esc(name) + "</span></button>";
  }
  function catalog(kind) {
    if (kind === "teas") return BC.TEAS.map(function (t) { return [t[0], "tea"]; });
    if (kind === "methods") return BC.METHODS.map(function (m) { return [m[0], m[1]]; });
    if (kind === "drinks") return BC.DRINKS.map(function (d) { return [d, BC.DRINK_ICON(d)]; });
    if (kind === "origins") return BC.ORIGINS.map(function (o) { return [o, "bean"]; });
    return BC.PROCESSES.map(function (p) { return [p, "drop"]; });
  }

  /* ---------- helpers for views ---------- */
  var LOGO = function (cls) { return '<svg class="' + (cls || "") + '" viewBox="0 0 96 96" aria-hidden="true"><circle cx="50" cy="52" r="36" fill="var(--crema)"/><g fill="none" stroke="var(--ink)" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22,50 H66 V58 C66,70 58,76 44,76 C30,76 22,70 22,58Z" fill="var(--card)"/><path d="M66,54 C77,54 77,68 64,68"/><path d="M14,82 H74"/><path d="M34,42 c-5,-5 5,-9 0,-14"/><path d="M47,42 c-5,-5 5,-9 0,-14"/><g class="stp"><g transform="rotate(-14 72 28)"><circle cx="72" cy="28" r="15" fill="var(--coral)"/><circle cx="72" cy="28" r="10.5" stroke="var(--card)" stroke-width="2.2" stroke-dasharray="3 3"/><path d="M66,28.5 l4,4 l8,-8.5" stroke="var(--card)" stroke-width="3.4"/></g></g></g></svg>'; };
  function stars(r) { if (!r) return '<span class="small muted">Not rated</span>'; var f = Math.floor(r), h = r - f >= .5, s = ""; for (var i = 0; i < 5; i++) s += i < f ? "★" : (i === f && h ? "½" : "☆"); return '<span class="stars" aria-label="' + r + ' of 5 stars">' + s + "</span>"; }
  function title(e) { return e.drink || e.coffee.name || e.tea && e.tea.name || "Tasting"; }
  function sub(e) { var a = [e.setting === "cafe" ? (e.place.name || "Café") : e.setting === "home" ? "Home" : (e.place.name || "Somewhere else")]; if (e.coffee.name && e.drink) a.push(e.coffee.name); if (e.tea && e.tea.name && e.drink) a.push(e.tea.name); if (e.flavors.length) a.push(e.flavors.slice(0, 2).join(", ")); return a.join(" · "); }
  function thumb(e) { return e.photos && e.photos.length ? '<span class="th" data-phbox><img alt="" data-ph="' + esc(e.photos[0]) + '"></span>' : ""; }
  function avSVG(size, label) { return BC.avatar(DB.me && DB.me.av, size, label); }
  function meBtn() { return DB.me && DB.me.av ? badged('<a class="avbtn" href="#me" aria-label="My profile' + (level() ? ", " + level() + " badge" : "") + '">' + avSVG(52) + "</a>", 25) : '<a class="mebtn" href="#me" aria-label="My profile"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/></svg>Me</a>'; }
  function taste() { var t = DB.me && DB.me.taste; return t && ((t.flavors || []).length || (t.roast && t.roast !== "Not sure") || (t.drink || []).length) ? t : null; }
  function row(e) { return '<button type="button" class="row" data-act="open" data-id="' + e.id + '">' + (e.fav ? '<span class="heart" aria-label="Favorite">♥</span>' : "") + thumb(e) + '<span class="mid"><b>' + (BC.isTea(e) ? '<i class="tleaf" role="img" aria-label="Tea">' + LEAF + "</i>" : "") + esc(title(e)) + "</b><span>" + esc(nice(e.date) + " · " + sub(e)) + "</span></span>" + stars(e.rating) + "</button>"; }
  function sorted() { return DB.entries.slice().sort(function (a, b) { return a.date === b.date ? (b.created || 0) - (a.created || 0) : (a.date < b.date ? 1 : -1); }); }
  function weekStart(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); return x; }
  function streak() {
    var weeks = {}; DB.entries.forEach(function (e) { weeks[iso(weekStart(parse(e.date)))] = 1; });
    var w = weekStart(new Date()), n = 0; if (!weeks[iso(w)]) w.setDate(w.getDate() - 7);
    while (weeks[iso(w)]) { n++; w.setDate(w.getDate() - 7); } return n;
  }

  function mkey(d) { return iso(d).slice(0, 7); }
  function inMonth(k) { return sorted().filter(function (e) { return e.date.slice(0, 7) === k; }); }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function groupBy(list, f) { var o = {}, out = []; list.forEach(function (e) { var k = f(e); if (!k) return; if (!o[k]) { o[k] = []; out.push(o[k]); } o[k].push(e); }); return out; }
  function bagSVG(c, w) { return '<svg width="' + (w || 46) + '" height="' + Math.round((w || 46) * 1.26) + '" viewBox="0 0 62 78" aria-hidden="true" style="flex:none"><path d="M10 8 H52 L53 70 Q53 74 49 74 H13 Q9 74 9 70Z" fill="#F4E6CF" stroke="#2A1E1A" stroke-width="2.4" stroke-linejoin="round"/><circle cx="31" cy="13" r="2" fill="#0F7F78" stroke="#2A1E1A" stroke-width="1.4"/><path d="M10 23 H52 V33 H10Z" fill="' + c + '" stroke="#2A1E1A" stroke-width="2"/><g transform="translate(31 53) rotate(-18)"><ellipse rx="9" ry="12.5" fill="#5A3A22" stroke="#2A1E1A" stroke-width="2"/><path d="M0 -11 C-5 -4 5 4 0 11" stroke="#D9B27C" stroke-width="2" fill="none" stroke-linecap="round"/></g></svg>'; }
  var BAGC = ["#F2C75F", "#F07A5F", "#8FD3A8", "#7CC4E8", "#F2A0C0"];
  function newStamps(test) { var S = stampsOf(DB.entries), out = []; ["methods", "drinks", "origins", "processes"].forEach(function (k) { Object.keys(S[k]).forEach(function (n) { if (test(S[k][n])) out.push([k, n]); }); }); return out; }
  function back(t, small, to) { return '<header class="top"><a class="rbtn" href="' + (to || "#journal") + '" aria-label="Back">←</a><div class="ttl"><b>' + t + "</b>" + (small ? "<small>" + small + "</small>" : "") + "</div></header>"; }

  /* ---------- coffee bags ----------
     A coffee is its name + roaster, compared without caps, accents, dots or extra spaces.
     A bag is that coffee at home; when a finished one is bought again it becomes bag 2 (e.bag). Cups out are listed by place. */
  function plain(t) { var r = String(t || "").toLowerCase(), s = r.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'`.]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9\u0080-\uffff]+/g, " ").trim(); return s || r.trim(); }
  function coffeeKey(c) { return plain(c.name) + "|" + plain(c.roaster); }
  function bagKeyN(k, n) { return k + (n > 1 ? "~" + n : ""); }
  function bagKey(e) { return bagKeyN(coffeeKey(e.coffee), +e.bag || 1); }
  function fixKeys() { var o = {}; Object.keys(DB.finished).forEach(function (k) { var m = /^([^|]*)\|?([\s\S]*?)(?:~(\d+))?$/.exec(k); o[bagKeyN(plain(m[1]) + "|" + plain(m[2]), +m[3] || 1)] = DB.finished[k]; }); DB.finished = o; }
  function atHome(e) { return e.setting === "home" && !!e.coffee.name; }
  function homeBags(not) { return groupBy(sorted().filter(function (e) { return atHome(e) && e.id !== not; }), bagKey); }
  function cupsOf(k) { return DB.entries.filter(function (e) { return e.coffee.name && coffeeKey(e.coffee) === k; }).length; }
  /* the bag a home cup belongs to: the first one not finished yet, or a new one */
  function bagOf(c, date, not) {
    var k = coffeeKey(c), max = 0, n, f; DB.entries.forEach(function (x) { if (atHome(x) && x.id !== not && coffeeKey(x.coffee) === k) max = Math.max(max, +x.bag || 1); });
    for (n = 1; n <= Math.max(1, max); n++) { f = DB.finished[bagKeyN(k, n)]; if (!f || (date <= f && date !== today())) return n; }
    return n;
  }
  function details(L) { var c = {}; L.forEach(function (x) { Object.keys(x.coffee).forEach(function (k) { if (!c[k]) c[k] = x.coffee[k] || ""; }); }); return c; }
  function useCoffee(f, L, n) { f.coffee = Object.assign({ name: "", roaster: "", origin: "", process: "", roast: "" }, details(L)); f.bagk = coffeeKey(f.coffee); f.cn = f.cd = f.cf = false; if (f.setting === "home") f.bag = n || bagOf(f.coffee, f.date, f.id); }

  /* which spellings are probably the same coffee? Only ever a question; nothing is combined without a yes */
  var FILL = /^(coffees?|cafe|roasters?|roastery|roasting|co|company|llc|the|blend|beans?)$/;
  function core(t) { var w = plain(t).split(" ").filter(Boolean), c = w.filter(function (x) { return !FILL.test(x); }); return c.length ? c : w; }
  function lev(a, b) { var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var q = [i]; for (j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
  function near(a, b) { a = a.join(""); b = b.join(""); var m = Math.min(a.length, b.length); return a === b || m >= 5 && Math.abs(a.length - b.length) < 3 && lev(a, b) <= (m >= 8 ? 2 : 1); }
  function within(a, b) { return a.length > 1 && a.length < b.length && a.every(function (x) { return b.indexOf(x) >= 0; }); }
  /* grades like AA and AB, or two short words, are real differences and not typos */
  function grade(a, b) { return a.length === b.length && a.some(function (x, i) { return x !== b[i] && Math.min(x.length, b[i].length) < 4; }); }
  function alike(a, b) {
    var na = core(a.name), nb = core(b.name), ra = core(a.roaster), rb = core(b.roaster), ta = na.concat(ra), tb = nb.concat(rb), dig = function (t) { return t.filter(function (x) { return /\d/.test(x); }).sort().join(); }, dec = function (t) { return t.indexOf("decaf") >= 0; };
    if (dig(ta) !== dig(tb) || dec(ta) !== dec(tb) || a.origin && b.origin && a.origin !== b.origin) return false;
    var set = function (t) { return t.filter(function (x, i) { return t.indexOf(x) === i; }).sort().join(" "); };
    if (set(ta) === set(tb)) return true;
    return (!ra.length || !rb.length || near(ra, rb)) && (near(na, nb) && !grade(na, nb) || within(na, nb) || within(nb, na));
  }
  function coffees() { return groupBy(sorted().filter(function (e) { return e.coffee.name; }), function (e) { return coffeeKey(e.coffee); }).map(function (g) { return Object.assign(details(g), { k: coffeeKey(g[0].coffee), n: g.length }); }); }
  function pairKey(a, b) { return [a, b].sort().join("¦"); }
  function dupes() {
    var C = coffees(), no = DB.notsame || [], own = C.map(function (x, i) { return i; }), i, j; if (C.length > 400) return [];
    var root = function (x) { while (own[x] !== x) x = own[x]; return x; };
    for (i = 0; i < C.length; i++) for (j = i + 1; j < C.length; j++) if (no.indexOf(pairKey(C[i].k, C[j].k)) < 0 && alike(C[i], C[j])) own[root(j)] = root(i);
    return groupBy(C.map(function (x, k) { x.g = "g" + root(k); return x; }), function (x) { return x.g; }).filter(function (g) { return g.length > 1; });
  }
  var MG = null, UNDO = null;
  function bestName(L) { return L.slice().sort(function (a, b) { return (b.roaster ? 1 : 0) - (a.roaster ? 1 : 0) || b.n - a.n; })[0]; }
  function mergeBox() {
    if (UNDO) return '<section class="sec"><div class="item mgb" role="status"><b class="big">Combined!</b><span>' + esc(UNDO.t) + " now has " + plural(UNDO.n, "cup") + '.</span><div class="btnrow"><button type="button" class="btn y" data-act="mg-ok">Looks good</button><button type="button" class="btn" data-act="mg-undo">Undo</button></div></div></section>';
    var D = MG && MG.all ? [] : dupes(), L = MG && MG.all ? coffees() : D[0]; if (!L) return "";
    if (!MG || !MG.all) { var id = L.map(function (x) { return x.k; }).sort().join("¦"); if (!MG || MG.id !== id) { MG = { id: id, on: {} }; L.forEach(function (x) { MG.on[x.k] = 1; }); } }
    var on = L.filter(function (x) { return MG.on[x.k]; }), best = on.filter(function (x) { return x.k === MG.keep; })[0] || (on.length ? bestName(on) : null), ok = on.length > 1;
    return '<section class="sec"><div class="item mgb"><b class="big">' + (MG.all ? "Which ones are the same coffee?" : "Are these the same coffee?") + '</b><div class="mgl">' + L.map(function (x) { var o = !!MG.on[x.k]; return '<button type="button" role="checkbox" aria-checked="' + o + '" data-act="mg-tog" data-k="' + esc(x.k) + '"><i aria-hidden="true">' + (o ? "✓" : "") + "</i><span><b>" + esc(x.name) + "</b><small>" + esc([x.roaster || "No roaster", plural(x.n, "cup")].join(" · ")) + "</small></span></button>"; }).join("") + "</div>" +
      (ok ? '<span class="flabel">Keep which name?</span><div class="chips">' + on.map(function (x) { return '<button type="button" class="chip mgk" data-act="mg-keep" data-k="' + esc(x.k) + '" aria-pressed="' + (x === best) + '">' + esc(x.name + (x.roaster ? ", " + x.roaster : "")) + "</button>"; }).join("") + "</div>" : '<span class="small">Pick at least two.</span>') +
      '<div class="btnrow"><button type="button" class="btn y" data-act="mg-yes"' + (ok ? "" : " disabled") + ">" + (MG.all ? "Combine them" : "Yes, combine them") + '</button><button type="button" class="btn" data-act="' + (MG.all ? "mg-close" : "mg-no") + '">' + (MG.all ? "Cancel" : "No, they’re different") + '</button></div><span class="small muted">No logs get deleted. They just share one name.</span></div></section>';
  }
  function mergeNow() {
    var C = coffees(), on = C.filter(function (x) { return MG.on[x.k]; }); if (on.length < 2) return;
    var keep = on.filter(function (x) { return x.k === MG.keep; })[0] || bestName(on), rs = keep.roaster || (on.filter(function (x) { return x.roaster; })[0] || {}).roaster || "", old = {}, fin = Object.assign({}, DB.finished), bags = {}, n = 0;
    DB.entries.forEach(function (e) { var k = e.coffee.name && coffeeKey(e.coffee); if (!k || !MG.on[k]) return; if (atHome(e)) { var b = +e.bag || 1; (bags[b] = bags[b] || {})[bagKey(e)] = 1; } old[e.id] = [e.coffee.name, e.coffee.roaster]; e.coffee.name = keep.name; e.coffee.roaster = rs; n++; });
    on.forEach(function (x) { Object.keys(DB.finished).forEach(function (k) { if (k.replace(/~\d+$/, "") === x.k) delete DB.finished[k]; }); });
    var nk = coffeeKey({ name: keep.name, roaster: rs }); Object.keys(bags).forEach(function (b) { var ks = Object.keys(bags[b]); if (ks.every(function (k) { return fin[k]; })) DB.finished[bagKeyN(nk, +b)] = ks.map(function (k) { return fin[k]; }).sort().pop(); });
    UNDO = { old: old, fin: fin, t: keep.name, n: n }; MG = null; save();
  }
  /* cups had out: the coffees of each place, newest place first */
  function samePlace(a, b) { return a.setting === b.setting && plain(a.place.name) === plain(b.place.name); }
  function vOut() {
    var P = groupBy(sorted().filter(function (e) { return e.setting !== "home" && e.coffee.name; }), function (e) { return e.setting + "|" + plain(e.place.name); });
    return '<p class="small muted" style="text-align:center;margin:12px 0 4px">Coffees you had away from home, by place</p>' + (P.map(function (p) { var G = groupBy(p, function (e) { return coffeeKey(e.coffee); }); return '<section class="sec"><h2 class="bagpl">' + esc(p[0].place.name || (p[0].setting === "cafe" ? "A café" : "Somewhere else")) + "</h2>" + G.map(function (g, i) { var c = details(g); return '<article class="item"><div class="rowx">' + bagSVG(BAGC[i % 5]) + '<div class="mid"><b class="big">' + esc(c.name) + '</b><span class="muted small">' + esc([c.roaster, c.origin, c.process, c.roast].filter(Boolean).join(" · ") || "No details yet") + "</span><span><b>" + plural(g.length, "cup") + "</b> · last on " + nice(g[0].date) + '</span></div></div><div class="btnrow"><button class="btn y" data-act="bag-log" data-id="' + g[0].id + '">Log it again</button></div></article>'; }).join("") + "</section>"; }).join("") || '<div class="empty">Nothing here yet. When you log a café drink, add the coffee they used.</div>');
  }

  /* ---------- this week's try ---------- */
  function tryDone(t, e, before) {
    var k = t[1], v = t[2];
    if (k === "m") return methodOf(e) === v; if (k === "d") return drinkOf(e) === v;
    if (k === "p") return e.coffee.process === v; if (k === "o") return e.coffee.origin === v;
    if (k === "r") return e.coffee.roast === v;
    if (v === "flavors") return e.flavors.length >= 3;
    return e.setting === "cafe" && !!e.place.name && !before.some(function (x) { return x.setting === "cafe" && (x.place.name || "").trim().toLowerCase() === e.place.name.trim().toLowerCase(); });
  }
  function weekTry() {
    var ws = weekStart(new Date()), w = iso(ws), T = BC.TRIES, sh = DB.tryShift && DB.tryShift.w === w ? DB.tryShift.n : 0;
    var before = DB.entries.filter(function (e) { return e.date < w; }), week = DB.entries.filter(function (e) { return e.date >= w; });
    var n = Math.round(Date.UTC(ws.getFullYear(), ws.getMonth(), ws.getDate()) / 6048e5), order = [];
    for (var i = 0; i < T.length; i++) order.push(T[(n + i) % T.length]);
    /* skip what was already tried before this week */
    var open = order.filter(function (t) { return t[1] === "x" || !before.some(function (e) { return tryDone(t, e, []); }); });
    if (!open.length) open = order;
    var t = open[sh % open.length];
    return { t: t, done: week.filter(function (e) { return tryDone(t, e, before); })[0] || null };
  }
  /* ---------- want to try: starred in the lessons, shown here; a tap opens the recipe ---------- */
  var WKEY = "brewschool:drink-want", WALL = false;
  /* something the person typed themselves is kept in the same list as "own:Maple latte", with the café and town on their own lines */
  function ownWant(id) { var o = String(id).slice(4).split("\n"), n = o[0], k = BC.DRINK_ICON(n), d = k === "latte" && /tea|chai|matcha|hojicha/i.test(n) ? "cup" : k; return [id, "own", n, "", '<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="#FFF8EC"/><path transform="translate(51 31) scale(1.45)" d="' + BC.ICONS[d] + '" fill="none" stroke="#2A1E1A" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>', o[1] || "", o[2] || ""]; }
  function wants() { var w = []; try { w = JSON.parse(localStorage.getItem(WKEY) || "[]"); } catch (e) {} return (Array.isArray(w) ? w : []).map(function (id) { return typeof id === "string" && /^own:./.test(id) ? ownWant(id) : BC.GUIDE.filter(function (g) { return g[0] === id; })[0]; }).filter(Boolean).reverse(); }
  function addWant(id) {
    var ids = wants().map(function (x) { return x[0]; }).reverse(), k = function (g) { return plain(g[2]) + "|" + plain(g[5]); }, me = /^own:/.test(id) ? k(ownWant(id)) : "";
    if (ids.indexOf(id) >= 0 || (me && wants().some(function (g) { return g[1] === "own" && k(g) === me; }))) return "That one’s already on your list";
    setWants(ids.concat(id)); return "Added to your list";
  }
  /* the Add sheet: look through the recipes, or type a drink from a café */
  var ALSO = { "w-suada": "Vietnamese iced coffee phin", "w-egg": "Vietnamese ca phe trung", "w-barako": "Filipino Philippines Batangas", "w-kaapi": "Indian South India", "w-cafecito": "Cuban Cuba", "w-olla": "Mexican Mexico cinnamon", "w-yuenyeung": "Hong Kong coffee milk tea", "w-frappe": "Greek Greece iced", "w-buna": "Ethiopian Ethiopia", "w-qahwa": "Arab cardamom", "w-irish": "whiskey cream", "d-dalgona": "Korean whipped", "d-mocha": "chocolate", "d-spanish": "condensed milk", "d-salt": "Vietnam", "d-coldfoam": "iced", "d-shaken": "iced brown sugar", "d-tonic": "iced", "b-chai": "chai tea latte Indian spiced", "b-matcha": "matcha latte Japanese green", "b-hojicha": "roasted Japanese green", "b-iced": "iced tea" };
  function wantFind(q) { q = (q || "").trim(); return BC.GUIDE.map(function (g, i) { return { g: g, i: i, s: q ? BC.find.score(q, g[2], ALSO[g[0]] || "") : 1 }; }).filter(function (x) { return x.s; }).sort(function (a, b) { return b.s - a.s || a.i - b.i; }).map(function (x) { return x.g; }); }
  function wantRows(q) {
    q = (q || "").replace(/\s+/g, " ").trim(); var L = wantFind(q), on = wants().map(function (g) { return g[0]; });
    return '<button type="button" class="waddb" data-act="want-own"><b aria-hidden="true">+</b><span>' + (q ? "Add “" + esc(q) + "” from a café" : "Add a drink from a café") + "</span></button>" +
      (L.length ? '<b class="wlab" role="status">' + (q ? plural(L.length, "recipe") + " in the app" : "Recipes in the app") + "</b>" : '<p class="wlab" role="status" style="margin:0">No recipe for that yet, but you can still add it.</p>') + L.map(function (g) {
      var has = on.indexOf(g[0]) >= 0; return '<button type="button" class="wrow wgo" data-act="want-pick" data-v="' + g[0] + '"' + (has ? " disabled" : "") + '><i aria-hidden="true">' + wantPic(g) + "</i><span><b>" + esc(g[2]) + "</b><small>" + (has ? "On your list" : "Add to my list") + "</small></span></button>"; }).join("");
  }
  var WHEAD = function (t) { return '<div class="ehead"><h2 style="margin:0;font-size:calc(24px*var(--fh))">' + t + '</h2><button type="button" class="wx" data-act="close" aria-label="Close">✕</button></div>'; };
  function wantSheet(q) {
    openSheet('<div class="wsh">' + WHEAD("What do you want to try?") + '<label class="sr" for="w-q">Search drinks</label><input class="in" id="w-q" type="text" maxlength="60" autocomplete="off" enterkeyhint="search" placeholder="Search or type a drink" value="' + esc(q || "") + '"><div class="wlist" id="w-list">' + wantRows(q) + "</div></div>"); $("#sheet").classList.add("wantsh"); fitSheet();
  }
  function wantOwn(q) {
    openSheet('<div class="wsh">' + WHEAD("Add a drink from a café") + '<div class="field"><label for="w-dr">Drink</label><input class="in" id="w-dr" maxlength="60" autocomplete="off" placeholder="e.g. Maple latte" value="' + esc(q || "") + '"></div><div class="field"><label for="w-pn">Café name (optional)</label><input class="in" id="w-pn" maxlength="80" autocomplete="off"><div id="w-ps"></div></div><div class="field"><label for="w-pl">Town or address (optional)</label><input class="in" id="w-pl" maxlength="120" autocomplete="off"></div><div class="btnrow"><button type="button" class="btn c" data-act="want-save">Add to my list</button><button type="button" class="link" data-act="want-back">Back to search</button></div></div>'); $("#sheet").classList.add("wantsh"); fitSheet();
    var f = $(q ? "#w-pn" : "#w-dr"); f.focus({ preventScroll: true });
  }
  /* cafés already in the journal, so nobody types an address twice */
  function wantSpots(q) {
    q = (q || "").trim(); var L = !q ? [] : spotsOf().filter(function (g) { return g[0].setting === "cafe"; }).map(function (g) { return { v: g[0].place.name, l: locOf(g), s: BC.find.score(q, g[0].place.name, "") }; }).filter(function (x) { return x.s && x.v !== q; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
    return L.length ? '<div class="wsug">' + L.map(function (x) { return '<button type="button" data-act="want-spot" data-v="' + esc(x.v) + '" data-l="' + esc(x.l || "") + '"><b>' + esc(x.v) + "</b>" + (x.l ? "<small>" + esc(x.l) + "</small>" : "") + "</button>"; }).join("") + "</div>" : "";
  }
  /* keep the sheet above the keyboard */
  function fitSheet() { var s = $("#sheet.wantsh"), v = window.visualViewport; if (!s || !v) return; var up = innerHeight - v.height > 120 && v.scale < 1.05; s.style.top = up ? v.offsetTop + "px" : ""; s.style.bottom = up ? "auto" : ""; s.style.height = up ? v.height + "px" : ""; }
  if (window.visualViewport) ["resize", "scroll"].forEach(function (t) { visualViewport.addEventListener(t, fitSheet); });
  document.addEventListener("input", function (e) { if (e.target.id === "w-q") { $("#w-list").innerHTML = wantRows(e.target.value); $("#sheet .box").scrollTop = 0; } else if (e.target.id === "w-pn") $("#w-ps").innerHTML = wantSpots(e.target.value); });
  function setWants(ids) { try { localStorage.setItem(WKEY, JSON.stringify(ids)); } catch (e) {} }
  function unwant(id) { setWants(wants().map(function (g) { return g[0]; }).reverse().filter(function (x) { return x !== id; })); }
  /* the lesson drawing, moved in close so it reads at this size */
  function wantPic(g) { return g[4].replace('viewBox="0 0 160 120"', 'viewBox="' + (g[1] === "own" ? "44 24 72 72" : g[0].charAt(0) === "d" ? "26 14 106 106" : g[0].charAt(0) === "w" ? "31 25 97 97" : "24 8 112 112") + '"'); }
  function wantCard() {
    gdefs(); var L = wants(); if (!L.length && !DB.entries.length) return ""; var cap = BC.lay && BC.lay.want() === "list" ? 5 : BC.lay && /wall|polaroid/.test(BC.lay.want()) ? 4 : 3, few = L.length > cap && !WALL ? L.slice(0, cap) : L;
    return '<section class="sec card wantc" id="t-want"><div class="sechead"><h2 style="font-size:calc(22px*var(--fh))">Want to try</h2><button class="link" data-act="go" data-to="#learn/drinks">Find more</button></div>' + few.map(function (g) {
      var own = g[1] === "own"; return '<div class="wrow">' + (BC.lay && BC.lay.want() === "list" ? '<button type="button" class="wck" data-act="want-log" data-v="' + esc(g[0]) + '" aria-label="I tried ' + esc(g[2]) + ', log it"><svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4.500" y="4.500" width="23" height="23" rx="5"/><path d="M10 16l6 6L29 5"/></svg></button>' : "") + '<button type="button" class="wgo" ' + (own ? 'data-act="want-log" data-v="' + esc(g[0]) + '"' : 'data-act="go" data-to="#learn/' + g[1] + "/" + g[0] + '/recipe"') + '><i aria-hidden="true">' + wantPic(g) + "</i><span><b>" + esc(g[2]) + "</b>" + (own && (g[5] || g[6]) ? '<em>' + esc([g[5], g[6]].filter(Boolean).join(" · ")) + "</em>" : "") + "<small>" + (own ? "Log it when you try it" : g[1] === "tea-brewing" ? "See how to make it" : "See the recipe") + ' ›</small></span></button><button type="button" class="wx" data-act="unwant" data-v="' + esc(g[0]) + '" aria-label="Remove ' + esc(g[2]) + '">✕</button></div>'; }).join("") + (L.length > cap ? '<button type="button" class="link wall" data-act="want-all" style="align-self:flex-start;min-height:44px">' + (WALL ? "Show fewer" : "Show all " + L.length) + "</button>" : "") +
      '<button type="button" class="waddb" data-act="want-add"><b aria-hidden="true">+</b>Add a drink</button>' + "</section>";
  }
  /* the lesson drawings share one set of colors, kept outside the page so hidden tabs can't switch it off */
  function gdefs() { if (document.getElementById("gdefs")) return; var d = document.createElement("div"); d.id = "gdefs"; d.setAttribute("aria-hidden", "true"); d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden"; d.innerHTML = '<svg width="0" height="0"><defs>' + BC.GUIDE_DEFS + "</defs></svg>"; document.body.appendChild(d); }
  /* no photo? draw the drink, or the way it was brewed */
  var SAME = { macchiato: "espresso macchiato", "cold brew": "cold brew with cold foam", gibraltar: "cortado", "matcha latte": "matcha", chai: "stovetop masala chai", "iced tea": "iced and cold-brew tea", "pour over": "", "black tea": "black tea" };
  function drinkPic(e) {
    var k = function (t) { return plain(t).replace(/^caffe /, ""); }, n = k(e.drink || ""), w = n && SAME[n] ? k(SAME[n]) : n, g = w && BC.GUIDE.filter(function (x) { return k(x[2]) === w; })[0]; if (g) return wantPic(g);
    var m = plain(e.method || ""), M = BC.METHODS.filter(function (x) { return m && (plain(x[0]) === m || x[2].some(function (y) { return plain(y) === m; })); })[0], ic = BC.isTea(e) ? "tea" : e.drink ? BC.DRINK_ICON(e.drink) : M ? M[1] : "bean";
    return '<svg class="dline" viewBox="-5 -5 50 50"><path d="' + (BC.ICONS[ic] || BC.ICONS.cup) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  /* the newest log on Today: a photo taped to a note, with everything on its own line */
  /* the photo, with a drawing waiting behind it in case the photo is gone from this phone */
  function pthumb(e) { return '<span class="th"><img alt="" data-ph="' + esc(e.photos[0]) + '"><span class="dpic fbk" aria-hidden="true">' + drinkPic(e) + "</span></span>"; }
  function lastDrink(e) {
    gdefs(); var pl = sub({ setting: e.setting, place: e.place, coffee: e.coffee, tea: e.tea, drink: e.drink, flavors: [] });
    return '<button type="button" class="ldk" data-act="open" data-id="' + e.id + '">' + (e.photos && e.photos.length ? pthumb(e) : '<span class="dpic" aria-hidden="true">' + drinkPic(e) + "</span>") +
      '<span class="ldt"><b>' + esc(title(e)) + (e.fav ? ' <span class="heart" aria-label="Favorite">♥</span>' : "") + '</b><span class="ldp">' + esc(pl) + "</span>" + (e.flavors.length ? '<span class="ldf">' + e.flavors.slice(0, 2).map(function (x) { return "<i>" + esc(x) + "</i>"; }).join("") + "</span>" : "") + '<span class="lde">' + stars(e.rating) + "<span>" + esc(nice(e.date)) + "</span></span></span></button>";
  }
  function drinkList(L, from) {
    var k = BC.lay && BC.lay.drinks ? BC.lay.drinks() : "now"; if (k === "now") return L.map(row).join(""); gdefs();
    return '<div class="dlist">' + L.map(function (e, i) {
      var pl = sub({ setting: e.setting, place: e.place, coffee: e.coffee, tea: e.tea, drink: e.drink, flavors: [] });
      return '<button type="button" class="dk k' + (i + from) % 5 + '" data-act="open" data-id="' + e.id + '">' + (e.photos && e.photos.length ? pthumb(e) : '<span class="dpic" aria-hidden="true">' + drinkPic(e) + "</span>") +
        '<span class="dtx"><b><span>' + esc(title(e)) + "</span>" + (e.fav ? ' <span class="heart" aria-label="Favorite">♥</span>' : "") + '</b><span class="dpl">' + esc(pl) + "</span>" + (e.flavors.length ? '<span class="dfl">' + esc(e.flavors.slice(0, 2).join(", ")) + "</span>" : "") + '</span><span class="dend"><span class="ddt">' + esc(nice(e.date)) + "</span>" + stars(e.rating) + "</span></button>"; }).join("") + "</div>";
  }
  /* a drink that gets logged leaves the list */
  function wantDone(e, id) { var g = wants().filter(function (x) { return x[0] === id || (plain(x[2]) === plain(e.drink) && (!x[5] || sameName(x[5], e.place.name))); })[0]; if (!g) return ""; unwant(g[0]); return g[2]; }

  function tryCard() {
    var x = weekTry(), t = x.t, ok = !!x.done;
    return '<section class="sec card taped" style="background:' + (ok ? "var(--green)" : "var(--crema)") + '"><h2 style="font-size:calc(22px*var(--fh))">' + (ok ? "Done! You tried " : "This week’s try: ") + esc(t[0]) + '</h2><p style="margin:0">' + (ok ? "Logged " + nice(x.done.date) + ". A new one comes on Monday." : esc(t[4]) + "." + (t[1] === "x" || t[1] === "r" ? "" : " Log it to earn the stamp.")) + '</p><div class="btnrow">' +
      (ok ? '<button class="btn" data-act="open" data-id="' + x.done.id + '">See my tasting</button>' : '<button class="btn c" data-act="try-log">Log it</button>') +
      (t[3] ? '<button class="btn" data-act="go" data-to="#learn/' + t[3] + '">Learn how</button>' : "") + (ok ? "" : '<button class="link" data-act="try-next">Try something else</button>') + "</div></section>";
  }

  /* ---------- picked for you ---------- */
  var TAGMAP = [[/choc|cocoa|mocha|brownie/, "cocoa"], [/nut|almond|hazel|pecan|peanut/, "nuts"], [/caramel|toffee|butterscotch/, "caramel"], [/brown sugar|molasses|maple|toast/, "brown sugar"], [/berr|currant|cherry|grape|wine/, "berries"], [/peach|apricot|plum|stone fruit|nectarine/, "stone fruit"], [/citrus|lemon|orange|lime|grapefruit|bright/, "citrus"], [/floral|jasmine|rose|lavender/, "jasmine"], [/honey|sweet|vanilla/, "honey"], [/tea|bergamot/, "black tea"], [/spic|cinnamon|clove|cardamom|earth/, "spice"], [/smok|tobacco/, "smoky"]];
  var FAIR = "Picks are based on taste, and nobody pays us for them. The maker works at a coffee bar that sells some of these brands.";
  /* "You liked fruity, washed coffees from Ethiopia, so try this." */
  var TASTY = { berries: "fruity", "stone fruit": "fruity", citrus: "fruity", cocoa: "chocolaty", nuts: "nutty", caramel: "sweet", "brown sugar": "sweet", honey: "sweet", jasmine: "floral", "black tea": "floral", spice: "spiced", smoky: "smoky" };
  function pickSay(x, ans) {
    var a = []; x.hit.forEach(function (t) { var w = TASTY[t]; if (w && a.indexOf(w) < 0 && a.length < 2) a.push(w); });
    if (x.pr && /^(Washed|Natural|Honey|Wet-hulled)$/.test(x.pr)) a.push(x.pr === "Honey" ? "honey-process" : x.pr.toLowerCase()); else if (x.ro) a.push(x.ro + "-roast");
    return "You " + (ans ? "like " : "liked ") + (a.length ? a.join(", ") + " " : "") + "coffees" + (x.or ? " from " + x.or : "") + ", so try this.";
  }
  function picks() {
    var good = DB.entries.filter(function (e) { return e.rating >= 3.5 && !BC.isTea(e); }), tg = {}, or = {}, pr = {}, rs = 0, rw = 0, milk = 0, sig = 0;
    good.forEach(function (e) {
      var w = e.rating - 3;
      e.flavors.concat(e.fav ? e.flavors : []).forEach(function (f) { f = String(f).toLowerCase(); if (/^fruity$/.test(f)) { tg.berries = (tg.berries || 0) + w * .6; tg["stone fruit"] = (tg["stone fruit"] || 0) + w * .6; sig++; return; } TAGMAP.forEach(function (m) { if (m[0].test(f)) { tg[m[1]] = (tg[m[1]] || 0) + w; sig++; } }); });
      if (e.coffee.origin && e.coffee.origin !== "Blend") { var o = e.coffee.origin.replace(/.*\((Sumatra)\).*/, "$1").replace(/ \(.*/, ""); or[o] = (or[o] || 0) + w; sig++; }
      if (e.coffee.process) { pr[e.coffee.process] = (pr[e.coffee.process] || 0) + w; sig++; }
      var r = BC.ROASTS.indexOf(e.coffee.roast) + 1; if (r) { rs += r * w; rw += w; sig++; }
      if (/latte|cappuccino|cortado|flat white|macchiato|mocha/i.test(e.drink)) milk++;
    });
    var ans = false;
    if (good.length < 2 || !sig) {
      var ts = taste(); if (!ts) return null; ans = true;
      tg = {}; or = {}; pr = {}; rs = rw = 0; good = [1]; milk = (ts.drink || []).some(function (x) { return /Milky|little milk|Sweet/.test(x); }) ? 1 : 0;
      var FT = { Chocolaty: ["cocoa"], Nutty: ["nuts"], Caramel: ["caramel", "brown sugar"], Fruity: ["berries", "stone fruit", "citrus"], Floral: ["jasmine", "black tea"], Earthy: ["spice", "smoky"] };
      (ts.flavors || []).forEach(function (f) { (FT[f] || []).forEach(function (t) { tg[t] = 1; }); });
      var rv = { Light: 1.5, Medium: 3, Dark: 4.6 }[ts.roast]; if (rv) { rs = rv; rw = 1; }
      if (!rv && !Object.keys(tg).length) rs = milk ? 3.5 : 2.5, rw = 1;
    }
    var max = function (o) { return Math.max.apply(null, [.001].concat(Object.keys(o).map(function (k) { return o[k]; }))); }, mt = max(tg), mo = max(or), mp = max(pr), tot = Object.keys(tg).reduce(function (a, k) { return a + tg[k]; }, 0) || 1, avg = rw ? rs / rw : 0;
    var tried = {}; DB.entries.forEach(function (e) { if (e.coffee.name) tried[e.coffee.name.trim().toLowerCase()] = 1; });
    var L = BC.BEANS.filter(function (b) { return !tried[b[0].toLowerCase()]; }).map(function (b) {
      var hit = b[6].filter(function (t) { return tg[t]; }).sort(function (x, y) { return tg[y] - tg[x]; }), s = hit.reduce(function (a, t) { return a + tg[t]; }, 0) / tot * 50, why = [];
      if (hit.length) why.push("notes of " + hit.slice(0, 2).join(" and ")); var o1 = "", p1 = "", r1 = "";
      if (avg) { var d = Math.abs(b[2] - avg); s += 25 * (1 - Math.min(1, d / 2)); if (d <= .6) { r1 = BC.ROASTS[Math.min(5, Math.max(1, Math.round(b[2]))) - 1].toLowerCase(); why.push("a " + r1 + " roast"); } }
      Object.keys(or).forEach(function (o) { if (b[4].indexOf(o) >= 0) { s += 15 * or[o] / mo; why.push("grown in " + o); if (!o1 || or[o] > or[o1]) o1 = o; } });
      if (pr[b[3]]) { s += 10 * pr[b[3]] / mp; why.push(b[3].toLowerCase() + " process"); p1 = b[3]; }
      if (milk * 2 >= good.length && b[8]) s += 6;
      return { b: b, s: s, why: why, hit: hit, or: o1, pr: p1, ro: r1 };
    }).filter(function (x) { return x.why.length; }).sort(function (a, b) { return b.s - a.s; });
    /* one coffee per roaster, and up to half from each half of the list when the taste match is nearly as good; no roaster gets a boost */
    var seen = {}, out = [], best = L.length ? L[0].s : 0, n = [0, 0]; out.answers = ans;
    var take = function (x) { if (out.length < 6 && !seen[x.b[1]]) { seen[x.b[1]] = 1; n[x.b[11] ? 1 : 0]++; out.push(x); } };
    L.forEach(function (x) { if (n[x.b[11] ? 1 : 0] < 3 && x.s >= best * .7) take(x); }); L.forEach(take); out.sort(function (a, b) { return b.s - a.s; });
    return out;
  }
  function roastName(b) { return BC.ROASTS[Math.min(5, Math.max(1, Math.round(b[2]))) - 1] + (b[10] ? " (est.)" : ""); }
  function pickMeta(b) { return [b[4], b[3], roastName(b)].filter(function (x) { return x && x !== "—"; }).join(" · "); }
  function pickCard() {
    var P = picks();
    if (!P || !P.length) return '<section class="sec pick"><div class="mid"><span class="tag">Picked for you</span><b>Tell us what you like</b><span>Answer 5 quick questions, or rate 2 drinks, and a coffee to try will show up here.</span><button class="btn" data-act="go" data-to="#taste" style="align-self:flex-start;color:var(--ink);margin-top:6px">Answer the questions</button></div></section>';
    var x = P[Math.round(+weekStart(new Date()) / 6048e5) % P.length], b = x.b;
    return '<button type="button" class="sec pick" data-act="go" data-to="#picks">' + bagSVG("#F2C75F", 58) + '<span class="mid"><span class="tag">' + (P.answers ? "Picked from your answers" : "Picked for you") + '</span><b>' + esc(b[0]) + "</b><span>" + esc(b[1] + " · " + pickMeta(b)) + "</span><span>Matches what you like: " + esc(x.why.slice(0, 2).join(", ")) + '</span><span class="more">' + (P.length > 1 ? "See all " + P.length + " picks" : "See this pick") + "</span></span></button>";
  }
  function vPicks() {
    var P = picks() || [];
    return back("Picked for you", P.answers ? "Based on your answers, until you rate 2 drinks" : "Based on the drinks you rated highest") + '<section class="sec">' + (P.map(function (x, i) { var b = x.b;
      return '<article class="item"><div class="rowx">' + bagSVG(BAGC[i % 5]) + '<div class="mid"><b class="big">' + esc(b[0]) + '</b><span class="muted small">' + esc(b[1] + " · " + pickMeta(b)) + "</span><span>" + esc(b[5]) + '</span></div></div><div class="hint" style="border-color:var(--teal)">' + esc(pickSay(x, P.answers)) + '</div><div class="btnrow"><a class="btn y" href="' + esc(b[9]) + '" target="_blank" rel="noopener">See it at the roaster</a><button class="btn" data-act="pick-log" data-i="' + i + '">I tried it</button></div></article>'; }).join("") || '<div class="empty">Answer a few questions in your profile, or rate 2 drinks. Your picks will show up here.</div>') +
      '</section><p class="small muted" style="text-align:center">Coffees come and go, so a roaster may be sold out. Want to choose by hand? Use the Find coffee tab.</p><p class="small fair">' + FAIR + "</p>";
  }

  /* ---------- month view and lists ---------- */
  var LM = null, LD = null, LF = { places: "month", bags: "month", drinks: "all" };
  function shiftMonth(n) { var d = parse(LM + "-01"); d.setMonth(d.getMonth() + n); var k = mkey(d); if (k <= mkey(new Date())) { LM = k; LD = null; } }
  function mbtn(n, off) { return '<button type="button" class="rbtn mb" data-act="mstep" data-v="' + n + '" aria-label="' + (n < 0 ? "Previous" : "Next") + ' month"' + (off ? " disabled" : "") + ">" + (n < 0 ? "‹" : "›") + "</button>"; }
  function monthBar(small) { var d = parse(LM + "-01"), last = LM >= mkey(new Date()); return '<div class="mbar">' + mbtn(-1) + '<div><b>' + MONTHS[d.getMonth()] + " " + d.getFullYear() + '</b><small>' + small + "</small></div>" + mbtn(1, last) + "</div>"; }
  function filters(name, list) { return '<div class="chips" role="group" aria-label="Show">' + list.map(function (x) { return '<button type="button" class="chip" data-act="lfilter" data-l="' + name + '" data-v="' + x[0] + '" aria-pressed="' + (LF[name] === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>"; }
  function vMonth() {
    if (!LM) LM = mkey(new Date());
    var d0 = parse(LM + "-01"), y = d0.getFullYear(), m = d0.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (d0.getDay() + 6) % 7, list = inMonth(LM), by = {}, T = today();
    list.forEach(function (e) { (by[e.date] = by[e.date] || []).push(e); });
    /* each logged day wears its photo, or a drawing of the drink */
    var mv = BC.lay && BC.lay.month ? BC.lay.month() : "now", face = function (L) { var e = L.filter(function (x) { return x.photos && x.photos.length; })[0]; return '<span class="mpc" aria-hidden="true">' + (e ? '<img alt="" data-pt="' + esc(e.photos[0]) + '"><span class="fbk">' + drinkPic(e) + "</span>" : drinkPic(L[0])) + "</span>"; }; if (mv !== "now") gdefs();
    var ns = newStamps(function (d) { return d.slice(0, 7) === LM; }), sd = {}; var S = stampsOf(DB.entries); ns.forEach(function (x) { sd[S[x[0]][x[1]]] = 1; });
    if (!LD) LD = LM === T.slice(0, 7) ? (by[T] || !list.length ? T : list[0].date) : list.length ? list[0].date : LM + "-01";
    var cells = ""; for (var i = 0; i < lead; i++) cells += "<span></span>";
    for (i = 1; i <= n; i++) { var k = LM + "-" + pad(i), t = k === T, fut = k > T, c = by[k] ? by[k].length : 0;
      cells += '<button type="button" style="--i:' + (i - 1) + '" class="mday' + (t ? " today" : c ? " log" : fut ? " future" : "") + (c === 1 ? " one" : "") + '" data-act="mday" data-v="' + k + '"' + (fut ? " disabled" : "") + ' aria-pressed="' + (LD === k) + '" aria-label="' + MONTHS[m] + " " + i + (t ? ", today" : "") + (c ? ", " + plural(c, "drink") : "") + (sd[k] ? ", new stamp" : "") + '"><b>' + i + "</b>" + (c && mv !== "now" ? face(by[k]) : "") + "<i>" + (c > 1 ? "×" + c : c ? "✓" : "") + "</i>" + (sd[k] ? '<u></u>' : "") + "</button>"; }
    var dl = by[LD] || [], dd = parse(LD), dn = newStamps(function (d) { return d === LD; });
    return '<header class="top mtop"><a class="rbtn" href="#journal" aria-label="Back">←</a><div class="ttl"><b>' + MONTHS[m] + " " + y + "</b><small>" + plural(Object.keys(by).length, "day") + " · " + plural(list.length, "cup") + " · " + plural(ns.length, "stamp") + "</small></div>" + mbtn(-1) + mbtn(1, LM >= T.slice(0, 7)) + "</header>" +
      '<section class="sec card mcal" style="padding:12px 10px"><div class="mgrid head">' + ["MON","TUE","WED","THU","FRI","SAT","SUN"].map(function (x) { return "<span>" + x + "</span>"; }).join("") + '</div><div class="mgrid">' + cells + '</div></section><div class="legend"><span><i style="background:var(--lighty)"></i>Logged</span><span><i style="background:var(--teal)"></i>Today</span><span><i class="dot"></i>New stamp</span></div>' +
      '<section class="sec card mdy" style="background:var(--note)"><div class="sechead"><h2>' + DOW[dd.getDay()] + ", " + nice(LD) + '</h2><span class="small">' + (dl.length ? plural(dl.length, "tasting") : "") + "</span></div>" + ((mv === "now" ? dl.map(row) : dl.map(lastDrink)).join("") || '<p style="margin:0">Nothing logged this day.</p>') +
      (dn.length ? '<div class="small"><b>New stamp' + (dn.length > 1 ? "s" : "") + ":</b> " + esc(dn.map(function (x) { return x[1]; }).join(", ")) + "</div>" : "") + '<button class="btn" data-act="day-log" data-v="' + LD + '" style="align-self:flex-start">+ Log a drink for this day</button></section>' + monthTiles(LM) + (list.length ? '<button class="btn d block" style="margin-top:14px" data-act="share" data-v="month">' + SHI + "Share my " + MONTHS[m] + "</button>" : "");
  }
  function monthTiles(k, home) {
    var mon = inMonth(k), p = groupBy(mon, placeKey).length, b = groupBy(mon.filter(atHome), bagKey).length;
    var tile = function (to, c, l, v) { return '<button type="button" class="stat" style="background:' + c + '" data-act="list" data-to="' + to + '" data-v="' + k + '"><small>' + l + " ›</small><b>" + v + "</b></button>"; };
    return '<div class="stats' + (home ? " four" : "") + '">' + tile("#places", "var(--peach)", "Places", plural(p, "café")) + tile("#bags", "var(--mint)", "Coffee bags", plural(b, "bag")) + tile("#drinks", "var(--lighty)", "Drinks", plural(mon.length, "cup")) + (home ? '<button type="button" class="stat" style="background:var(--pink)" data-act="go" data-to="#syrups"><small>Syrups ›</small><b>' + plural(DB.syrups.length, "recipe") + "</b></button>" : "") + "</div>";
  }
  function placeKey(e) { return e.setting === "cafe" ? plain(e.place.name) : ""; }
  var PIN = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" stroke-width="2" aria-hidden="true" style="flex:none"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" fill="var(--coral)"/><circle cx="12" cy="9" r="2.5" fill="var(--card)"/></svg>';
  function placeItem(g) {
    var e = g[0], loc = (g.filter(function (x) { return x.place.location; })[0] || e).place.location, q = encodeURIComponent([e.place.name, loc].filter(Boolean).join(", "));
    return '<article class="item"><div class="rowx">' + PIN + '<div class="mid"><b class="big">' + esc(e.place.name) + '</b><span class="muted small">' + esc(loc || "No address added") + '</span></div><span class="badge" style="background:var(--peach)">' + plural(g.length, "visit") + "</span></div>" + g.slice(0, 4).map(row).join("") + (g.length > 4 ? '<span class="small muted">and ' + (g.length - 4) + " more</span>" : "") + '<div class="btnrow"><a class="btn y" href="https://www.google.com/maps/search/?api=1&query=' + q + '" target="_blank" rel="noopener">Open in Maps</a></div></article>';
  }
  /* ---------- is this place a café? ----------
     Only a pick of "At a café" counts as a café. When the name sounds like one, ask; nothing changes without a yes. */
  var CQ = null;
  function sameName(a, b) { return plain(a) === plain(b); }
  function soundsCafe(n) {
    var t = plain(n); if (!t || (DB.notcafe || []).indexOf(t) >= 0) return false;
    if (DB.entries.some(function (x) { return x.setting === "cafe" && sameName(x.place.name, n); })) return true;
    return !/\b(work|office|home|my)\b/.test(t) && (/cafe|coffee|caffe/.test(t) || /\b(espresso|roaster|roasters|roastery|roasting|kape|kapihan)\b/.test(t));
  }
  function notCafe(n) { DB.notcafe = DB.notcafe || []; if (DB.notcafe.indexOf(plain(n)) < 0) DB.notcafe.push(plain(n)); }
  function cafeBox() {
    if (CQ) return '<section class="sec"><div class="item mgb" role="status"><b class="big">Saved as a café!</b><span>' + esc(CQ.t) + " now has " + plural(CQ.n, "visit") + '.</span><div class="btnrow"><button type="button" class="btn y" data-act="cq-ok">Looks good</button><button type="button" class="btn" data-act="cq-undo">Undo</button></div></div></section>';
    var L = groupBy(sorted(), function (e) { return e.setting === "other" && soundsCafe(e.place.name) ? plain(e.place.name) : ""; }), g = L[0]; if (!g) return "";
    return '<section class="sec"><div class="item mgb"><b class="big">Is this a café?</b><div class="rowx">' + PIN + '<div class="mid"><b>' + esc(g[0].place.name) + '</b><span class="small">' + esc([locOf(g), plural(g.length, "drink"), "saved as Somewhere else"].filter(Boolean).join(" · ")) + '</span></div></div><div class="btnrow"><button type="button" class="btn y" data-act="cq-yes" data-v="' + esc(g[0].place.name) + '">Yes, it’s a café</button><button type="button" class="btn" data-act="cq-no" data-v="' + esc(g[0].place.name) + '">No</button></div>' + (L.length > 1 ? '<span class="small muted">' + plural(L.length - 1, "more place") + " to check after this</span>" : "") + "</div></section>";
  }
  function toCafe(n) {
    var ids = DB.entries.filter(function (x) { return x.setting === "other" && sameName(x.place.name, n); }).map(function (x) { x.setting = "cafe"; return x.id; });
    CQ = { ids: ids, t: n, n: DB.entries.filter(function (x) { return x.setting === "cafe" && sameName(x.place.name, n); }).length }; save();
  }
  /* log form: the café question and a way to look up the address */
  function mapsURL(p) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([p.name, p.location].map(function (x) { return (x || "").trim(); }).filter(Boolean).join(", ")); }
  function placeHelp(e) {
    var n = (e.place.name || "").trim(); if (!n || e.setting === "home") return "";
    return (e.setting === "other" && soundsCafe(n) ? '<div class="cafeq"><b>Is ' + esc(n) + ' a café?</b><div class="btnrow"><button type="button" class="chip on" data-act="pl-yes">Yes, it’s a café</button><button type="button" class="chip" data-act="pl-no">No</button></div></div>' : "") +
      ((e.place.location || "").trim() ? "" : '<a class="btn findm" data-act="maps" href="' + esc(mapsURL(e.place)) + '" target="_blank" rel="noopener">' + PIN + '<span>Find it in Maps</span></a><span class="small muted">Copy the address there, then come back and paste it above.</span>');
  }
  /* going to Maps can make the phone close this page, so the unfinished log is kept for a day */
  var DKEY = "brewscool:draft";
  function keepDraft() { try { localStorage.setItem(DKEY, JSON.stringify({ f: F, q: QUICK, t: Date.now() })); } catch (e) {} }
  function dropDraft() { try { localStorage.removeItem(DKEY); } catch (e) {} }
  function getDraft() { try { var d = JSON.parse(localStorage.getItem(DKEY) || "null"); return d && d.f && Date.now() - d.t < 864e5 ? d : null; } catch (e) { return null; } }
  document.addEventListener("input", function (e) { if (F && /^f-p[nl]$/.test(e.target.id)) setTimeout(function () { var b = $("#plhelp"); if (b && F) b.innerHTML = placeHelp(F); }, 0); });

  function vPlaces() {
    var all = sorted(), f = LF.places, cur = f === "month" ? inMonth(LM) : all, g = groupBy(cur, placeKey), at = groupBy(all, placeKey);
    var oth = groupBy(cur, function (e) { return e.setting === "other" ? plain(e.place.name) : ""; });
    return back("Places") + lbar("places") + (LQ.places ? "" : cafeBox()) + '<div id="lbody">' + (f === "month" ? monthBar(plural(g.length, "café") + " · " + at.length + " all time") : '<p class="small muted" style="text-align:center;margin:0 0 10px">' + plural(at.length, "café") + " so far</p>") + filters("places", [["month", "By month"], ["all", "All time"]]) +
      '<section class="sec">' + (g.map(placeItem).join("") || '<div class="empty">No cafés ' + (f === "month" ? "this month" : "yet") + ". Choose “At a café” when you log a drink.</div>") + "</section>" +
      (oth.length ? '<section class="sec"><h2>Somewhere else</h2>' + oth.map(function (o) { return '<article class="item"><div class="rowx"><div class="mid"><b class="big">' + esc(o[0].place.name) + '</b><span class="muted small">' + esc((o.filter(function (x) { return x.place.location; })[0] || o[0]).place.location || "") + '</span></div><span class="badge" style="background:var(--skyl)">' + plural(o.length, "drink") + "</span></div>" + o.slice(0, 3).map(row).join("") + '<button type="button" class="link" data-act="cq-yes" data-v="' + esc(o[0].place.name) + '" style="align-self:flex-start;min-height:44px">This is a café</button></article>'; }).join("") + "</section>" : "") + "</div>";
  }
  function bagTabs() { return filters("bags", [["month", "By month"], ["open", "Still brewing"], ["done", "Finished"], ["out", "Out and about"]]); }
  function mergeLink() { return coffees().length > 1 && !(MG && MG.all) ? '<button type="button" class="link" data-act="mg-all" style="display:block;margin:4px auto 0;min-height:44px">Same coffee under two names? Combine them</button>' : ""; }
  function vBags() {
    if (LF.bags === "out") return back("Coffee bags") + mergeBox() + bagTabs() + vOut() + mergeLink(); var f = LF.bags, all = sorted().filter(atHome), G = groupBy(all, bagKey), G0 = G, S = stampsOf(DB.entries);
    if (f === "month") G = G.filter(function (g) { return g.some(function (e) { return e.date.slice(0, 7) === LM; }); }); else G = G.filter(function (g) { return !!DB.finished[bagKey(g[0])] === (f === "done"); });
    var cups = G.reduce(function (a, g) { return a + (f === "month" ? g.filter(function (e) { return e.date.slice(0, 7) === LM; }).length : g.length); }, 0);
    return back("Coffee bags") + mergeBox() + (f === "month" ? monthBar(plural(G.length, "bag") + " · " + plural(cups, "cup")) : '<p class="small muted" style="text-align:center;margin:0 0 10px">' + plural(G.length, "bag") + " · " + plural(cups, "cup") + "</p>") + bagTabs() + '<section class="sec">' + (G.map(function (g, i) {
      var pick = function (k) { var x = g.filter(function (e) { return e.coffee[k]; })[0]; return x ? x.coffee[k] : ""; }, best = Math.max.apply(null, g.map(function (e) { return e.rating || 0; })), k = bagKey(g[0]), o = pick("origin"), fin = !!DB.finished[k], ck = coffeeKey(g[0].coffee), no = +g[0].bag || 1, tot = cupsOf(ck), newer = G0.some(function (x) { return coffeeKey(x[0].coffee) === ck && (+x[0].bag || 1) > no; });
      return '<article class="item"><div class="rowx">' + bagSVG(BAGC[i % 5]) + '<div class="mid"><b class="big">' + esc(g[0].coffee.name) + (g.some(function (e) { return e.fav; }) ? ' <span class="heart" aria-label="Favorite">♥</span>' : "") + '</b><span class="muted small">' + esc([pick("roaster"), o, pick("process"), pick("roast")].filter(Boolean).join(" · ") || "No details yet") + "</span><span>" + (no > 1 || newer ? "Bag " + no + " · " : "") + "<b>" + plural(g.length, "cup") + "</b>" + (best ? " · best " + stars(best) : "") + "</span>" + (tot > g.length ? '<span class="small muted">' + plural(tot, "cup") + " of this coffee in all</span>" : "") + (o && S.origins[o] && g.some(function (e) { return e.date === S.origins[o]; }) ? '<span class="badge" style="background:var(--peach);align-self:flex-start">Stamp earned: ' + esc(o) + "</span>" : "") + '</div></div><div class="btnrow">' + (fin ? newer ? "" : '<button class="btn y" data-act="bag-again" data-id="' + g[0].id + '">Bought it again</button>' : '<button class="btn y" data-act="bag-log" data-id="' + g[0].id + '">Log another cup</button>') + '<button class="btn" data-act="bag-fin" data-k="' + esc(k) + '">' + (fin ? "Still have it" : "Bag is finished") + "</button></div></article>"; }).join("") || '<div class="empty">' + (f === "done" ? "No finished bags yet." : "No bags here yet. Add the coffee’s name in a Detailed log and it shows up here.") + "</div>") + "</section>" + mergeLink();
  }
  var WH = { home: ["Home", "var(--mint)"], cafe: ["Café", "var(--peach)"], other: ["Elsewhere", "var(--skyl)"] };
  function vDrinks() {
    var list = inMonth(LM), f = LF.drinks, n = { home: 0, cafe: 0, other: 0 }; list.forEach(function (e) { n[e.setting] = (n[e.setting] || 0) + 1; });
    var show = f === "all" ? list : list.filter(function (e) { return e.setting === f; });
    return back("Drinks") + lbar("drinks") + '<div id="lbody">' + monthBar(plural(list.length, "drink")) + filters("drinks", [["all", "All " + list.length], ["home", "Home " + n.home], ["cafe", "Café " + n.cafe], ["other", "Elsewhere " + n.other]]) + '<section class="sec">' + (show.map(function (e) {
      var d = parse(e.date), w = WH[e.setting] || WH.other;
      return '<button type="button" class="row" data-act="open" data-id="' + e.id + '"><span class="dt" style="background:' + w[1] + '">' + d.getDate() + "<small>" + MON[d.getMonth()] + '</small></span><span class="mid"><b>' + esc(title(e)) + (e.fav ? ' <span class="heart">♥</span>' : "") + "</b><span>" + esc(sub(e)) + "</span></span>" + (e.rating ? stars(e.rating) : '<span class="small" style="color:var(--rust);font-weight:700">Not rated</span>') + "</button>"; }).join("") || '<div class="empty">No drinks here for this month.</div>') + "</section></div>";
  }

  /* ---------- syrups ---------- */
  var SF = null, BACKLOG = false;
  function ingLine(x) { return typeof x === "string" ? x : [String(x.amt || "").trim(), x.unit, x.item].filter(Boolean).join(" "); }
  function parseIng(l) { var m = l.trim().match(/^([\d.,\/½¼¾\s]+)\s*(g|kg|ml|l|oz|lb|tsp|tbsp|cups?|pinch)?\s+(.+)$/i); return m ? { amt: m[1].trim(), unit: m[2] || "", item: m[3] } : { amt: "", unit: "", item: l.trim() }; }
  function vSyrups() {
    return back("My syrups", plural(DB.syrups.length, "recipe")) + '<section class="sec"><button class="btn c" data-act="go" data-to="#syrup" style="align-self:flex-start">+ Add a syrup</button>' + (DB.syrups.map(function (s, i) {
      return '<button type="button" class="item" data-act="syr-open" data-id="' + esc(s.id) + '" style="background:' + ["var(--lighty)", "var(--peach)", "var(--mint)", "var(--skyl)", "var(--pink)"][i % 5] + '"><b class="big">' + esc(s.name) + (s.fav ? ' <span class="heart">♥</span>' : "") + "</b>" + (s.desc ? "<span>" + esc(s.desc) + "</span>" : "") + '<span class="small">' + [s.rating ? stars(s.rating) : "", esc(s.shelfLife ? "Keeps " + s.shelfLife : "")].filter(Boolean).join(" · ") + "</span></button>"; }).join("") || '<div class="empty">Made a syrup you love? Save the recipe here so you can make it again.</div>') + "</section>";
  }
  function vSyrup(s) {
    var used = DB.entries.filter(function (e) { return (e.recipe.syrup || "").toLowerCase().indexOf(s.name.toLowerCase()) >= 0; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }), sec = function (t, h) { return h ? '<h3 style="margin:14px 0 4px;font-size:calc(17px*var(--fs))">' + t + "</h3>" + h : ""; };
    return '<h2 style="font-size:calc(24px*var(--fh))">' + esc(s.name) + "</h2>" + (s.rating ? stars(s.rating) : "") + (s.desc ? '<p style="margin:6px 0">' + esc(s.desc) + "</p>" : "") +
      sec("Ingredients", (s.ingredients || []).length ? '<ul class="plain">' + s.ingredients.map(function (x) { return "<li>" + esc(ingLine(x)) + "</li>"; }).join("") + "</ul>" : "") + sec("Steps", (s.steps || []).length ? '<ol class="plain">' + s.steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" : "") +
      sec("Good to know", [["Makes", s.yield], ["Keeps", s.shelfLife], ["Store in", s.storage], ["Good with", (s.pairs || []).join(", ")], ["Used in", ""]].filter(function (x) { return x[1]; }).map(function (x) { return "<div><b>" + x[0] + ":</b> " + esc(x[1]) + "</div>"; }).join("")) + sec("Notes", s.notes ? '<p style="margin:0">' + esc(s.notes) + "</p>" : "") + sec("Drinks with this syrup", used.length ? '<div class="sec" style="margin:6px 0 0">' + used.slice(0, 8).map(row).join("") + "</div>" : "") +
      '<div class="two" style="margin-top:16px"><button class="btn y" data-act="syr-edit" data-id="' + esc(s.id) + '">Edit</button><button class="btn" data-act="syr-del" data-id="' + esc(s.id) + '">Delete</button></div><button class="btn block" style="margin-top:10px;min-height:46px;font-size:calc(15px*var(--fs))" data-act="close">Close</button>';
  }
  function vSyrupForm() {
    var f = function (k, l, ph, area) { return '<div class="field"><label for="s-' + k + '">' + l + "</label>" + (area ? '<textarea class="in" rows="5" id="s-' + k + '" data-s="' + k + '" placeholder="' + ph + '">' + esc(SF[k]) + "</textarea>" : '<input class="in" id="s-' + k + '" data-s="' + k + '" value="' + esc(SF[k]) + '" placeholder="' + ph + '">') + "</div>"; };
    return back(SF.id ? "Edit syrup" : "Add a syrup", "", "#syrups") + '<section class="sec">' + f("name", "Name", "e.g. Brown sugar cinnamon") + f("desc", "What does it taste like? (optional)", "e.g. Warm and cozy, not too sweet") + f("ingredients", "Ingredients, one per line", "200 g Water&#10;200 g Sugar", 1) + f("steps", "Steps, one per line", "Heat the water&#10;Stir in the sugar", 1) + '<div class="two">' + f("yield", "Makes", "400 ml") + f("shelfLife", "Keeps for", "10 days") + "</div>" + f("notes", "Notes (optional)", "What would you change next time?", 1) + '</section><div class="savebar"><button type="button" class="btn d block" data-act="syr-save">Save syrup</button></div>';
  }

  /* ---------- views ---------- */
  /* Siopao peeks from behind the first yellow card */
  /* this week's try and the picked coffee, side by side. Only the short version here; the rest is one tap away */
  function pairCards(part) {
    var x = weekTry(), t = x.t, ok = !!x.done, nm = t[0].replace(/^(an?|naming) /, function (m) { return m === "naming " ? "Name " : ""; }), P = picks(), one = P && P.length ? P[Math.round(+weekStart(new Date()) / 6048e5) % P.length] : null, why = one && one.why[0] || ""; one = one && one.b;
    nm = nm.charAt(0).toUpperCase() + nm.slice(1);
    var a = '<section class="card duo taped" style="background:' + (ok ? "var(--green)" : "var(--crema)") + '"><span class="tag">' + (ok ? "You tried it!" : "This week’s try") + "</span><h2>" + esc(nm) + "</h2><p>" + (ok ? "A new one comes on Monday." : esc(t[4]) + ".") + '</p><div class="hbot">' + (ok ? '<button class="btn" data-act="open" data-id="' + x.done.id + '">See it</button>' : '<button class="btn c" data-act="try-log">Log it</button><div class="hlinks">' + (t[3] ? '<button class="link" data-act="go" data-to="#learn/' + t[3] + '">Learn how</button>' : "") + '<button class="link" data-act="try-next">Swap</button></div>') + "</div></section>";
    var b = one ? '<button type="button" class="pick duo taped" data-act="go" data-to="#picks"><span class="tag">' + (P.answers ? "From your answers" : "Picked for you") + '</span><span class="hbag">' + bagSVG("#F2C75F", 44) + "</span><b>" + esc(one[0]) + "</b><span>" + esc(one[1]) + "</span>" + (why ? '<span class="hwhy">' + esc(why.charAt(0).toUpperCase() + why.slice(1)) + "</span>" : "") + '<span class="more">' + (P.length > 1 ? "See all " + P.length + " picks" : "See this pick") + "</span></button>"
      : '<button type="button" class="pick duo taped" data-act="go" data-to="#taste"><span class="tag">Picked for you</span><b>Tell us what you like</b><span>Answer 5 quick questions and we’ll pick a coffee.</span><span class="more">Answer them</span></button>';
    if (part) return { a: a, b: b, nm: nm, done: ok ? x.done.id : "", sub: ok ? "You tried it!" : t[4], one: one, why: why, learn: t[3] };
    return '<div class="sec sohide">' + (BC.sio.on() ? BC.sio.talk("home", 116, 86, { look: "0,7" }) : "") + '<div class="pair">' + a + b + "</div></div>";
  }
  function peeker(h) { var a = h.indexOf('<section class="sec card taped"'), z = h.indexOf("</section>", a) + 10; if (a < 0 || !BC.sio.on()) return h; return h.slice(0, a) + '<div class="sec sohide">' + BC.sio.talk("home", 116, 86, { look: "0,7" }) + h.slice(a, z).replace("sec card", "card") + "</div>" + h.slice(z); }
  /* journal folders: the page stays on one screen, each folder pops up a list to scroll */
  var FOLD = {
    want: ["Want to try", "crema", '<path d="M11 17h22l-3 23a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" fill="#FFFBF4"/><path d="M12.500 27h19l-1.500 11H14z" fill="#B9794F"/><path d="M9 17h26v-4a2 2 0 0 0-2-2H11a2 2 0 0 0-2 2z" fill="var(--teal)"/><path d="M36 21l2.200 4.500 5 .700-3.600 3.500.900 5L36 32.300l-4.500 2.400.900-5-3.600-3.500 5-.700z" fill="#F2C75F"/>'],
    recent: ["Recent", "mint", '<path d="M8 18h26v13a11 11 0 0 1-11 11h-4A11 11 0 0 1 8 31z" fill="#FFFBF4"/><path d="M34 22h3a5 5 0 0 1 0 11h-3.500" fill="none"/><path d="M12.500 22.500h17v8a7.500 7.500 0 0 1-7.500 7.500h-2a7.500 7.500 0 0 1-7.500-7.500z" fill="#B9794F"/><path d="M16 12c-2-2.500 2-4 0-7M25 12c-2-2.500 2-4 0-7" fill="none" stroke="var(--coral)"/>'],
    favs: ["Favorites", "pink", '<path d="M24 42S6 31.500 6 18.500A9.500 9.500 0 0 1 24 14a9.500 9.500 0 0 1 18 4.500C42 31.500 24 42 24 42z" fill="var(--heart)"/><path d="M13 19a4 4 0 0 1 3.500-4" fill="none" stroke="#fff"/>'],
    pass: ["Passport", "sky", '<rect x="9" y="5" width="30" height="38" rx="4" fill="var(--teal)"/><path d="M15 5v38" fill="none"/><circle cx="27" cy="20" r="7.500" fill="#F2C75F"/><path d="M23.700 20l2.500 2.500 4.300-4.700" fill="none"/><path d="M21.500 34h11" fill="none" stroke="#fff"/>'],
    month: ["This month", "peach", '<rect x="6" y="9" width="36" height="33" rx="4" fill="#FFFBF4"/><path d="M6 19v-6a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v6z" fill="var(--coral)"/><path d="M15 5v8M33 5v8" fill="none"/><path d="M13 26h4M22 26h4M13 34h4" fill="none"/><path d="M29 30l3.500 3.500L38 27" fill="none" stroke="var(--teal)"/>'],
    places: ["Places", "violet", '<path d="M8 21h32v19a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="#FFFBF4"/><path d="M8 8h32l4 12a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0z" fill="var(--coral)"/><path d="M14 20 16 8h8v12a5 5 0 0 1-10 0z" fill="#fff"/><path d="M34 20 32 8h-8v12a5 5 0 0 0 10 0z" fill="var(--coral)"/><path d="M27 43V30h8v13z" fill="var(--teal)"/><rect x="13" y="30" width="9" height="7" fill="#F2C75F"/>'] };
  function foldGrid() {
    var mk = today().slice(0, 7), n = { want: plural(wants().length, "drink"), recent: plural(DB.entries.length, "log"), favs: plural(loved().length, "drink"), pass: count(stampsOf(DB.entries)) + " of 72", month: plural(DB.entries.filter(function (e) { return e.date.slice(0, 7) === mk; }).length, "drink"), places: "See all" };
    return '<section class="sec folds" aria-label="My journal folders">' + Object.keys(FOLD).map(function (k) { var f = FOLD[k]; return '<button type="button" class="fold" style="--f:var(--' + f[1] + ')" ' + (k === "places" ? 'data-act="go" data-to="#places"' : 'data-act="fold" data-v="' + k + '"') + '><svg viewBox="0 0 48 48" stroke="#2A1E1A" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + f[2] + "</svg><b>" + f[0] + "</b><small>" + n[k] + "</small></button>"; }).join("") + "</section>";
  }
  function openFold(k) {
    var S = stampsOf(DB.entries), L = k === "favs" ? loved() : sorted().slice(0, 40), h = k === "want" ? wantCard() :
      k === "month" ? monthTiles(today().slice(0, 7), true) : k === "pass" ? '<div class="stamps">' + BC.METHODS.map(function (x, i) { return stampBtn("methods", x[0], x[1], S.methods[x[0]], i); }).join("") + '</div><button class="btn c" data-act="go" data-to="#passport">Open my passport</button>' :
      L.map(row).join("") || '<div class="empty">Tap ♥ on a drink you love, and it shows up here.</div>';
    if (k === "recent" && DB.entries.length > 40) h += '<button class="link" data-act="go" data-to="#all">See all ' + DB.entries.length + "</button>";
    openSheet('<div class="ehead"><h2 style="margin:0;font-size:calc(24px*var(--fh))">' + FOLD[k][0] + '</h2><button type="button" class="wx" data-act="close" aria-label="Close">✕</button></div><div class="foldin">' + h + "</div>"); $("#sheet").classList.add("foldsh");
  }
  /* cleaner home pages. list: two slim lines, one: one card at a time, calm: Siopao and two small lines */
  var HT = 0;
  function homeCards(list) {
    var k = BC.lay.home(); if (k === "big") return pairCards();
    var c = pairCards(1), on = BC.sio.on(), pen = '<svg viewBox="0 0 48 48" stroke="#2A1E1A" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + FOLD.want[2] + "</svg>", bag = bagSVG("#F2C75F", 34);
    var nm = c.one ? c.one[0] : "Tell us what you like", by = c.one ? c.one[1] : "5 quick questions", to = c.one ? "#picks" : "#taste", peek = function (x) { return '<div class="sec sohide">' + (on ? BC.sio.talk("home", 104, 76, { look: "0,7" }) : "") + x + "</div>"; };
    var ln = function (ic, tag, n, act) { return '<button type="button" class="hl" ' + act + '><i aria-hidden="true">' + ic + "</i><span><small>" + tag + "</small><b>" + esc(n) + '</b></span><em aria-hidden="true">›</em></button>'; };
    var two = '<div class="card hls">' + ln(pen, c.done ? "You tried it!" : "This week’s try", c.nm, 'data-act="hcard"') + ln(bag, "Picked for you", nm, 'data-act="go" data-to="' + to + '"') + "</div>";
    if (k === "list") return peek(two) + '<section class="sec hlast"><div class="sechead"><h2>Last drink</h2></div>' + lastDrink(list[0]) + "</section>";
    if (k === "one") return peek('<div class="card hone"><div class="hsw" role="group" aria-label="Show">' + ["Try this", "Picked for you"].map(function (t, i) { return '<button type="button" data-act="ht" data-v="' + i + '" aria-pressed="' + (HT === i) + '">' + t + "</button>"; }).join("") + '</div><div class="hob"><i aria-hidden="true">' + (HT ? bag : pen) + "</i><div><b>" + esc(HT ? nm : c.nm) + "</b><span>" + esc(HT ? by : c.sub) + '</span></div></div><div class="hoa">' + (HT ? '<button class="btn y" data-act="go" data-to="' + to + '">' + (c.one ? "See my picks" : "Answer them") + "</button>" : c.done ? '<button class="btn y" data-act="open" data-id="' + c.done + '">See it</button>' : '<button class="btn y" data-act="try-log">Log it</button><button class="link" data-act="hcard">More</button>') + "</div></div>");
    return '<section class="sec hcalm">' + (on ? '<p class="sobub">' + BC.sio.line("home") + "</p>" + BC.sio.bun("smile", 168, {}, "home") : "") + "<h2>" + (new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening") + (DB.me && DB.me.name ? ", " + esc(DB.me.name) : "") + "</h2></section>" + two;
  }
  /* the journal as notebook tabs: every section says which tab it sits on */
  function tabHome(list, favs, S, mk) {
    var P = function (n, x) { return '<div class="tbp" data-p="' + n + '">' + x + "</div>"; }, m = BC.METHODS, got = m.filter(function (x) { return S.methods[x[0]]; }), pv = got.concat(m.filter(function (x) { return !S.methods[x[0]]; })).slice(0, 10);
    return P(0, homeCards(list)) + P(1, '<section class="sec"><div class="sechead"><h2>Recent</h2>' + (list.length > 3 ? '<button class="link" data-act="go" data-to="#all">See all ' + list.length + "</button>" : "") + "</div>" + drinkList(list.slice(0, BC.lay.drinks && /wall|photos/.test(BC.lay.drinks()) ? 4 : 3), 0) + "</section>" + (favs.length ? '<section class="sec"><div class="sechead"><h2><span class="heart">♥</span> Favorites</h2>' + (loved().length > 2 ? '<button class="link" data-act="go" data-to="#loved/all">See all ' + loved().length + "</button>" : "") + "</div>" + drinkList(favs.slice(0, 2), 3) + "</section>" : "")) + P(2, wantCard()) +
      P(3, '<section class="sec card" id="t-pass"><div class="sechead"><h2 style="font-size:calc(22px*var(--fh))">My passport</h2><button class="link" data-act="go" data-to="#passport">See all ' + plural(count(S), "stamp") + '</button></div><div class="stamps">' + pv.map(function (x, i) { return stampBtn("methods", x[0], x[1], S.methods[x[0]], i); }).join("") + '</div><div class="bar"><i style="width:' + Math.round(got.length / m.length * 100) + '%"></i></div></section><section class="sec"><h2>' + MONTHS[new Date().getMonth()] + " so far</h2>" + monthTiles(mk, true) + "</section>");
  }
  function vHome() {
    var list = sorted(), S = stampsOf(DB.entries), now = new Date(), ws = weekStart(now), logged = {};
    DB.entries.forEach(function (e) { logged[e.date] = 1; });
    var days = "", wk = 0;
    for (var i = 0; i < 7; i++) { var d = new Date(ws); d.setDate(ws.getDate() + i); var k = iso(d), t = k === today(), fut = k > today(); if (logged[k]) wk += DB.entries.filter(function (e) { return e.date === k; }).length;
      days += '<div class="day' + (t ? " today" : logged[k] ? " log" : fut ? " future" : "") + '"><small>' + ["MON","TUE","WED","THU","FRI","SAT","SUN"][i] + "</small><b>" + d.getDate() + "</b><i>" + (logged[k] ? "✓" : t ? "●" : "") + "</i></div>"; }
    var st = streak(), mk = iso(now).slice(0, 7);
    var m = BC.METHODS, got = m.filter(function (x) { return S.methods[x[0]]; }), next = m.filter(function (x) { return !S.methods[x[0]]; })[0];
    var preview = got.concat(m.filter(function (x) { return !S.methods[x[0]]; })).slice(0, 10);
    var favs = list.filter(function (e) { return e.fav; }).slice(0, 3);
    var h = '<header class="top hometop">' + LOGO() .replace('<svg class=""', '<svg width="48" height="48"') + '<div class="ttl"><b>Brew’s Cool</b><small>Taste it. Log it. Collect it.</small></div><a class="rbtn sbtn" href="#search" aria-label="Search everything">' + BC.find.ic + '</a>' + meBtn() + '</header>';
    h += '<section class="sec"><div class="sechead small"><b>This week</b><span class="muted">' + wk + " drink" + (wk === 1 ? "" : "s") + " logged" + (st > 1 ? " · " + st + "-week streak" : "") + '</span><button class="link" data-act="month">Month</button></div><div class="week">' + days + "</div></section>";
    var newer = list.length - (DB.backedN || 0);
    var remind = newer >= 10 && list.length - (DB.remindN || 0) >= 10;
    if (!INAPP && list.length && !DB.appHide && !remind) h += '<section class="sec card" style="background:var(--pink)"><div class="rowx">' + APPIC() + '<div style="flex:1"><h2 style="font-size:calc(19px*var(--fs))">Take Brew’s Cool with you</h2><p class="small" style="margin:2px 0 0">Your journal, one tap from your home screen.</p></div></div><div class="btnrow"><button class="btn d" data-act="go" data-to="#getapp/home">See why</button><button class="link" data-act="app-hide" style="min-height:44px">Not now</button></div></section>';
    if (remind) h += '<section class="sec card" style="background:var(--sky)"><h2 style="font-size:calc(20px*var(--fs))">Time for a backup</h2><p style="margin:0">You’ve logged ' + newer + " drinks" + (DB.backedN || DB.backed ? " since your last one" : "") + '. Save a copy, so you don’t lose them if something happens to this phone.</p><div class="btnrow"><button class="btn d" data-act="export">Save a backup file</button><button class="link" data-act="bk-later" style="min-height:44px">Later</button></div></section>';
    if (!list.length) {
      h += '<section class="sec card taped" style="background:var(--crema)"><h2 style="font-size:calc(22px*var(--fh))">Log your first drink</h2><p style="margin:0">Every drink you log earns stamps for your passport: the brew method, the drink, the origin and the process.</p><button class="btn c" data-act="go" data-to="#log" style="align-self:flex-start">+ Log a drink</button><button class="link" data-act="go" data-to="#backup" style="align-self:flex-start">Have a backup file? Import it</button></section>' + wantCard() + (taste() ? pickCard() : "");
    }
    else if (BC.lay && BC.lay.mode() === "tabs") return peeker(h + tabHome(list, favs, S, mk));
    else if (!BC.lay || BC.lay.mode() === "boxes") return peeker(h + pairCards() + foldGrid());
    else h += pairCards() + wantCard();
    h += '<section class="sec card" id="t-pass"><div class="sechead"><h2 style="font-size:calc(22px*var(--fh))">My coffee passport</h2><button class="link" data-act="go" data-to="#passport">See all ' + plural(count(S), "stamp") + "</button></div><div class=\"stamps\">" +
      preview.map(function (x, i) { return stampBtn("methods", x[0], x[1], S.methods[x[0]], i); }).join("") + '</div><div class="small">' + got.length + " of " + m.length + " brew methods" + (next ? " · next: " + esc(next[0]) : " · all collected!") + '</div><div class="bar"><i style="width:' + Math.round(got.length / m.length * 100) + '%"></i></div></section>';
    h += '<section class="sec"><h2>' + MONTHS[now.getMonth()] + ' so far</h2>' + monthTiles(mk, true) + '</section>';
    if (favs.length) h += '<section class="sec"><div class="sechead"><h2><span class="heart">♥</span> Favorites</h2>' + (loved().length > 3 ? '<button class="link" data-act="go" data-to="#loved/all">See all ' + loved().length + "</button>" : "") + "</div>" + favs.map(row).join("") + "</section>";
    if (list.length) h += '<section class="sec"><div class="sechead"><h2>Recent tastings</h2>' + (list.length > 5 ? '<button class="link" data-act="go" data-to="#all">See all ' + list.length + "</button>" : "") + "</div>" + list.slice(0, 5).map(row).join("") + "</section>";
    return peeker(h);
  }
  function vAll() {
    var list = sorted(), out = "", cur = "";
    list.forEach(function (e) { var mk = e.date.slice(0, 7); if (mk !== cur) { cur = mk; var d = parse(e.date); out += '<h2 class="mhd" style="font-size:calc(18px*var(--fs))">' + MONTHS[d.getMonth()] + " " + d.getFullYear() + "</h2>"; } out += row(e); });
    return '<header class="top"><a class="rbtn" href="#journal" aria-label="Back">←</a><div class="ttl"><b>All tastings</b><small>' + list.length + " logged</small></div></header>" + lbar("all") + '<div id="lbody"><section class="sec">' + (out || '<div class="empty">Nothing logged yet.</div>') + "</section></div>";
  }

  /* ---------- search ---------- */
  var FQ = "", FALLOF = {}, LQ = { all: "", places: "", drinks: "" }, LPH = { all: "Search your tastings", places: "Search your places", drinks: "Search your drinks" };
  function lbar(k) { return '<div class="lbar">' + BC.find.bar("lq-" + k, LPH[k], LQ[k]) + "</div>"; }
  function findDrinks(q) { return sorted().map(function (e) { return { e: e, s: BC.find.score(q, title(e), [e.coffee.name, e.coffee.roaster, e.coffee.origin, e.coffee.process, e.place.name, e.place.location, e.setting === "home" ? "home" : "", e.method, e.serve, e.recipe.syrup, e.flavors.join(" "), e.notes, BC.FEELS[e.feel] || "", nice(e.date), MONTHS[parse(e.date).getMonth()]].join(" ")) }; }).filter(function (x) { return x.s; }).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.e; }); }
  function spotsOf() { return groupBy(sorted(), function (e) { return e.setting === "home" ? "" : e.setting + "|" + plain(e.place.name); }).filter(function (g) { return (g[0].place.name || "").trim(); }); }
  function locOf(g) { return (g.filter(function (x) { return x.place.location; })[0] || g[0]).place.location || ""; }
  function findPlaces(q, deep) { return spotsOf().map(function (g) { return { g: g, s: BC.find.score(q, g[0].place.name, locOf(g) + (deep ? " " + g.map(title).join(" ") : "")) }; }).filter(function (x) { return x.s; }).sort(function (a, b) { return b.s - a.s || b.g.length - a.g.length; }).map(function (x) { return x.g; }); }
  function listFind(k) {
    var q = LQ[k], L = k === "places" ? findPlaces(q, true) : findDrinks(q);
    if (!L.length) return BC.find.none(q);
    return '<p class="small muted fcount" role="status">' + plural(L.length, k === "places" ? "place" : "drink") + (k === "all" ? "" : " from all months") + "</p><section class=\"sec\">" + L.map(k === "places" ? placeItem : row).join("") + "</section>";
  }
  function listNow(k) { var b = $("#lbody"); if (b && BC.find.has(LQ[k])) { b.innerHTML = listFind(k); BC.photos.fill(b); } }
  function frameReady() { if (!frame) { frame = document.createElement("iframe"); frame.title = "Learn"; frame.src = "learn/index.html?app=1&v=128#home"; $("#learnwrap").appendChild(frame); } try { return frame.contentWindow.bcFind; } catch (e) { return null; } }
  function vSearch() { return '<header class="top fhead"><a class="rbtn" href="#journal" aria-label="Back">←</a>' + BC.find.bar("fq", "Search everything", FQ) + '</header><div id="fres">' + searchHTML() + "</div>"; }
  var FWAIT = 0;
  function searchHTML() {
    if (!BC.find.has(FQ)) {
      var c = {}, t = []; DB.entries.forEach(function (e) { c[title(e)] = (c[title(e)] || 0) + 1; }); Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, 2).forEach(function (x) { t.push(x); }); var s = spotsOf()[0]; if (s) t.push(s[0].place.name); t = t.concat(["V60", "Matcha", "Milk steaming"]);
      return '<section class="sec fgrp"><h2>Try one of these</h2><div class="chips">' + t.map(function (x) { return '<button type="button" class="chip" data-act="find-try" data-v="' + esc(x) + '">' + esc(x) + "</button>"; }).join("") + '</div><p class="muted" style="margin:12px 0 0">Finds your drinks, places, notes and syrups, plus every lesson and news story.</p></section>';
    }
    var D = findDrinks(FQ), P = findPlaces(FQ), Y = DB.syrups.filter(function (s) { return BC.find.score(FQ, s.name, [s.desc, s.notes, (s.ingredients || []).map(ingLine).join(" ")].join(" ")); }), f = frameReady(), R = f ? f(FQ) : [];
    if (!f) { clearTimeout(FWAIT); FWAIT = setTimeout(function () { if ($("#fres")) paintFind(); }, 250); }
    var ls = R.filter(function (x) { return !x.news && !(x.go === "journal" && !x.jv); }), nw = R.filter(function (x) { return x.news; });
    var to = function (x) { return x.news ? "#news/" + x.news : x.jv ? "#tasting" : x.go === "match" ? "#find" : "#learn/" + x.go + (x.item ? "/" + x.item : ""); };
    var ln = function (x) { return BC.find.line(x.label, x.sub, 'data-act="go" data-to="' + esc(to(x)) + '"'); };
    var grp = function (k, name, L, f1) { if (!L.length) return ""; var n = FALLOF[k] ? 60 : 4; return '<section class="fgrp"><h2>' + name + "<span>" + L.length + '</span></h2><div class="flist">' + L.slice(0, n).map(f1).join("") + "</div>" + (L.length > n ? '<button type="button" class="fmore" data-act="find-all" data-v="' + k + '">Show all ' + Math.min(60, L.length) + "</button>" : "") + "</section>"; };
    var h = grp("d", "Your drinks", D, row) + grp("p", "Places", P, function (g) { return BC.find.line(g[0].place.name, [locOf(g), plural(g.length, g[0].setting === "cafe" ? "visit" : "drink")].filter(Boolean).join(" · "), 'data-act="find-place" data-v="' + esc(g[0].place.name) + '"'); }) + grp("y", "Your syrups", Y, function (s) { return BC.find.line(s.name, s.desc || "Your recipe", 'data-act="syr-open" data-id="' + esc(s.id) + '"'); }) + grp("l", "Lessons", ls, ln) + grp("n", "News", nw, ln);
    return h || (f ? BC.find.none(FQ) : '<p class="muted" role="status" style="text-align:center;margin:30px 0">Looking…</p>');
  }
  function paintFind() { $("#fres").innerHTML = searchHTML(); BC.photos.fill($("#fres")); }
  document.addEventListener("input", function (e) { var id = e.target.id || ""; if (id === "fq") { FQ = e.target.value; FALLOF = {}; paintFind(); } else if (id.slice(0, 3) === "lq-") { var k = id.slice(3), y = scrollY; LQ[k] = e.target.value; if (BC.find.has(LQ[k])) listNow(k); else { var d = document.createElement("div"); d.innerHTML = k === "all" ? vAll() : k === "places" ? vPlaces() : vDrinks(); $("#lbody").innerHTML = d.querySelector("#lbody").innerHTML; BC.photos.fill($("#lbody")); } scrollTo(0, Math.min(y, 0)); } });

  /* logging: matches show up under the box while you type */
  function sugs(id, q) {
    if (id === "f-pn") { var cafe = F.setting === "cafe"; return spotsOf().filter(function (g) { return (g[0].setting === "cafe") === cafe; }).map(function (g) { return { v: g[0].place.name, l: locOf(g), n: [locOf(g), plural(g.length, cafe ? "visit" : "drink")].filter(Boolean).join(" · "), s: q ? BC.find.score(q, g[0].place.name, "") : 1, c: g.length }; }).filter(function (x) { return x.s && x.v !== F.place.name; }).sort(function (a, b) { return b.s - a.s || b.c - a.c; }).slice(0, 3); }
    if (id === "f-cn") return !q ? [] : coffees().map(function (x) { return { v: x.name, k: x.k, n: [x.roaster, plural(x.n, "cup")].filter(Boolean).join(" · "), s: BC.find.score(q, x.name, x.roaster), c: x.n }; }).filter(function (x) { return x.s; }).sort(function (a, b) { return b.s - a.s || b.c - a.c; }).slice(0, 4);
    if (id === "f-cr") { var ro = {}; DB.entries.forEach(function (x) { var z = (x.coffee.roaster || "").trim(); if (z) { var t = plain(z); ro[t] = ro[t] || { v: z, n: "", c: 0 }; ro[t].c++; } }); return !q ? [] : Object.keys(ro).map(function (t) { ro[t].s = BC.find.score(q, ro[t].v, ""); return ro[t]; }).filter(function (x) { return x.s && x.v !== F.coffee.roaster; }).sort(function (a, b) { return b.s - a.s || b.c - a.c; }).slice(0, 3); }
    if (!q) return []; var c = {}, nm = {}; DB.entries.forEach(function (e) { if (e.drink) { var k = e.drink.toLowerCase(); c[k] = (c[k] || 0) + 1; nm[k] = nm[k] || e.drink; } }); BC.DRINKS.concat(BC.QUICK_DRINKS).forEach(function (d) { nm[d.toLowerCase()] = nm[d.toLowerCase()] || d; });
    return Object.keys(nm).map(function (k) { return { v: nm[k], n: c[k] ? "You’ve had " + (c[k] === 1 ? "one" : c[k]) : "", s: BC.find.score(q, nm[k], ""), c: c[k] || 0 }; }).filter(function (x) { return x.s && x.v !== F.drink; }).sort(function (a, b) { return (b.c > 0) - (a.c > 0) || b.s - a.s || b.c - a.c; }).slice(0, 4);
  }
  function sugShow(i) { sugHide(); if (!F) return; var L = sugs(i.id, i.value.trim()); if (!L.length) return; var d = document.createElement("div"); d.className = "sugs"; d.setAttribute("role", "group"); d.setAttribute("aria-label", "Suggestions"); d.innerHTML = L.map(function (x) { return '<button type="button" data-act="sug" data-for="' + i.id + '" data-v="' + esc(x.v) + '" data-l="' + esc(x.l || "") + '"' + (x.k ? ' data-ck="' + esc(x.k) + '"' : "") + '><b>' + esc(x.v) + "</b>" + (x.n ? "<small>" + esc(x.n) + "</small>" : "") + "</button>"; }).join(""); i.parentNode.appendChild(d); }
  function sugHide() { document.querySelectorAll(".sugs").forEach(function (x) { x.remove(); }); }
  ["input", "focusin"].forEach(function (t) { document.addEventListener(t, function (e) { if (/^f-(pn|dr|cn|cr)$/.test(e.target.id)) sugShow(e.target); else if (t === "focusin" && !(e.target.closest && e.target.closest(".sugs"))) setTimeout(function () { var x = document.activeElement; if (!/^f-(pn|dr|cn|cr)$/.test((x || {}).id || "") && !(x && x.closest && x.closest(".sugs"))) sugHide(); }, 250); }); });
  document.addEventListener("pointerdown", function (e) { if (e.target.closest && !e.target.closest(".sugs,#f-pn,#f-dr,#f-cn,#f-cr")) setTimeout(function () { if (!/^f-(pn|dr|cn|cr)$/.test((document.activeElement || {}).id || "")) sugHide(); }, 250); });

  /* log form state */
  var F = null, QUICK = true;
  try { QUICK = localStorage.getItem("brewscool:quick") !== "0"; } catch (e) {}
  var SCORES = [["aroma", "Aroma"], ["acidity", "Brightness"], ["sweetness", "Sweetness"], ["body", "Body"], ["flavor", "Flavor"], ["aftertaste", "Aftertaste"], ["balance", "Balance"]];
  function rateBtns(v) { return [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="' + (v >= n ? "on" : v >= n - .5 && v ? "on half" : "") + '" data-act="rate" data-v="' + n + '" aria-label="' + plural(n, "star") + '" aria-pressed="' + (Math.ceil(v) === n) + '">★</button>'; }).join(""); }
  function blank() { return { id: null, tea: {}, date: today(), setting: "home", drink: "", method: "", rating: 0, fav: false, coffee: { name: "", roaster: "", origin: "", process: "", roast: "" }, place: { name: "", location: "" }, flavors: [], notes: "", serve: "", again: false, recipe: {}, score: {}, photos: [] }; }
  function opts(list, v, ph) { return '<option value="">' + ph + "</option>" + list.map(function (x) { return "<option" + (x === v ? " selected" : "") + ">" + esc(x) + "</option>"; }).join(""); }
  var BOTTLE = '<svg width="18" height="25" viewBox="0 0 40 56" aria-hidden="true"><path d="M15 4 H25 V14 C32 18 33 22 33 27 V48 Q33 52 29 52 H11 Q7 52 7 48 V27 C7 22 8 18 15 14Z" fill="var(--card)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><path d="M7.800 30 H32.200 V48 Q32.200 51 29 51 H11 Q7.800 51 7.800 48Z" fill="var(--coral)" stroke="var(--ink)" stroke-width="2.400"/></svg>';
  var PICS = '<svg width="23" height="23" viewBox="0 0 24 24" fill="var(--mint)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M7 3h14v14H7z"/><path d="M17 21H3V7"/><path d="M8 15l4-4.500 3 3 2-2 3 3.500" fill="none"/></svg>';
  var CAM = '<svg width="23" height="23" viewBox="0 0 24 24" fill="var(--sky)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.400" fill="var(--card)"/></svg>';
  function syrList(t) { return (t || "").split(" + ").map(function (x) { return x.trim(); }).filter(Boolean); }
  function vSyrPick() {
    var on = syrList(F.recipe.syrup), mine = DB.syrups.map(function (x) { return x.name; }), more = on.filter(function (x) { return mine.indexOf(x) < 0; });
    return '<div class="rowx" style="margin-bottom:14px">' + BOTTLE.replace('width="18" height="25"', 'width="32" height="45"') + '<div class="mid"><h2 style="font-size:calc(24px*var(--fh))">Any syrup in it?</h2><span>Tap the ones you used.</span></div><button type="button" class="rbtn" data-act="syr-done" aria-label="Close">✕</button></div>' +
      (mine.length || more.length ? '<span class="flabel">My syrups</span><div class="chips" style="margin:6px 0 16px">' + mine.concat(more).map(function (x) { var o = on.indexOf(x) >= 0; return '<button type="button" class="chip" data-act="syr-tog" data-v="' + esc(x) + '" aria-pressed="' + o + '">' + (o ? "✓ " : "") + esc(x) + "</button>"; }).join("") + "</div>" : "") +
      '<span class="flabel">Not on your list?</span><div class="field" style="margin:6px 0 10px"><label class="sr" for="sy-name">Syrup name</label><div style="display:flex;gap:8px"><input class="in" id="sy-name" placeholder="Type a name, e.g. Mocha" autocomplete="off"><button type="button" class="btn" data-act="syr-add">Add</button></div></div><button type="button" class="btn" data-act="syr-new" style="margin-bottom:16px">+ Save a new recipe</button><button type="button" class="btn d block" data-act="syr-done">Done</button>';
  }
  /* "Other" lets you type your own; names we know, like Phin or Hario V60, still count for the right stamp */
  function otherM(e) { return !!e.mo || !!e.method && !BC.METHODS.some(function (m) { return m[0] === e.method; }); }
  function methodOpts(e) { var o = otherM(e); return opts(BC.METHODS.map(function (m) { return m[0]; }), o ? "" : e.method, "Choose…") + '<option value="@other"' + (o ? " selected" : "") + ">Other…</option>"; }
  function reLog() { var y = scrollY; $("#view").classList.remove("enter"); $("#view").innerHTML = vLog(); BC.photos.fill($("#view")); scrollTo(0, y); }
  /* how the drink made you feel: Siopao thinks, then reacts to the stars; any of the 14 faces can be picked */
  var FALL = false;
  function feelBox(e) {
    if (!BC.sio.on() && !e.feel) return ""; if (!e.rating) return BC.sio.on() ? '<div class="feel">' + BC.sio.bun("smile", 128, { prop: "think", look: "9,-9" }, "log") + "</div>" : "";
    var m = BC.sio.of(e), L = BC.sio.picks(e.rating).slice(); if (L.indexOf(m) < 0) L[3] = m; if (FALL) L = Object.keys(BC.FEELS);
    return '<div class="feel">' + BC.sio.bun(m, 148) + '<span class="ptag" aria-live="polite">' + BC.FEELS[m] + '</span></div><span class="flabel">How did it make you feel?</span><div class="fgrid">' + L.map(function (x) { return '<button type="button" data-act="feel" data-v="' + x + '" aria-pressed="' + (x === m) + '">' + BC.sio.art(x) + BC.FEELS[x] + "</button>"; }).join("") + '</div><button type="button" class="link" data-act="feel-all" style="min-height:44px">' + (FALL ? "Show fewer" : "See all 14 feelings") + "</button>";
  }
  function feelNow(pop) { $("#feel").innerHTML = feelBox(F); var x = $("#feel .so"); if (pop && x) x.classList.add("now"); }
  /* log form: pick the coffee instead of typing it again. At home, the open bags; anywhere else, what you had at that place */
  var BALL = false;
  function bagChoices(e) {
    if (e.setting === "home") return homeBags(e.id).filter(function (g) { return !DB.finished[bagKey(g[0])]; }).map(function (g) { return { L: g, k: bagKey(g[0]), n: +g[0].bag || 1 }; });
    if (!plain(e.place.name)) return [];
    return groupBy(sorted().filter(function (x) { return x.coffee.name && x.id !== e.id && samePlace(x, e); }), function (x) { return coffeeKey(x.coffee); }).map(function (g) { return { L: g, k: coffeeKey(g[0].coffee), n: 1 }; });
  }
  function bagNow(e) { return e.bagk && e.bagk === coffeeKey(e.coffee) ? +e.bag || 1 : bagOf(e.coffee, e.date, e.id); }
  function bagNote(e) {
    if (!(e.coffee.name || "").trim()) return "";
    if (e.setting !== "home") { var m = DB.entries.filter(function (x) { return x.id !== e.id && x.coffee.name && samePlace(x, e) && coffeeKey(x.coffee) === coffeeKey(e.coffee); }).length; return m && plain(e.place.name) ? "You’ve had this here " + (m === 1 ? "once" : m + " times") + "." : ""; }
    var n = bagNow(e), k = bagKeyN(coffeeKey(e.coffee), n), c = homeBags(e.id).filter(function (g) { return bagKey(g[0]) === k; })[0]; c = c ? c.length : 0;
    if (e.id) return "This bag has " + plural(c + 1, "cup") + ", with this one.";
    return c ? "This will be <b>cup " + (c + 1) + "</b> from this bag." : n > 1 ? "New bag! This is <b>bag " + n + "</b> of " + esc(e.coffee.name) + "." : "New bag. This will be the <b>first cup</b>.";
  }
  function noteHTML(e) { var t = bagNote(e), fin = e.setting === "home" && t && !e.cn && !DB.finished[bagKeyN(coffeeKey(e.coffee), bagNow(e))]; return (t ? '<span role="status">' + t + (e.cf ? " It moves to Finished when you save." : "") + "</span>" : "") + (fin ? '<button type="button" class="chip" data-act="bag-last" aria-pressed="' + !!e.cf + '">' + (e.cf ? "✓ " : "") + "Bag is finished</button>" : ""); }
  function vBagPick(e) {
    var C = bagChoices(e), home = e.setting === "home", nm = (e.coffee.name || "").trim(), cur = nm && !e.cn ? (home ? bagKeyN(coffeeKey(e.coffee), bagNow(e)) : coffeeKey(e.coffee)) : "", all = C.length;
    if (cur && !C.some(function (x) { return x.k === cur; })) C.unshift({ L: [], c: e.coffee, k: cur, n: home ? bagNow(e) : 1 });
    var i = C.map(function (x) { return x.k; }).indexOf(cur); if (!BALL && i > 3) C.unshift(C.splice(i, 1)[0]);
    var more = C.length > 4 && !BALL, bare = !C.length && !QUICK, open = e.cn || bare || !nm && !QUICK && (e.coffee.roaster || e.coffee.origin || e.coffee.process || e.coffee.roast), rest = !QUICK && (open || e.cd);
    var h = '<span class="flabel">Which coffee? (optional)</span>' + (!home && !plain(e.place.name) ? '<span class="small muted">Add the name of the place first to see what you had there.</span>' : "");
    h += '<div class="bagg">' + (more ? C.slice(0, 4) : C).map(function (x, j) { var c = x.c || details(x.L), o = x.k === cur; return '<button type="button" class="bagc" data-act="bag-pick" data-k="' + esc(x.k) + '" aria-pressed="' + o + '">' + bagSVG(BAGC[j % 5], 30) + "<span><b>" + esc(c.name) + "</b><small>" + esc([c.roaster, x.L.length ? plural(x.L.length, "cup").replace(" ", "\u00a0") : "", x.n > 1 ? "bag\u00a0" + x.n : ""].filter(Boolean).join(" · ") || "This log") + "</small></span></button>"; }).join("") +
      (bare ? "" : '<button type="button" class="bagc bagn" data-act="bag-new" aria-pressed="' + !!open + '"><i aria-hidden="true">+</i><span><b>New coffee</b></span></button>') + "</div>" + (more ? '<button type="button" class="link" data-act="bag-all" style="align-self:flex-start;min-height:44px">Show all ' + C.length + "</button>" : "");
    if (open) h += '<div class="two"><div class="field"><label for="f-cn">Name</label><input class="in" id="f-cn" data-f="coffee.name" value="' + esc(e.coffee.name) + '" autocomplete="off"></div><div class="field"><label for="f-cr">Roaster</label><input class="in" id="f-cr" data-f="coffee.roaster" value="' + esc(e.coffee.roaster) + '" autocomplete="off"></div></div>';
    if (rest) h += '<div class="two"><div class="field"><label for="f-co">Origin</label><select class="in" id="f-co" data-f="coffee.origin">' + opts(BC.ORIGINS.concat(["Blend"]), e.coffee.origin, "Not sure") + '</select></div><div class="field"><label for="f-cp">Process</label><select class="in" id="f-cp" data-f="coffee.process">' + opts(BC.PROCESSES, e.coffee.process, "Not sure") + '</select></div></div><div class="field"><label for="f-rr">Roast</label><select class="in" id="f-rr" data-f="coffee.roast">' + opts(BC.ROASTS, e.coffee.roast, "Not sure") + "</select></div>";
    h += '<div id="bagnote" class="bagnote">' + noteHTML(e) + "</div>";
    if (!QUICK && cur && !e.cd) h += '<button type="button" class="link" data-act="bag-det" style="align-self:flex-start;text-align:left;min-height:44px">' + ([e.coffee.origin, e.coffee.process, e.coffee.roast].filter(Boolean).map(esc).join(" · ") || "No origin, process or roast yet") + " · Change</button>";
    return h;
  }
  function paintNote() { var n = $("#bagnote"); if (n && F) n.innerHTML = noteHTML(F); }
  document.addEventListener("input", function (e) { if (!F) return; var id = e.target.id; if (id === "f-pn") { setTimeout(function () { var b = $("#bagbox"); if (b && F && !F.cn) b.innerHTML = vBagPick(F); }, 0); } else if (id === "f-cn" || id === "f-cr" || id === "f-dt") setTimeout(paintNote, 0); });

  var LEAF = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20C3 9 9 4 20 4c1 11-4 17-15 15z" fill="var(--green)" stroke="var(--ink)" stroke-width="1.800" stroke-linejoin="round"/><path d="M4 20 14 10" fill="none" stroke="var(--ink)" stroke-width="1.800" stroke-linecap="round"/></svg>', BEAN = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="12" rx="6.500" ry="9" transform="rotate(35 12 12)" fill="#B9794F" stroke="var(--ink)" stroke-width="1.800"/><path d="M16 5.500c-4.500 4 0 7.500-7.500 13" fill="none" stroke="var(--ink)" stroke-width="1.800" stroke-linecap="round"/></svg>';
  var TSCORES = [["aroma", "Aroma"], ["sweetness", "Sweetness"], ["body", "Body"], ["bitter", "Bitterness"], ["dry", "Dryness"], ["aftertaste", "Aftertaste"]];
  function askTea() { return BC.lay && BC.lay.tea() === "ask"; }
  function vKind(e) {
    var t = e.kind === "tea", two = [["coffee", BEAN, "Coffee"], ["tea", LEAF, "Tea"]];
    if (askTea()) { if (e.kind || e.id || e.drink || e.coffee.name || e.method) return ""; return '<section class="sec kask" id="kask"><div class="kasks"><h2 class="sobub">What are you drinking?</h2>' + (BC.sio.on() ? BC.sio.bun("smile", 190, {}, "log") : "") + '</div><div class="two">' + two.map(function (x) { return '<button type="button" class="kbig" data-act="kind" data-v="' + x[0] + '">' + x[1] + "<b>" + x[2] + "</b><small>" + (x[0] === "tea" ? "Green, matcha, milk tea…" : "Espresso, latte, V60…") + "</small></button>"; }).join("") + "</div></section>"; }
    return '<div class="seg two2 kseg" role="group" aria-label="Coffee or tea">' + two.map(function (x) { return '<button type="button" data-act="kind" data-v="' + x[0] + '" aria-pressed="' + ((x[0] === "tea") === t) + '">' + x[1] + x[2] + "</button>"; }).join("") + "</div>";
  }
  function vLog() {
    var e = F; if (!e.kind && BC.isTea(e)) e.kind = "tea"; e.tea = e.tea || {}; var T = e.kind === "tea", QD = T ? BC.QUICK_TEAS : BC.QUICK_DRINKS, isQ = QD.indexOf(e.drink) >= 0, kq = vKind(e);
    var h = '<header class="top logban' + (T ? " tea" : "") + (askTea() && kq ? " ask" : "") + '"><a class="rbtn" href="#journal" aria-label="Cancel">←</a>' + (askTea() && kq ? "" : '<i class="bani" aria-hidden="true">' + (T ? LEAF : BEAN) + "</i>") + '<div class="ttl"><b>' + (e.id ? "Edit tasting" : T ? "Log a tea" : !(askTea() && kq) ? "Log a coffee" : "Log a drink") + "</b></div>" + (askTea() && !kq && !e.id ? '<button type="button" class="banc" data-act="kind" data-v="">Change</button>' : "") + "</header>";
    if (askTea() && kq) return h + kq;
    h += kq + '<div class="lmode" role="group" aria-label="How much detail">' + [["1", "Quick"], ["0", "Detailed"]].map(function (x) { return '<button type="button" data-act="mode" data-v="' + x[0] + '" aria-pressed="' + ((x[0] === "1") === QUICK) + '">' + x[1] + "</button>"; }).join("") + "</div>";
    h += '<section class="sec"><span class="flabel">Where?</span><div class="seg">' + [["home","At home"],["cafe","At a café"],["other","Somewhere else"]].map(function (x) { return '<button type="button" data-act="set" data-k="setting" data-v="' + x[0] + '" aria-pressed="' + (e.setting === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></section>";
    if (e.setting !== "home") { var cf = e.setting === "cafe"; h += '<section class="sec"><div class="field"><label for="f-pn">' + (cf ? "Café name" : "Name of the place") + '</label><input class="in" id="f-pn" data-f="place.name" value="' + esc(e.place.name) + '" autocomplete="off" placeholder="' + (cf ? "" : "e.g. Work, a friend’s house, the park") + '"></div><div class="field"><label for="f-pl">' + (cf ? "Town or address (optional)" : "Location (optional)") + '</label><input class="in" id="f-pl" data-f="place.location" value="' + esc(e.place.location) + '" placeholder="Town or address"></div><div id="plhelp" class="plhelp">' + placeHelp(e) + "</div></section>"; }
    h += '<section class="sec"><span class="flabel">What did you have?</span><div class="chips dgrid">' + QD.map(function (d) { return '<button type="button" class="chip" data-act="set" data-k="drink" data-v="' + esc(d) + '" aria-pressed="' + (e.drink === d) + '">' + esc(d) + "</button>"; }).join("") + '</div><div class="field"><label for="f-dr">Or type it</label><input class="in" id="f-dr" data-f="drink" value="' + (isQ ? "" : esc(e.drink)) + '" autocomplete="off" placeholder="' + (T ? "e.g. Hojicha latte, Salabat" : "e.g. Flat White, Cafecito") + '"></div><div class="seg two2">' + ["Hot", "Iced"].map(function (x) { return '<button type="button" data-act="serve" data-v="' + x + '" aria-pressed="' + (e.serve === x) + '">' + x + "</button>"; }).join("") + "</div></section>";
    var dt = '<div class="field"><label for="f-dt">Date</label><input class="in" type="date" id="f-dt" data-f="date" value="' + esc(e.date) + '" max="' + today() + '"></div>';
    if (T) { var tn = {}; DB.entries.forEach(function (x) { if (x.tea && x.tea.name) tn[x.tea.name] = 1; });
      h += '<section class="sec" id="teabox"><span class="flabel">Which tea? (optional)</span><div class="field"><label for="f-tn">Name</label><input class="in" id="f-tn" data-f="tea.name" value="' + esc(e.tea.name) + '" autocomplete="off" list="dl-teas" placeholder="e.g. Jasmine pearls, Earl Grey"></div><div class="field"><label for="f-tb">Brand or shop</label><input class="in" id="f-tb" data-f="tea.brand" value="' + esc(e.tea.brand) + '" autocomplete="off" placeholder="Where is it from?"></div><datalist id="dl-teas">' + Object.keys(tn).map(function (k) { return '<option value="' + esc(k) + '">'; }).join("") + '</datalist></section><section class="sec"><span class="flabel">How was it made?</span><div class="chips">' + BC.TEA_METHODS.map(function (m) { return '<button type="button" class="chip" data-act="set" data-k="method" data-v="' + m + '" aria-pressed="' + (e.method === m) + '">' + m + "</button>"; }).join("") + "</div>" + dt + "</section>"; }
    else {
    h += '<section class="sec" id="bagbox">' + vBagPick(e) + "</section>";
    h += '<section class="sec two"><div class="field"><label for="f-me">Brew method</label><select class="in" id="f-me" data-f="method">' + methodOpts(e) + '</select></div><div class="field"><label for="f-dt">Date</label><input class="in" type="date" id="f-dt" data-f="date" value="' + esc(e.date) + '" max="' + today() + '"></div></section>' + (otherM(e) ? '<section class="sec" style="margin-top:-8px"><div class="field"><label for="f-mo">What did you brew it with?</label><input class="in" id="f-mo" data-f="method" value="' + esc(e.method) + '" autocomplete="off" list="dl-methods" placeholder="e.g. Phin filter, Origami, Ibrik"></div></section>' : "");
    }
    var sy = syrList(e.recipe.syrup);
    h += '<section class="sec"><span class="flabel">Add to this log (optional)</span><div class="two"><button type="button" class="addb" data-act="syr-pick">' + BOTTLE + (sy.length ? "Syrup ✓" : "+ Syrup") + '</button><button type="button" class="addb" data-act="ph-add"' + (e.photos.length >= 2 ? ' data-full="1"' : "") + '>' + CAM + (e.photos.length ? "Photos " + e.photos.length + "/2" : "+ Photos") + '</button><input type="file" id="f-ph" accept="image/*" multiple hidden><input type="file" id="f-cam" accept="image/*" capture="environment" hidden></div>' +
      (sy.length ? '<div class="chips">' + sy.map(function (x) { return '<button type="button" class="chip" style="background:var(--pink)" data-act="syr-off" data-v="' + esc(x) + '" aria-label="Remove ' + esc(x) + '">' + esc(x) + " ✕</button>"; }).join("") + "</div>" : "") +
      (e.photos.length ? '<div class="phs">' + e.photos.map(function (id) { return '<div class="ph" data-phbox><img alt="Photo for this drink" data-ph="' + esc(id) + '"><button type="button" data-act="ph-del" data-id="' + esc(id) + '" aria-label="Remove photo"><span>✕</span></button><button type="button" class="phe" data-act="ph-edit" data-id="' + esc(id) + '"><b>Edit</b></button></div>'; }).join("") + "</div>" : "") + "</section>";
    var tx = function (k, l, ph, dl) { return '<div class="field"><label for="f-' + k.replace(".", "") + '">' + l + '</label><input class="in" id="f-' + k.replace(".", "") + '" data-f="' + k + '" value="' + esc(e[k.split(".")[0]][k.split(".")[1]]) + '" placeholder="' + ph + '"' + (dl ? ' list="' + dl + '"' : "") + "></div>"; };
    if (!QUICK) h += '<section class="sec rcp" id="rcp"><span class="flabel">Your recipe (optional)</span><div class="two">' + (T ? tx("recipe.dose", "Tea (g or bags)", "3 g, or 1 bag") + tx("recipe.water", "Water (ml)", "250") + tx("recipe.temp", "Temperature", "175°F") + tx("recipe.time", "Steep time", "2 min") + tx("recipe.milk", "Milk", "Whole, oat…", "dl-milks") + tx("recipe.sweet", "Sweetness", "None, honey, 50%") : tx("recipe.dose", "Coffee (g)", "18") + tx("recipe.water", "Water or yield (g)", "36") + tx("recipe.grind", "Grind", "Fine, or your setting") + tx("recipe.grinder", "Grinder", "e.g. DF64") + tx("recipe.temp", "Temperature", "200°F") + tx("recipe.time", "Time", "28 secs") + tx("recipe.milk", "Milk", "Whole, oat…", "dl-milks")) + "</div></section>" +
      '<section class="sec"><span class="flabel">Tasting score (optional)</span><p class="small muted" style="margin:0">1 is low, 5 is high. Skip any you’re not sure about.</p><button type="button" class="link" data-act="go" data-to="#tasting/log" style="align-self:flex-start;min-height:40px">How do I taste these?</button><div class="scores">' + (T ? TSCORES : SCORES).map(function (x) { var v = e.score[x[0]] || 0; return '<div class="scr" role="group" aria-label="' + x[1] + '"><b>' + x[1] + "</b>" + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-act="score" data-k="' + x[0] + '" data-v="' + n + '" aria-pressed="' + (v >= n) + '" aria-label="' + n + ' of 5">' + n + "</button>"; }).join("") + "</div>"; }).join("") + "</div></section>";
    h += '<section class="sec"><span class="flabel" id="rl">How was it?</span><div class="rate" role="group" aria-labelledby="rl">' + rateBtns(e.rating) + '</div><span class="small muted">Tap the same star again for a half star.</span><div id="feel">' + feelBox(e) + "</div></section>";
    h += '<section class="sec"><span class="flabel">Flavors you noticed</span><div class="chips">' + (T ? BC.TEA_FLAVORS : BC.FLAVORS).map(function (f) { var on = e.flavors.map(function (x) { return x.toLowerCase(); }).indexOf(f.toLowerCase()) >= 0; return '<button type="button" class="chip" data-act="flavor" data-v="' + f + '" aria-pressed="' + on + '">' + f + "</button>"; }).join("") + '</div><div class="field"><label for="f-no">Notes (optional)</label><textarea class="in" id="f-no" data-f="notes" placeholder="What stood out? What would you change next time?">' + esc(e.notes) + "</textarea></div>" +
      '<button type="button" class="chip" data-act="fav" aria-pressed="' + e.fav + '" style="align-self:flex-start">' + (e.fav ? "♥ Favorite" : "♡ Mark as favorite") + "</button></section>";
    if (QUICK) h += '<section class="sec card" style="background:var(--mint);margin-bottom:14px"><b>Want to add more?</b><span class="small">Add your recipe and a tasting score. Nothing you typed will be lost.</span><button type="button" class="btn" data-act="mode" data-v="0" style="align-self:flex-start">Add more details</button></section>';
    var before = stampsOf(DB.entries.filter(function (x) { return x.id !== e.id; })), after = stampsOf(DB.entries.filter(function (x) { return x.id !== e.id; }).concat([e])), gain = count(after) - count(before) + (BC.teaOf(e) && !teaStamps(DB.entries.filter(function (x) { return x.id !== e.id; }))[BC.teaOf(e)] ? 1 : 0);
    h += '<div class="hint" id="gain"' + (gain > 0 ? "" : " hidden") + ">Saving this earns <b>" + gain + " new stamp" + (gain === 1 ? "" : "s") + "</b> for your passport.</div>";
    h += '<div class="savebar"><button type="button" class="btn d block" data-act="save">' + (e.id ? "Save changes" : "Save tasting") + "</button></div>";
    var cafes = {}, others = {}, syr = {}; DB.syrups.forEach(function (x) { syr[x.name] = 1; }); DB.entries.forEach(function (x) { if (x.place.name) (x.setting === "cafe" ? cafes : others)[x.place.name] = 1; });
    var dl = function (id, o) { return '<datalist id="' + id + '">' + Object.keys(o).map(function (k) { return '<option value="' + esc(k) + '">'; }).join("") + "</datalist>"; };
    var dd = {}; (T ? BC.TEAS.map(function (x) { return x[0]; }) : BC.DRINKS).forEach(function (d) { dd[d] = 1; });
    var mm = {}; DB.entries.forEach(function (x) { if (x.method && otherM({ method: x.method })) mm[x.method] = 1; });
    return h + dl("dl-methods", mm) + dl("dl-others", others) + dl("dl-syrups", syr) + dl("dl-milks", { Whole: 1, "2%": 1, Oat: 1, Almond: 1, Soy: 1, Coconut: 1 }) + dl("dl-cafes", cafes) + dl("dl-drinks", dd);
  }
  function milestones(n) {
    var L = BC.MILESTONES.map(function (m) { return [m.n, m.name]; }).concat([[TOTAL, "Golden"]]), nx = L.filter(function (x) { return n < x[0]; })[0];
    return '<div class="msbox"><div class="msg">' + L.map(function (x) { var g = n >= x[0]; return '<div class="' + (g ? "got" : "") + '">' + BC.badge(x[1], 50) + "<span>" + x[1] + '<i aria-hidden="true">' + x[0] + "</i>" + '<span class="sr">' + (g ? ", earned" : ", not earned yet, " + x[0] + " stamps") + "</span></span></div>"; }).join("") + '</div><p class="small" style="margin:0;text-align:center">' + (nx ? "<b>" + plural(nx[0] - n, "more stamp") + "</b> to reach " + nx[1] : "<b>You collected them all!</b>") + '</p><button type="button" class="link" data-act="go" data-to="#badges" style="align-self:center;min-height:40px">About the badges</button></div>';
  }
  function sealRow(S) { return '<div class="sealr">' + PAGES.map(function (p) { var d = pageDone(S, p[0]); return "<div>" + BC.seal(d, p[1] + (d ? " seal earned" : " seal not earned yet")) + "<b>" + p[1] + "</b><span>" + Object.keys(S[p[0]]).length + "/" + catalog(p[0]).length + "</span></div>"; }).join("") + "</div>"; }
  function vPassport() {
    var S = stampsOf(DB.entries), tab = PT;
    var tabs = [["methods","Methods",BC.METHODS.length],["drinks","Drinks",BC.DRINKS.length],["origins","Origins",BC.ORIGINS.length],["processes","Process",BC.PROCESSES.length],["teas","Teas",BC.TEAS.length]]; S.teas = teaStamps(DB.entries);
    var items = catalog(tab), have = S[tab];
    items = items.filter(function (x) { return have[x[0]]; }).concat(items.filter(function (x) { return !have[x[0]]; }));
    var n = count(S), vol = (DB.vols || []).length + 1;
    return back("My coffee passport" + (vol > 1 ? " no. " + vol : ""), n + " of " + TOTAL + " stamps") + '<section class="sec card" style="background:var(--crema)">' + milestones(n) + '</section><section class="sec card" style="margin-bottom:16px"><h2 style="font-size:calc(19px*var(--fs))">Finish a page, earn a gold seal</h2>' + sealRow(S) + (n >= 10 && n < TOTAL ? '<button class="btn d" data-act="share" data-v="mile" data-x="' + BC.MILESTONES.filter(function (m) { return n >= m.n; }).pop().n + '" style="align-self:flex-start">' + SHI + "Share my milestone</button>" : "") + (n >= TOTAL ? '<div class="btnrow"><button class="btn y" data-act="cert">Share my certificate</button><button class="btn" data-act="new-vol">Start passport no. ' + (vol + 1) + "</button></div>" : "") + "</section>" +
      '<div class="chips" role="group" aria-label="Stamp types">' + tabs.map(function (t) { return '<button type="button" class="chip" data-act="ptab" data-v="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + " " + Object.keys(S[t[0]]).length + "/" + t[2] + "</button>"; }).join("") + "</div>" +
      '<section class="sec card"><div class="stamps">' + items.map(function (x, i) { return stampBtn(tab, x[0], x[1], have[x[0]], i); }).join("") + "</div></section><p class=\"small muted\" style=\"text-align:center\">Tap a dashed stamp to see how to earn it.</p>";
  }
  var PT = "methods";
  function APPIC() { return '<span class="appic">' + LOGO().replace("<svg ", '<svg width="46" height="46" ') + "</span>"; }
  function nums(L) { return '<ol class="nums">' + L.map(function (x, i) { return '<li><i aria-hidden="true">' + (i + 1) + "</i><span>" + x + "</span></li>"; }).join("") + "</ol>"; }
  function testCard(first) {
    return '<section class="sec card" style="background:var(--crema)"><div class="rowx">' + APPIC() + '<h2 style="font-size:calc(20px*var(--fs));flex:1">Try the Android app early</h2></div><p style="margin:0">It’s in testing on Google Play, in the US and the Philippines. Email me from your Gmail and I’ll send you an invite. The message is already written, so you only tap Send.</p><a class="btn d" href="' + MAIL + '">Email me for an invite</a>' + (first ? '<div class="btnrow" style="justify-content:space-between"><button class="link" data-act="go" data-to="#getapp" style="min-height:44px">Why get the app?</button><button class="link" data-act="go" data-to="#getapp" style="min-height:44px">I have an iPhone</button></div>' : "") + "</section>" +
      '<section class="sec card" style="background:var(--mint)"><h2 style="font-size:calc(20px*var(--fs))">Why do you need my email?</h2><p style="margin:0">Brew’s Cool is still in <b>closed testing</b>. Google Play only lets people on my tester list install it, and that list is made of Gmail addresses.</p>' + nums(["Email me from the Gmail you use on your Android phone.", "I add you to the list and send you a link.", "Tap the link, install, and keep the app for at least 14 days."]) + '<div class="note2"><b>Only for testing.</b> No newsletters, and I never share it. Ask me anytime and I’ll take you off the list. Once the app is public, nobody needs to email me.</div></section>';
  }
  function iosCard() { return '<section class="sec card" style="background:var(--sky)"><h2 style="font-size:calc(20px*var(--fs))">On an iPhone</h2><p style="margin:0">No email needed. Add it from Safari:</p>' + nums(["Open brewscool.com in Safari.", "Tap the Share button, the square with an arrow pointing up.", "Tap <b>Add to Home Screen</b>, then <b>Add</b>."]) + "</section>"; }
  function vGetApp(home) {
    var ic = function (d, c) { return '<span class="wic" aria-hidden="true" style="background:var(--' + c + ')"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg></span>"; };
    var W3 = [['<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', "lighty", "One tap from your home screen", "No typing a web address or hunting for a tab."], ['<rect x="6" y="2.500" width="12" height="19" rx="3"/><path d="M10.500 18.500h3"/>', "sky", "More room", "No address bar. Your journal gets the whole screen."], ['<path d="M3 9c5-5 13-5 18 0M6.500 12.500c3-3 8-3 11 0M4 3l16 18"/><circle cx="12" cy="18" r="1"/>', "mint", "Works offline", "Log a cup in a café with no signal."], ['<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500"/>', "peach", "Always up to date", "New features and Monday’s coffee news arrive by themselves."], ['<path d="M7 3v5l-2 3v10h14V11l-2-3V3M7 8h10M9 15h6"/>', "pink", "A little gift for your character", "A barista apron with your name, a Siopao beanie, Siopao on your shoulder and a coffee shop to stand in."]];
    return back("Why get the app?", "Same journal, closer to your cup", home ? "#journal" : "#about") + '<section class="sec card" style="margin-top:12px"><ul class="why">' + W3.map(function (x) { return "<li>" + ic(x[0], x[1]) + "<div><b>" + x[2] + "</b><span>" + x[3] + "</span></div></li>"; }).join("") + "</ul></section>" +
      (INAPP ? "" : (IOS ? iosCard() + testCard() : testCard() + iosCard()) + (DB.entries.length ? '<section class="sec card"><h2 style="font-size:calc(20px*var(--fs))">Bring your journal along</h2><p style="margin:0">Your tastings are saved in this browser. Save a backup file before you switch, then import it if the app opens empty.</p><button class="btn" data-act="export" style="align-self:flex-start">Save a backup file</button></section>' : "")) + '<p class="small muted" style="text-align:center">The website stays free, and nothing gets taken away.</p>';
  }
  function vAbout() {
    return back("Meet the maker", "About Brew’s Cool", "#me") +
      '<section class="sec"><div class="polaroid"><img src="img/jeki.png" alt="Illustration of Jeki in a pink hoodie and cap, holding an iced coffee, with a little dumpling friend on his shoulder" width="715" height="490"></div></section>' +
      '<section class="sec"><h2 style="font-size:calc(30px*var(--fh))">Hi, I’m Jeki!</h2><p class="small" style="margin:0;font-weight:700;color:var(--rust)">Jeki Bacsal · brews coffee · makes content · loves to sing · builds app prototypes</p>' +
      '<p style="margin:0">Brew’s Cool is a tasting journal for anyone who loves coffee. Log what you drink in seconds, collect a stamp for every new brew method, drink, origin and process, and learn as you go with guides and 3D how-tos.</p>' +
      '<p style="margin:0">I made it because I kept forgetting the cups I loved: where I had them, what was in them, and what to try next.</p></section>' + (INAPP ? "" : testCard(true)) +
      '<section class="sec card"><h2 style="font-size:calc(22px*var(--fh))">Say hi</h2><p class="small muted" style="margin:0">Questions, ideas or a café I should try? I read every message.</p><a class="btn d" href="mailto:hello@brewscool.com">hello@brewscool.com</a></section>' +
      '<section class="sec card" style="background:var(--peach)"><h2 style="font-size:calc(22px*var(--fh))">More from Jeki</h2><p class="small" style="margin:0">My coffee blog, videos, favorite gear and other apps.</p><a class="btn" href="https://www.itsmejeki.com/" target="_blank" rel="noopener" aria-label="Visit itsmejeki.com, opens in a new tab">itsmejeki.com <span aria-hidden="true">↗</span></a></section>' +
      '<section class="sec card" style="background:var(--mint)"><h2 style="font-size:calc(22px*var(--fh))">How we pick coffees</h2><p style="margin:0">' + FAIR + "</p></section>" +
      '<p class="small muted" style="text-align:center">Brew’s Cool 1.27 · <a href="privacy.html">Privacy</a><br>Made with coffee in Westmont, IL</p><p class="small muted" style="text-align:center;margin-top:10px">© 2026 The Jeki Studio. All rights reserved.<br>Brew’s Cool, its drawings, characters (yes, Siopao too) and writing may not be copied or reused without permission.</p>';
  }
  function vBackup() {
    return back(DB.me ? "Back up my journal" : "Bring back my journal", DB.me ? plural(DB.entries.length, "tasting") + " on this phone" : "", DB.me ? "#me" : "#character") + (!DB.me ? "" : '<section class="sec card" style="background:var(--lighty)"><h2 style="font-size:calc(20px*var(--fs))">Save a backup</h2><p style="margin:0">Your journal, photos, syrups and profile are saved only on this phone. Save a backup file now and then, and keep it somewhere safe like Google Drive.</p><button class="btn d" data-act="export">Save a backup file</button></section>') + '<section class="sec card"><h2 style="font-size:calc(20px*var(--fs))">Got a new phone?</h2><p style="margin:0">Import your backup file here. Tastings you already have won’t be doubled.</p><label class="btn" for="f-imp">Import a backup file</label><input type="file" id="f-imp" accept=".json,application/json" class="sr"></section>';
  }
  function vSiopao() {
    var on = DB.sio !== false;
    return back("Siopao", "", "#me") + '<section class="sec card" style="background:var(--lighty);margin-top:12px;align-items:center;text-align:center">' + BC.sio.bun("happy", 180, null, "meet") + '<h2>Hi, I’m Siopao!</h2><p style="margin:0">I’m a little steamed bun. I tag along while you drink coffee, and I make faces about it. Tap me to see them all.</p></section>' +
      '<section class="sec card"><div class="rowx"><div style="flex:1"><h2 style="font-size:calc(20px*var(--fs))">Show Siopao</h2><p class="small" style="margin:4px 0 0">Turn him off and he stays out of every page. The feelings you saved are kept.</p></div><button type="button" class="sotg" role="switch" aria-checked="' + on + '" data-act="sio-on" aria-label="Show Siopao"><i></i></button></div></section>';
  }
  function vBadges() {
    var n = count(stampsOf(DB.entries)), lv = level(), W2 = { Regular: "A cup, for showing up", Explorer: "A compass, for trying new things", "Coffee pro": "A bean, for the serious ones", Golden: "A star, for every single stamp" };
    var L = BC.MILESTONES.map(function (m) { return [m.name, m.n]; }).concat([["Golden", TOTAL]]), all = lv === "Golden";
    return back("Badges", "Earned with stamps, shown by your name", "#me") + '<section class="sec" style="margin-top:12px"><ul class="bdl">' + L.map(function (x) { var g = all || n >= x[1]; return '<li class="' + (g ? "got" : "") + '">' + BC.badge(x[0], 54) + "<div><b>" + x[0] + "</b><span>" + W2[x[0]] + "</span></div><strong>" + (g ? "Earned" : x[1] + " stamps") + "</strong></li>"; }).join("") + "</ul></section>" +
      '<section class="sec card" style="background:var(--crema)"><h2 style="font-size:calc(20px*var(--fs))">Where it shows</h2><p style="margin:0">On your character, on your profile, and on the pictures you share. You can turn it off for any picture before you share it.</p></section>';
  }
  function linkRow(t, d, to) { return '<button type="button" class="row" data-act="go" data-to="' + to + '"><span class="mid"><b>' + t + "</b><span>" + d + '</span></span><b aria-hidden="true">›</b></button>'; }
  /* ---------- favorites: worked out from the logs, unless the person picked one ---------- */
  var FKIND = { drink: "Drink", coffee: "Coffee", cafe: "Café" };
  function coffeeName(c) { return c.name + (c.roaster ? ", " + c.roaster : ""); }
  function favName(k, e) { return k === "drink" ? e.drink : k === "coffee" ? coffeeName(e.coffee) : e.place.name.trim(); }
  function favRank(k) {
    var G = groupBy(sorted(), function (e) { return k === "drink" ? plain(e.drink) : k === "coffee" ? (e.coffee.name ? coffeeKey(e.coffee) : "") : e.setting === "cafe" ? plain(e.place.name) : ""; }).map(function (g) {
      var rt = g.filter(function (e) { return e.rating; }), days = {}; g.forEach(function (e) { days[e.date] = 1; });
      var nm = groupBy(g, function (e) { return favName(k, e); }).sort(function (a, b) { return b.length - a.length; })[0][0]; return { v: favName(k, nm), g: g, h: g.filter(function (e) { return e.fav; }).length, r: rt.length ? rt.reduce(function (a, e) { return a + e.rating; }, 0) / rt.length : 0, d: Object.keys(days).length, l: g[0].date }; });
    return G.filter(function (x) { return x.h || x.r || k === "cafe"; }).sort(function (a, b) { return b.h - a.h || (k === "cafe" ? b.d - a.d : 0) || b.r - a.r || (a.l < b.l ? 1 : a.l > b.l ? -1 : 0); });
  }
  function favWhy(k, x) { return k === "cafe" && !x.h ? plural(x.d, "visit") : x.h ? "♥ " + (x.h === 1 ? "once" : x.h + " times") + (k === "cafe" ? " · " + plural(x.d, "visit") : "") : "Your top rated"; }
  var SHOP = '<svg viewBox="0 0 64 64" fill="none" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M11 28V55H53V28" fill="var(--card)"/><path d="M8 27 13 11H51L56 27Z" fill="var(--card)"/><path d="M8 27 13 11H22.500L20 27ZM32 11H41.500L44 27H32Z" fill="var(--coral)"/><path d="M8 27a6 6 0 0 0 12 0 6 6 0 0 0 12 0 6 6 0 0 0 12 0 6 6 0 0 0 12 0Z" fill="var(--card)"/><rect x="17" y="38" width="13" height="17" fill="var(--sky)"/><rect x="36" y="38" width="11" height="9" fill="var(--lighty)"/></svg>';
  /* three ways to show the favorites: a board, an order ticket, or three in a row */
  function favLook(look, n) {
    gdefs(); var lab = { drink: "Drink", coffee: "Coffee", cafe: "Café" }, say = { drink: "One", coffee: "made with", cafe: "from" };
    return '<section class="sec card likes fav3 fv-' + look + '"><div class="sechead"><h2>' + (look === "ticket" ? "My usual order" : "My favorites") + '</h2><button class="link" data-act="go" data-to="#favorites">Edit</button></div><div class="fvg">' + ["drink", "coffee", "cafe"].map(function (k) {
      var f = favOf(k), pic = k === "drink" ? (f.v ? drinkPic({ drink: f.v, coffee: {} }) : drinkPic({ drink: "latte macchiato x", coffee: {} })) : k === "coffee" ? bagSVG("#F2C75F", 46) : SHOP;
      return '<button type="button" class="fv ' + k + (f.v ? "" : " none") + '" data-act="go" data-to="' + (f.x ? "#loved/" + k : "#favorites") + '"><i class="fvp" aria-hidden="true">' + pic + '</i><span class="fvt"><em>' + (look === "ticket" ? say[k] : lab[k]) + "</em><b>" + esc(f.v || (look === "ticket" ? "your favorite " + lab[k].toLowerCase() : "Tap to pick")) + "</b>" + (f.v && f.why ? "<small>" + esc(f.why.replace(/^Your pick · /, "")).replace(/♥ /g, "♥\u00a0").replace(/(\d+) visit/, "$1\u00a0visit") + "</small>" : "") + "</span></button>"; }).join("") + "</div>" +
      (n ? '<button class="link" data-act="go" data-to="#loved" style="align-self:center;min-height:44px">' + (n === 1 ? "See my ♥ drink" : "See all " + n + " ♥ drinks") + "</button>" : "") + "</section>";
  }
  function favOf(k) {
    var mine = ((DB.me || {}).fav || {})[k] || "", L = favRank(k), hit = mine ? L.filter(function (x) { return plain(x.v) === plain(mine) || (k === "coffee" && plain(x.g[0].coffee.name) === plain(mine)); })[0] : L[0];
    return { mine: !!mine, v: mine || (hit ? hit.v : ""), x: hit, why: mine ? "Your pick" + (hit && hit.h ? " · " + favWhy(k, hit) : "") : hit ? favWhy(k, hit) : "", L: L };
  }
  function loved() { return sorted().filter(function (e) { return e.fav; }); }
  function favCard() {
    var n = loved().length;
    var look = BC.lay && BC.lay.favs ? BC.lay.favs() : "now"; if (look !== "now") return favLook(look, n);
    return '<section class="sec card likes" style="background:var(--pink)"><div class="sechead"><h2>My favorites</h2><button class="link" data-act="go" data-to="#favorites">Edit</button></div><div class="favs">' + Object.keys(FKIND).map(function (k) {
      var f = favOf(k); return '<button type="button" class="favr" data-act="go" data-to="' + (f.x ? "#loved/" + k : "#favorites") + '"><b>' + FKIND[k] + "</b><span>" + (f.v ? "<strong>" + esc(f.v) + "</strong><small>" + esc(f.why) + "</small>" : '<small>' + (k === "cafe" ? "Nothing yet. Log a drink from a café." : "Nothing yet. Tap ♥ on a drink you love.") + '</small>') + '</span><i aria-hidden="true">›</i></button>'; }).join("") + "</div>" + (n ? '<button class="link" data-act="go" data-to="#loved" style="align-self:flex-start;min-height:44px">' + (n === 1 ? "See my ♥ drink" : "See all " + n + " ♥ drinks") + "</button>" : "") + "</section>";
  }
  function vLoved(k) {
    var f = FKIND[k] && favOf(k), L = f && f.x ? f.x.g : loved();
    return back(f && f.x ? esc(f.v) : "Drinks I love", f && f.x ? plural(L.length, "log") + " · " + esc(f.why) : plural(L.length, "drink") + " with a ♥", k === "all" ? "#journal" : "#me") + '<section class="sec" style="margin-top:12px">' + (L.map(row).join("") || '<div class="empty">Tap ♥ on a drink you love, and it shows up here.</div>') + "</section>";
  }
  function vFavs() {
    return back("My favorites", "Filled in from your logs, or pick your own", "#me") + Object.keys(FKIND).map(function (k, i) {
      var f = favOf(k), T = f.L.slice(0, 5); if (f.x && T.indexOf(f.x) < 0) T = [f.x].concat(T.slice(0, 4));
      return '<section class="sec card" style="background:' + ["var(--pink)", "var(--peach)", "var(--mint)"][i] + '"><h2 style="font-size:calc(20px*var(--fs))">' + FKIND[k] + '</h2><div class="favn"><b>' + (f.v ? esc(f.v) : "Nothing yet") + "</b><span>" + (f.v ? (f.mine ? "" : "From your logs · ") + esc(f.why) : "Log a drink, or type one below.") + "</span>" + (f.mine && f.L.length ? '<button type="button" class="link" data-act="fav-auto" data-k="' + k + '">Use my logs</button>' : "") + "</div>" +
        (T.length ? '<div class="chips">' + T.map(function (x) { return '<button type="button" class="chip" data-act="fav-pick" data-k="' + k + '" data-v="' + esc(x.v) + '" aria-pressed="' + (x === f.x) + '">' + (x.h ? '<span aria-hidden="true">♥ </span>' : "") + esc(x.v) + "</button>"; }).join("") + "</div>" : "") +
        '<div class="field"><label for="fv-' + k + '">Something else</label><div class="favt"><input class="in" id="fv-' + k + '" data-k="' + k + '" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="' + ["e.g. Cortado", "The beans you love", "Your go-to place"][i] + '"><button type="button" class="btn" data-act="fav-type" data-k="' + k + '">Use this</button></div></div></section>'; }).join("");
  }
  function setFav(k, v) { DB.me = DB.me || {}; DB.me.fav = Object.assign({}, DB.me.fav); if (v) DB.me.fav[k] = v; else delete DB.me.fav[k]; save(); again(); toast(v ? "Saved" : "Now it follows your logs"); }
  document.addEventListener("keydown", function (e) { if (e.key === "Enter" && /^fv-/.test(e.target.id)) { e.preventDefault(); $('[data-act="fav-type"][data-k="' + e.target.dataset.k + '"]').click(); } });

  function vMe() {
    var S = stampsOf(DB.entries), n = count(S), me = DB.me || {}, t = me.taste || {}, st = streak(), vols = DB.vols || [];
    var tags = (t.drink || []).concat(t.roast && t.roast !== "Not sure" ? [t.roast + " roast"] : [], t.flavors || [], (t.home || []).filter(function (x) { return !/yet/.test(x); }).map(function (x) { return x + " at home"; }));
    return back("My profile") + '<section class="sec card taped" style="background:var(--crema);margin-top:12px"><div class="hero">' + badged('<a class="bigav" href="#character" aria-label="Change my character">' + avSVG(132, "My character") + "</a>", 50) + "<h2>" + esc(me.name || "Coffee lover") + "</h2><p><b>" + (level() || rankOf(n)) + "</b> · " + plural(n, "stamp") + (st > 1 ? " · " + st + "-week streak" : "") + '</p><button class="link" data-act="go" data-to="#character">Change my name or character</button></div>' + milestones(n) + "</section>" +
      '<section class="sec card" style="background:var(--sky)"><h2 style="font-size:calc(20px*var(--fs))">Back up my journal</h2><p style="margin:0">' + (DB.backed ? "Last backup: " + esc(nice(DB.backed)) + "." : "You haven’t saved a backup yet.") + ' Your journal lives only on this phone, so keep a copy.</p><div class="btnrow"><button class="btn d" data-act="export">Save a backup file</button><button class="link" data-act="go" data-to="#backup" style="min-height:44px">Import a backup</button></div></section>' +
      (vols.length ? '<section class="sec card" style="background:var(--lighty)"><h2 style="font-size:calc(19px*var(--fs))">Golden passports</h2>' + vols.map(function (v, i) { return '<div class="favl"><b>Passport no. ' + (i + 1) + "</b><span>" + esc(nice(v.date)) + ", " + parse(v.date).getFullYear() + "</span></div>"; }).join("") + '<button class="btn" data-act="cert" style="align-self:flex-start">Share my certificate</button></section>' : "") +
      '<section class="sec card"><div class="sechead"><h2>Gold seals</h2><button class="link" data-act="go" data-to="#passport">See passport</button></div>' + sealRow(S) + "</section>" +
      '<section class="sec card likes" style="background:var(--mint)"><div class="sechead"><h2>How I like my coffee</h2><button class="link" data-act="go" data-to="#taste">' + (tags.length ? "Edit" : "Answer") + "</button></div>" + (tags.length ? '<div class="chips minit">' + homeTags(tags).map(function (x) { return '<span class="ptag">' + esc(x) + "</span>"; }).join("") + '</div><p class="small" style="margin:0">These help choose your Picked for you.</p>' : '<p style="margin:0">Answer 5 quick questions and we’ll pick coffees for you.</p>') + "</section>" +
      favCard() +
      '<section class="sec">' + linkRow("My syrups", plural(DB.syrups.length, "recipe"), "#syrups") + linkRow("Theme and colors", colorNow(), "#colors") + linkRow("Text size", BC.TEXT[BC.text.now()], "#text") + linkRow("Siopao", BC.sio.on() ? "Tagging along" : "Taking a nap", "#siopao") + '<button type="button" class="row" data-act="tour"><span class="mid"><b>Take the quick tour</b><span>See where everything is</span></span><b aria-hidden="true">›</b></button>' + '<button type="button" class="item rowx" style="background:var(--peach)" data-act="go" data-to="#about"><img src="img/jeki.png" alt="" class="mk"><span class="mid"><b class="big">Meet the maker</b><span>Who made Brew’s Cool, and how to say hi</span></span><b aria-hidden="true">›</b></button></section><p class="small muted" style="text-align:center;margin-bottom:4px">Brew’s Cool 1.27 · <a href="privacy.html">Privacy</a><br>© 2026 The Jeki Studio. All rights reserved.</p><p style="text-align:center;margin:0"><button class="link" data-act="go" data-to="#startover" style="min-height:44px">Start over</button></p>';
  }
  /* making a character and answering the coffee questions; W is the working copy, W.first = first time opening the app */
  var W = null;
  function work(first) { var me = DB.me || {}; W = { first: first, name: me.name || "", av: JSON.parse(JSON.stringify(me.av || BC.CHARACTERS[0][1])), taste: JSON.parse(JSON.stringify(me.taste || {})), fav: JSON.parse(JSON.stringify(me.fav || {})) }; ["drink", "flavors", "home", "goal"].forEach(function (k) { if (!Array.isArray(W.taste[k])) W.taste[k] = []; }); }
  function sws(k, list, cur) { return '<div class="sws">' + list.map(function (x) { var v = x[0], c = x.length > 2 ? x[1] : x[0]; return '<button type="button" class="sw" data-act="av" data-k="' + k + '" data-v="' + v + '" style="background:' + c + '" aria-label="' + x[x.length - 1] + '" aria-pressed="' + (cur === v) + '"></button>'; }).join("") + "</div>"; }
  function skipBtn() { return '<button class="aa" data-act="text-next" aria-label="Text size: ' + BC.TEXT[BC.text.now()] + '. Tap to change">Aa</button>' + '<button class="link" data-act="ob-skip" style="font-size:calc(15px*var(--fs));min-height:44px">Skip</button>'; }
  /* the character maker: one tab per kind of part. While you scroll, the tabs stay at the top with a small framed copy of the character beside them */
  var MK = null, MKT = [["start", "Starters"], ["hair", "Hair"], ["hat", "Hats"], ["face", "Face"], ["cl", "Clothes"], ["ex", "Extras"]];
  /* the app-only set: anyone can try it on, and it unlocks for good once the installed app has been opened */
  function appKit() { return INAPP || !!DB.appset; }
  function isApp(k, v) { return BC.APPSET.some(function (x) { return x[0] === k && x[1] === v; }); }
  function appTag(k, v) { return isApp(k, v) && !appKit() ? '<em class="apptg">App</em>' : ""; }
  var KITN = { barista: "Barista apron", siopao: "Siopao beanie", buddy: "Siopao buddy", cafe: "Coffee shop" };
  function kitPic(x, z) { var o = JSON.parse(JSON.stringify(BC.avatar2(W ? W.av : DB.me && DB.me.av || BC.CHARACTERS[0][1]))); o.ex = o.ex.filter(function (y) { return y !== "cup" && y !== "phones" && y !== "buddy"; }); o.nm = ((W ? W.name : DB.me && DB.me.name) || "").trim(); if (x[0] === "ex") o.ex.push(x[1]); else o[x[0]] = x[1]; return BC.avatar(o, z || 100); }
  function kitTile(x) { var on = x[0] === "ex" ? W.av.ex.indexOf(x[1]) >= 0 : W.av[x[0]] === x[1]; return '<button type="button" class="mkc" data-act="' + (x[0] === "ex" ? "av-ex" : "av") + '"' + (x[0] === "ex" ? "" : ' data-k="' + x[0] + '"') + ' data-v="' + x[1] + '" aria-pressed="' + on + '"><i>' + kitPic(x) + "</i><span>" + KITN[x[1]] + "</span>" + appTag(x[0], x[1]) + "</button>"; }
  function listOf(L) { return L.length < 2 ? L.join("") : L.length === 2 ? L.join(" and ") : L.slice(0, -1).join(", ") + ", and " + L[L.length - 1]; }
  function kitSheet() {
    var L = BC.appOnly(W.av);
    openSheet('<h2 style="margin:0">' + (L.length > 1 ? "These come with the app" : "This one comes with the app") + '</h2><p style="margin:6px 0 0">' + listOf(L.map(function (x, i) { var n = KITN[x[1]]; return i && !/^Siopao/.test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : n; })) + '. Get the free app and ' + (L.length > 1 ? "they’re" : "it’s") + ' yours to keep. The rest of your character is ready to go.</p><div class="kitav">' + BC.avatar(W.av, 150, "Your character") + '</div><button type="button" class="btn d block" data-act="kit-save">Save without ' + (L.length > 1 ? "them" : "it") + '</button><button type="button" class="btn block" style="margin-top:10px" data-act="kit-get">How to get the app</button><button type="button" class="btn block" style="margin-top:10px" data-act="kit-back">Keep playing</button>');
  }
  /* the first time the installed app is open on the journal */
  function kitHello() {
    if (!INAPP || DB.appset || !DB.me || TS >= 0 || overlay() || !/^(#journal)?$/.test(location.hash)) return; DB.appset = 1; save();
    openSheet('<h2 style="margin:0">Thanks for installing!</h2><p style="margin:6px 0 0">Here’s a little something for your character. These four are yours to keep.</p><div class="kitg">' + BC.APPSET.map(function (x) { return '<div class="mkc"><i>' + kitPic(x) + "</i><span>" + KITN[x[1]] + "</span></div>"; }).join("") + '</div><button type="button" class="btn d block" data-act="kit-try">Try them on</button><button type="button" class="btn block" style="margin-top:10px" data-act="kit-later">Maybe later</button>');
  }
  function mkPics(k, over, zoom) { var a = W.av, cur = a[k]; return '<div class="mkg">' + BC.PARTS[k].map(function (x) { var o = Object.assign({}, a, over || {}); o[k] = x[0]; return '<button type="button" class="mkc" data-act="av" data-k="' + k + '" data-v="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '"><i>' + (zoom ? BC.avatar(o, 100).replace('viewBox="0 0 120 120"', 'viewBox="' + zoom + '"') : BC.avatar(o, 100)) + "</i><span>" + x[1] + "</span>" + appTag(k, x[0]) + "</button>"; }).join("") + "</div>"; }
  function mkRow(t, h) { return '<div class="mkr"><h2>' + t + "</h2>" + h + "</div>"; }
  function mkPanel() {
    var a = W.av, t = MK.tab, near = { ex: a.ex.filter(function (x) { return x !== "cup" && x !== "phones" && x !== "buddy"; }) }, up = "30 36 60 60", bare = { gl: "none", ex: near.ex, hat: a.hat === "hijab" ? "hijab" : "none" };
    if (t === "start") return '<p class="small" style="margin:0">Pick one to start with, then change anything you like in the other tabs.</p><div class="chg">' + BC.CHARACTERS.map(function (c, i) { return '<button type="button" data-act="av-pre" data-v="' + i + '" aria-label="' + c[0] + '" aria-pressed="' + (JSON.stringify(BC.avatar2(c[1])) === JSON.stringify(a)) + '">' + BC.avatar(BC.avatar2(c[1]), 100) + "</button>"; }).join("") + "</div>";
    if (t === "hair") return (a.hat === "hijab" ? '<p class="hint" style="margin:0">The hijab covers the hair. Change it in Hats to see these.</p>' : "") + mkRow("Hair color", sws("hc", BC.HAIR_COLORS2, a.hc)) + mkRow("Style", (a.hat !== "none" && a.hat !== "hijab" ? '<p class="small" style="margin:0">Shown without your hat, so you can see the hair.</p>' : "") + mkPics("hair", { hat: "none", ex: near.ex }));
    if (t === "hat") return mkRow("Pick a hat", mkPics("hat", near)) + (a.hat !== "none" ? mkRow("Hat color", sws("hatc", BC.HAT_COLORS, a.hatc)) : "");
    if (t === "face") return mkRow("Skin", sws("skin", BC.SKINS2, a.skin)) + mkRow("Eyes", mkPics("eyes", bare, up)) + mkRow("Eyebrows", mkPics("brow", bare, up)) + mkRow("Mouth", mkPics("mouth", bare, up)) + mkRow("Beard and mustache", mkPics("fac", bare, "24 30 72 72")) + mkRow("Freckles", '<div class="chips"><button type="button" class="chip" data-act="av-ex" data-v="freckles" aria-pressed="' + (a.ex.indexOf("freckles") >= 0) + '">Freckles</button></div>');
    if (t === "cl") return mkRow("Color", sws("top", BC.TOP_COLORS2, a.top)) + mkRow("What to wear", mkPics("cl", near));
    return mkRow("Glasses", mkPics("gl", near, "26 24 68 68")) + mkRow("Earrings", a.hat === "hijab" ? '<p class="small" style="margin:0">The hijab covers these.</p>' : mkPics("ear", near, "22 30 76 76")) + mkRow("Also", '<div class="chips">' + BC.EXTRAS2.slice(0, 2).map(function (x) { return '<button type="button" class="chip" data-act="av-ex" data-v="' + x[0] + '" aria-pressed="' + (a.ex.indexOf(x[0]) >= 0) + '">' + x[1] + "</button>"; }).join("") + "</div>") + mkRow("Background", sws("bg", BC.BGS, a.bg)) + mkRow(appKit() ? "From your app set" : "Comes with the app", '<div class="mkg">' + kitTile(BC.APPSET[2]) + kitTile(BC.APPSET[3]) + "</div>" + (appKit() ? "" : '<p class="small" style="margin:0">Try these on! There’s also a barista apron in Clothes and a Siopao beanie in Hats.</p>'));
  }
  function mkSay() { return '<button type="button" class="btn mkb" data-act="av-rand">Surprise me</button><button type="button" class="btn mkb" data-act="av-undo"' + (MK.undo.length ? "" : " disabled") + ">Undo</button>"; }
  function vCharacter() {
    if (!MK || MK.w !== W) MK = { w: W, tab: W.first ? "start" : "hair", undo: [], old: JSON.stringify(W.av) }; W.av = BC.avatar2(W.av); W.av.nm = W.name.trim(); if (!MK.new0) MK.new0 = JSON.stringify(W.av);
    return (W.first ? '<header class="top"><div class="ttl"><b>Make your character</b><small>Step 1 of 2</small></div>' + skipBtn() + "</header>" : back("My character", "", "#me")) +
      '<section class="mkstage" id="mkstage"><span class="bigav" id="avp">' + BC.avatar(W.av, 140, "Your character so far") + '</span><div class="mkside"><div class="field"><label for="w-nm">Your name</label><input class="in" id="w-nm" data-w="name" value="' + esc(W.name) + '" maxlength="24" autocomplete="off" placeholder="e.g. Sam"></div><div class="btnrow" id="mkbtns">' + mkSay() + "</div></div></section>" + (W.first ? '<a class="link" href="#backup" style="display:inline-block;margin-top:6px">Used Brew’s Cool before? Import my backup</a>' : "") +
      '<div class="mkbar" id="mkbar"><button type="button" class="mkfr" data-act="av-top" aria-label="Your character. Go back to the top" tabindex="-1"><span id="mkfr">' + BC.avatar(W.av, 84) + '</span></button><div class="mktabs" role="tablist" aria-label="Parts">' + MKT.map(function (x) { return '<button type="button" role="tab" data-act="av-tab" data-v="' + x[0] + '" aria-selected="' + (MK.tab === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></div>" +
      '<section class="mkpanel" id="mkpanel">' + mkPanel() + "</section>" +
      '<div class="savebar"><button type="button" class="btn d block" data-act="av-save">' + (W.first ? "Next: how you like your coffee" : "Save my character") + "</button></div>";
  }
  /* repaint only what changed, so the page never jumps while choosing */
  function mkPaint() { $("#avp").innerHTML = BC.avatar(W.av, 140, "Your character so far"); $("#mkfr").innerHTML = BC.avatar(W.av, 84); $("#mkbtns").innerHTML = mkSay(); $("#mkpanel").innerHTML = mkPanel(); document.querySelectorAll(".mktabs button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.v === MK.tab); }); mkStick(); }
  /* how much of the top the title row covers while it stays put */
  function topH() { var h = $("#view>.top"); return h && getComputedStyle(h).position === "sticky" ? h.offsetHeight : 0; }
  function mkStick() { var b = $("#mkbar"), s = $("#avp"); if (!b || !s) return; var on = s.getBoundingClientRect().bottom < 46 + topH(); if (b.classList.contains("on") !== on) { b.classList.toggle("on", on); b.querySelector(".mkfr").tabIndex = on ? 0 : -1; } }
  addEventListener("scroll", mkStick, { passive: true });
  function mkAct(a, b) {
    var was = JSON.stringify(W.av), sel = '[data-act="' + a + '"]' + (b.dataset.v ? '[data-v="' + b.dataset.v + '"]' : "") + (b.dataset.k ? '[data-k="' + b.dataset.k + '"]' : "");
    if (a === "av-top") { scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); return; }
    if (a === "av-tab") { MK.tab = b.dataset.v; var bar = $("#mkbar"), up = bar.classList.contains("on"); mkPaint(); if (up) scrollTo(0, $("#mkpanel").offsetTop - bar.offsetHeight - topH()); mkStick(); return; }
    if (a === "av-undo") { if (MK.undo.length) W.av = JSON.parse(MK.undo.pop()); W.av.nm = W.name.trim(); mkPaint(); var u = $("[data-act=av-undo]"); if (u && !u.disabled) u.focus({ preventScroll: true }); return; }
    if (a === "av") W.av[b.dataset.k] = b.dataset.v; else if (a === "av-pre") W.av = BC.avatar2(BC.CHARACTERS[+b.dataset.v][1]); else if (a === "av-rand") W.av = BC.avatarRandom();
    else { var xi = W.av.ex.indexOf(b.dataset.v); if (xi >= 0) W.av.ex.splice(xi, 1); else W.av.ex.push(b.dataset.v); }
    W.av.nm = W.name.trim();
    if (JSON.stringify(W.av) !== was) { MK.undo.push(was); if (MK.undo.length > 40) MK.undo.shift(); }
    mkPaint(); var f = $("#view " + sel); if (f) f.focus({ preventScroll: true });
  }
  /* a character that was opened but not changed is saved exactly as it was */
  function mkDone() {
    if (!MK || MK.w !== W) return W.av; var c = function (t) { var o = JSON.parse(t); delete o.nm; return JSON.stringify(o); }, old = JSON.parse(MK.old);
    if (c(JSON.stringify(W.av)) === c(MK.new0)) { if (old.v === 2) old.nm = W.name.trim(); return old; }
    return appKit() ? W.av : BC.appStrip(W.av, JSON.parse(MK.new0));
  }
  function mkLocked() { return !appKit() && MK && MK.w === W && JSON.stringify(mkDone()) !== MK.old && BC.appOnly(W.av).length > 0; }
  var QS = [["drink", "How do you drink it?", ["Black", "A little milk", "Milky", "Sweet", "Hot", "Iced"], "var(--peach)", 6], ["flavors", "Which flavors sound good?", ["Chocolaty", "Nutty", "Caramel", "Fruity", "Floral", "Earthy"], "var(--lighty)", 3], ["roast", "What roast do you like?", ["Light", "Medium", "Dark", "Not sure"], "var(--sky)", 1], ["home", "How do you make coffee at home?", ["Espresso", "Pour-over", "French press", "Drip machine", "Cold brew", "I don’t yet"], "var(--mint)", 6], ["goal", "What are you here for?", ["Remember what I drink", "Learn to brew", "Try new cafés", "Collect stamps"], "var(--pink)", 4]];
  function vTaste() {
    return (W.first ? '<header class="top"><a class="rbtn" href="#character" aria-label="Back">←</a><div class="ttl"><b style="font-size:calc(23px*var(--fh))">How do you like your coffee?</b><small>Step 2 of 2. Skip any you’re not sure about.</small></div>' + skipBtn() + "</header>" : back("How I like my coffee", "Skip any you’re not sure about", "#me")) +
      QS.map(function (q) { var cur = W.taste[q[0]]; return '<section class="sec card" style="background:' + q[3] + '"><h2 style="font-size:calc(19px*var(--fs))">' + q[1] + "</h2>" + (q[4] === 3 ? '<span class="small">Pick up to 3</span>' : "") + '<div class="chips">' + q[2].map(function (o) { return '<button type="button" class="chip" data-act="ts" data-k="' + q[0] + '" data-v="' + o + '" aria-pressed="' + (Array.isArray(cur) ? cur.indexOf(o) >= 0 : cur === o) + '">' + o + "</button>"; }).join("") + "</div></section>"; }).join("") +
      '<div class="savebar"><button type="button" class="btn d block" data-act="ts-save">' + (W.first ? "Done, let’s go!" : "Save") + "</button></div>";
  }
  var EIC = function (d) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--star)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
  function vEntry(e) {
    var info = [["Date", nice(e.date)], ["Where", e.setting === "cafe" ? [e.place.name, e.place.location].filter(Boolean).join(", ") || "Café" : e.setting === "home" ? "Home" : [e.place.name, e.place.location].filter(Boolean).join(", ") || "Somewhere else"], ["Served", e.serve], [BC.isTea(e) ? "How it was made" : "Brew method", e.method], ["Tea", e.tea ? [e.tea.name, e.tea.brand].filter(Boolean).join(" · ") : ""], ["Sweetness level", e.recipe.sweet], ["Coffee", [e.coffee.name, e.coffee.roaster].filter(Boolean).join(" · ")], ["Origin", e.coffee.origin], ["Process", e.coffee.process], ["Roast", e.coffee.roast], ["Flavors", e.flavors.join(", ")], ["Recipe", [["dose", BC.isTea(e) ? "g tea" : "g coffee"], ["water", BC.isTea(e) ? "ml water" : "g water"]].map(function (x) { var v = e.recipe[x[0]]; return v ? v + (/^[\d.]+$/.test(String(v).trim()) ? " " + x[1] : "") : ""; }).concat([e.recipe.grind && "grind " + e.recipe.grind, e.recipe.grinder, e.recipe.temp && (/^\d+$/.test(e.recipe.temp) ? e.recipe.temp + "°" : e.recipe.temp), e.recipe.time && (/^\d+$/.test(e.recipe.time) ? e.recipe.time + " secs" : e.recipe.time)]).filter(Boolean).join(" · ")], ["Milk", e.recipe.milk], ["Syrup or sweetener", e.recipe.syrup], ["Tasting score", SCORES.filter(function (x) { return e.score[x[0]]; }).map(function (x) { return x[1] + " " + e.score[x[0]]; }).join(" · ")], ["Notes", e.notes]];
    var get = function (k) { return info.filter(function (x) { return x[0] === k; })[0][1]; }, coffee = [e.coffee.name, e.coffee.roaster].filter(Boolean).join(", "), m = BC.sio.of(e), n = e.photos.length, sz = Math.floor(e.rating), wide = { Recipe: 1, "Tasting score": 1, Notes: 1, "Syrup or sweetener": 1 };
    var rest = info.filter(function (x) { return x[1] && ["Date", "Where", "Coffee", "Flavors"].indexOf(x[0]) < 0; });
    return '<div class="ehead"><div class="einfo"><h2>' + esc(title(e)) + (e.fav ? ' <span class="heart">♥</span>' : "") + "</h2>" + '<div class="erow">' + (e.rating ? '<div class="est" role="img" aria-label="' + e.rating + ' of 5 stars">' + [0, 1, 2, 3, 4].map(function (i) { return '<b style="--i:' + i + '" class="' + (i < sz ? "" : i < e.rating ? "half" : "no") + '">★</b>'; }).join("") + "</div>" : '<div class="small muted" style="margin:8px 0">Not rated</div>') + (m && BC.sio.on() ? '<p class="sobub epun" role="status">' + BC.sio.line("f-" + m) + "</p>" : "") + "</div>" +
      '<div class="ekey"><div><span>' + EIC('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>') + get("Date") + "</span>" + (get("Where").length < 15 ? "<em>/</em>" : "") + "<span>" + EIC('<path d="M12 21c5-5.500 7-8.500 7-11.500a7 7 0 0 0-14 0C5 12.500 7 15.500 12 21z"/><circle cx="12" cy="9.500" r="2.400"/>') + esc(get("Where")) + "</span></div>" + (coffee ? "<div><span>" + EIC('<ellipse cx="12" cy="12" rx="6.500" ry="9" transform="rotate(35 12 12)"/><path d="M16 5.500c-4.500 4 0 7.500-7.500 13"/>') + esc(coffee) + "</span></div>" : "") + "</div></div>" +
      (m && BC.sio.on() ? '<div class="emood">' + BC.sio.bun(m, 84, null, "feel") + "</div>" : "") + "</div>" + (e.feel && !BC.sio.on() ? '<p class="small" style="margin:8px 0 0"><b>Felt:</b> ' + BC.FEELS[e.feel] + "</p>" : "") +
      (n ? '<div class="pols' + (n > 1 ? " two" : "") + '">' + e.photos.map(function (id, i) { return '<button type="button" class="pol" style="--t:' + (i ? 3 : -2.5) + "deg;--i:" + i + ";" + BC.shot.style((e.pv || {})[id]) + '" data-phbox data-act="ph-open" data-id="' + esc(id) + '" aria-label="See photo larger"><img alt="Photo of this drink" data-ph="' + esc(id) + '"></button>'; }).join("") + "</div>" : "") +
      (rest.length || e.flavors.length ? '<div class="eother"><h3>Other details</h3><dl>' + rest.map(function (x) { return '<div class="' + (wide[x[0]] ? "w" : "") + '"><dt>' + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + (e.flavors.length ? '<div class="w"><dt>Flavors</dt><dd class="chips">' + e.flavors.map(function (x) { return '<span class="ptag">' + esc(x) + "</span>"; }).join("") + "</dd></div>" : "") + "</dl></div>" : "") +
      '<button class="btn d block" style="margin-top:14px" data-act="share" data-v="drink" data-id="' + e.id + '">' + SHI + 'Share this drink</button><div class="two" style="margin-top:10px"><button class="btn y" data-act="edit" data-id="' + e.id + '">Edit</button><button class="btn" data-act="favtoggle" data-id="' + e.id + '">' + (e.fav ? "♥ Unfavorite" : "♡ Favorite") + '</button></div><button class="btn block" style="margin-top:10px;min-height:46px;font-size:calc(15px*var(--fs))" data-act="del" data-id="' + e.id + '">Delete</button>';
  }


  /* ---------- text size ---------- */
  function textSeg() { var n = BC.text.now(); return '<div class="tsz" role="group" aria-label="Text size">' + [1, 2, 3].map(function (i) { return '<button type="button" data-act="text" data-v="' + i + '" aria-pressed="' + (n === i) + '"><i aria-hidden="true" style="font-size:' + [18, 23, 29][i - 1] + 'px">Aa</i>' + BC.TEXT[i] + "</button>"; }).join("") + "</div>"; }
  function vText() {
    return back("Text size", "For the whole app and every lesson", "#me") + '<section class="sec" style="margin-top:12px">' + textSeg() + '</section><section class="sec card"><span class="small muted">This is how it looks</span><h2 style="font-size:calc(22px*var(--fh))">Iced Spanish latte</h2><div class="stars">★★★★★</div><p style="margin:0">Creamy and sweet, with a little caramel at the end. I’d order this again on a warm day.</p><div class="chips"><span class="ptag">Creamy</span><span class="ptag">Caramel</span></div><button class="btn y" data-act="go" data-to="#journal" style="align-self:flex-start">See my journal</button></section>';
  }

  /* Siopao gives you a lift back to the top of long pages, but stays away from forms, the tour and first setup */
  BC.sio.lift(function () { return $("#learnwrap").hidden && TS < 0 && !document.body.classList.contains("ob") && !overlay() && !/^#(log|share|character|taste|startover|syrup)\b/.test(location.hash); });
  BC.sio.side(function () { return $("#learnwrap").hidden && TS < 0 && !document.body.classList.contains("ob") && !overlay() && !/^#(log|share|character|taste|startover|syrup)\b/.test(location.hash); });

  /* ---------- the quick tour ---------- */
  /* Siopao is the guide. When he is turned off, your own character shows you around instead */
  var TS = -1, TOUR = [], sioName = function () { var n = DB.me && DB.me.name; return n ? ", " + esc(n) : ""; };
  function tourStops() {
    var on = BC.sio.on(), L = [
      { m: "happy", t: on ? "Hi" + sioName() + "! I’m Siopao." : "Welcome" + sioName() + "!", p: (on ? "I’m a little bun who loves coffee. Want me to show you around? It’s " : "Want a quick look around? It’s ") + "@ short stops. First, pick the text size that’s easiest to read:", x: function () { return textSeg(); }, go: "Show me around" },
      { m: "yum", q: '.nav [data-tab="log"]', t: "Log every cup", p: on ? "Tap the + after you drink something. Give it stars, and I’ll react! You can also pick how it made you feel and add photos." : "Tap the + after you drink something. Give it stars, pick flavors, and add photos if you like." },
      { m: "excited", q: '#view>.tbs [data-tb="3"], #t-pass', t: "Collect stamps", p: "New drinks, brew methods, origins and processes all earn stamps. There are 72 to find, with badges and awards along the way." },
      { here: 1, q: ".sotalk", t: "That’s me!", p: "Tap me here for a coffee pun. You’ll find me on other pages too, always up to something." },
      { m: "smile", o: { prop: "lens" }, q: '.nav [data-tab="find"]', t: "Find your next coffee", p: "Answer four quick questions, and see beans that fit your taste." },
      { m: "smile", o: { prop: "glasses", look: "-5,8" }, q: '.nav [data-tab="learn"], .nav [data-tab="news"]', t: "Learn a little", p: "Swipe through short lessons, learn how to taste coffee, and try a quiz. Fresh coffee news comes in every Monday." },
      { m: "cheeky", q: ".top .avbtn", t: "This one’s all you", p: "Change your character, colors and text size, and save a backup of your journal." + (on ? " Need some quiet? You can turn me off here too. No hard feelings!" : " You can replay this tour here too.") },
      { m: "love", t: "You’re all set!", p: on ? "Thanks for letting me show you around. So, what are we drinking today?" : "What are you drinking today?", go: "end" }
    ];
    L = L.filter(function (x) { return !x.q || (!x.here || on) && document.querySelector(x.q); });
    L[0].p = L[0].p.replace("@", String(L.length - 2)); return L;
  }
  function newHere() { if (!DB.tour && !DB.entries.length) tourStart(); }
  function tourStart() { if ($("#tour")) return; closeSheet(); if (location.hash && location.hash !== "#journal") { history.replaceState(history.state, "", "#journal"); route(); } mark(); TS = 0; TOUR = tourStops(); document.body.classList.add("touring"); var d = document.createElement("div"); d.id = "tour"; d.innerHTML = '<div class="hole"></div><div class="tip" role="dialog" aria-modal="true" aria-labelledby="tour-h" tabindex="-1"></div>'; document.body.appendChild(d); tourShow(); }
  function tourEnd(to) { var d = $("#tour"); if (d) { d.remove(); unmark(); } document.body.classList.remove("touring", "t-here"); TS = -1; DB.tour = 1; save(); scrollTo(0, 0); if (to) setTimeout(function () { F = null; go(to); }, 60); }
  function tourShow() {
    var d = $("#tour"), s = TOUR[TS], last = TS === TOUR.length - 1; if (!d || !s) return;
    var tip = d.querySelector(".tip"), hole = d.querySelector(".hole"), btn = function (a, l, c) { return '<button type="button" class="btn ' + (c || "") + '" data-act="' + a + '">' + l + "</button>"; };
    document.body.classList.toggle("t-here", !!s.here);
    tip.innerHTML = '<div class="who">' + (s.here ? "" : BC.sio.on() ? '<span class="tsio">' + BC.sio.bun(s.m, 84, s.o) + "</span>" : '<span class="bigav">' + avSVG(64) + "</span>") + '<div><h2 id="tour-h">' + s.t + "</h2>" + (s.q ? '<span class="small muted">' + TS + " of " + (TOUR.length - 2) + "</span>" : "") + "</div></div><p>" + s.p + "</p>" + (s.x ? s.x() : "") +
      '<div class="tbt">' + (last ? btn("tour-log", "+ Log a drink", "c") + btn("tour-end", "Look around first") : (TS ? btn("tour-back", "Back") : btn("tour-end", "Skip")) + btn("tour-next", s.go || "Next", "d")) + "</div>" + (s.q ? '<button type="button" class="link" data-act="tour-end">Skip the tour</button>' : "");
    tourPlace(); tip.scrollTop = 0; tip.focus({ preventScroll: true });
  }
  function tourPlace(still) {
    var d = $("#tour"), s = TOUR[TS]; if (!d || !s) return;
    var tip = d.querySelector(".tip"), hole = d.querySelector(".hole"), vh = innerHeight, vw = document.documentElement.clientWidth;
    tip.style.cssText = ""; if (!s.q) { d.className = "mid"; hole.style.cssText = ""; return; }
    d.className = "";
    var els = [].slice.call(document.querySelectorAll(s.q)).filter(function (x) { return x.offsetHeight; }); if (!els.length) { TS++; tourShow(); return; }
    if (!still && !els[0].closest(".nav")) scrollBy(0, els[0].getBoundingClientRect().top - 90);
    var a = 1e4, b = 1e4, c = 0, e = 0; els.forEach(function (x) { var r = (x.querySelector(".plus") || x).getBoundingClientRect(); a = Math.min(a, r.left); b = Math.min(b, r.top); c = Math.max(c, r.right); e = Math.max(e, r.bottom); });
    var m = 6; e = Math.min(e, b + vh * (vh < 700 ? .24 : .38)); a = Math.max(4, a - m); b = Math.max(4, b - m); c = Math.min(vw - 4, c + m); e = Math.min(vh - 2, e + m);
    hole.style.cssText = "left:" + a + "px;top:" + b + "px;width:" + (c - a) + "px;height:" + (e - b) + "px;border-radius:" + (els[0].getAttribute("data-tab") === "log" || els[0].classList.contains("avbtn") ? "50%" : "18px");
    var up = b > vh - e, room = Math.max(160, (up ? b : vh - e) - 26);
    tip.style.maxHeight = room + "px"; if (up) tip.style.bottom = vh - b + 14 + "px"; else tip.style.top = e + 14 + "px";
  }
  addEventListener("resize", function () { tourPlace(true); });
  document.addEventListener("keydown", function (e) { if (TS < 0) return; if (e.key === "Escape") tourEnd(); else if (e.key === "Tab") { var f = $("#tour").querySelectorAll("button"), i = [].indexOf.call(f, document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } });

  /* ---------- colors ---------- */
  function colorNow() { var o = BC.theme.read(); return BC.STYLES[o.style][0] + ", " + BC.THEMES[o.color][0] + (o.auto ? ", matches my phone" : ""); }
  function vColors() {
    var o = BC.theme.read(), held = o.auto && BC.theme.dark() && o.color !== "midnight";
    return back("Theme and colors", "Pick a theme, then a color for it", "#me") + '<section class="sec" style="margin-top:12px"><h2>Theme</h2><div class="stg" role="group" aria-label="Theme">' + Object.keys(BC.STYLES).map(function (k) { var on = o.style === k; return '<button type="button" class="stb" data-act="style" data-v="' + k + '" aria-pressed="' + on + '"><span class="stp ' + k + '" aria-hidden="true"><i></i><i></i><i></i></span><b>' + (on ? "✓ " : "") + BC.STYLES[k][0] + "</b><small>" + BC.STYLES[k][1] + "</small></button>"; }).join("") + '</div></section><section class="sec"><h2>' + BC.STYLES[o.style][0] + ' colors</h2><div class="thg" role="group" aria-label="Color">' + Object.keys(BC.THEMES).map(function (t) { var p = BC.PAL[t], on = o.color === t, bx = function (c, h) { return '<i style="height:' + h + "px;background:" + p[c] + ";border-color:" + p.edge + '"></i>'; };
      return '<button type="button" class="thb" data-act="theme" data-v="' + t + '" aria-pressed="' + on + '"><span class="thp" aria-hidden="true" style="background:' + p.paper + '">' + (t === "cotton" ? '<i class="ribbon" style="border-color:' + p.edge + '"></i>' : bx("crema", 34)) + bx("teal", 20) + "<span>" + bx("coral", 20) + bx("mint", 20) + bx("sky", 20) + bx("pink", 20) + '</span></span><span class="tht"><b>' + (on ? "✓ " : "") + BC.THEMES[t][0] + "</b>" + BC.THEMES[t][1] + "</span></button>"; }).join("") + "</div></section>" +
      '<section class="sec card" style="background:var(--mint)"><div class="rowx"><div style="flex:1"><h2 style="font-size:calc(19px*var(--fs))">Match my phone</h2><p style="margin:3px 0 0;font-size:calc(14px*var(--fs))">When your phone goes dark, Brew’s Cool switches to Midnight. When it’s light again, your color comes back.</p></div>' + sw("theme-auto", "Match my phone", o.auto) + "</div></section>" + (held ? '<div class="hint">Your phone is in dark mode, so you’re seeing Midnight now. Turn off <b>Match my phone</b> to use ' + BC.THEMES[o.color][0] + " all the time.</div>" : "");
  }
  function sw(act, label, on, v) { return '<button type="button" class="swt" role="switch" aria-checked="' + !!on + '" aria-label="' + label + '" data-act="' + act + '"' + (v ? ' data-v="' + v + '"' : "") + "><i></i></button>"; }

  /* ---------- share cards ---------- */
  var SHI = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M7.500 8L12 3.500 16.500 8M5 12v8h14v-8"/></svg>';
  var SH = null, SHC = null, SHN = 0;
  /* the pun stays the same while you change the card, until you ask for another */
  function sharePun(m) { if (!m) return ""; if (!SH.pun || SH.punm !== m) { SH.pun = BC.sio.line("f-" + m).replace(/\u2060/g, ""); SH.punm = m; } return SH.pun; }
  function shareData() {
    var me = DB.me || {}, base = { me: me, logo: LOGO(), level: level() }, S = stampsOf(DB.entries), n = count(S);
    if (SH.v === "drink") { var e = DB.entries.filter(function (x) { return x.id === SH.id; })[0]; if (!e) return null; var ic = e.drink ? BC.DRINK_ICON(e.drink) : methodOf(e) ? BC.METHODS.filter(function (m) { return m[0] === methodOf(e); })[0][1] : "cup";
      return Object.assign(base, { kind: "drink", title: title(e), rating: e.rating, chips: e.flavors.slice(0, 4), where: e.setting === "home" ? "Made at home" : e.setting === "cafe" ? "At a café" : "Out and about", place: e.setting === "home" ? "" : e.place.name, notes: e.notes, date: MONTHS[parse(e.date).getMonth()] + " " + parse(e.date).getDate(), day: nice(e.date), photos: e.photos, feel: BC.sio.on() || e.feel ? BC.sio.of(e) : "", pun: sharePun(BC.sio.on() || e.feel ? BC.sio.of(e) : ""), icon: stampSVG(ic, true, 0), file: "my-coffee" }); }
    if (SH.v === "month") { var d0 = parse(LM + "-01"), on = {}, list = inMonth(LM), top = {}, best = ""; list.forEach(function (e) { on[+e.date.slice(8)] = 1; var t = title(e); top[t] = (top[t] || 0) + 1; if (!best || top[t] > top[best]) best = t; });
      var cafes = groupBy(list, placeKey).length, ns = newStamps(function (d) { return d.slice(0, 7) === LM; }).length;
      return Object.assign(base, { kind: "month", label: MONTHS[d0.getMonth()], lead: (d0.getDay() + 6) % 7, days: new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate(), on: on, stats: [[String(list.length), list.length === 1 ? "cup" : "cups"], [String(cafes), cafes === 1 ? "café" : "cafés"], [best || "–", "top drink"]], more: ns ? plural(ns, "new stamp") : "", file: "my-coffee-month" }); }
    if (SH.v === "mile") { var r = BC.MILESTONES.filter(function (m) { return m.n === +SH.x; })[0] || BC.MILESTONES[0]; return Object.assign(base, { kind: "award", n: r.n, title: "{who} " + (/^[AEIOU]/.test(r.name) ? "an " : "a ") + r.name + "!", verb: [" is", "I’m"], sub: n + " of " + TOTAL + " coffee stamps collected", file: "my-coffee-milestone" }); }
    if (SH.v === "page") return Object.assign(base, { kind: "award", seal: BC.seal(1), title: "{who} a gold seal!", verb: [" earned", "I earned"], sub: { methods: "Tried every brew method in the passport", drinks: "Tried every drink in the passport", origins: "Tasted every origin in the passport", processes: "Tasted every process in the passport" }[SH.x], file: "my-gold-seal" });
    var list2 = String(SH.x).split("|").map(function (x) { var i = x.indexOf(":"); return [x.slice(0, i), x.slice(i + 1)]; });
    return Object.assign(base, { kind: "award", stamps: list2.slice(0, 3).map(function (x) { return stampSVG((catalog(x[0]).filter(function (c) { return c[0] === x[1]; })[0] || [0, "cup"])[1], true, 0); }), title: "{who} " + (list2.length === 1 ? "a new stamp!" : list2.length + " new stamps!"), verb: [" got", "I got"], sub: list2.map(function (x) { return x[1]; }).join(", "), file: "my-new-stamps" });
  }
  function vShare() {
    var d = shareData(), o = SH.o, t = function (k, l, s) { return '<div class="tgl"><div><b>' + l + "</b>" + (s ? "<span>" + s + "</span>" : "") + "</div>" + sw("sh-opt", l, o[k], k) + "</div>"; };
    return back(d.kind === "drink" ? "Share this drink" : d.kind === "month" ? "Share my month" : "Share this", "This is the picture people will see", d.kind === "drink" ? "#journal" : d.kind === "month" ? "#month" : "#passport") +
      '<section class="sec"><img id="sh-img" class="shc" alt="" width="1080" height="1350"></section><section class="sec card" style="gap:2px;padding:8px 14px">' +
      (d.kind === "drink" && d.photos.length ? t("photo", "My photo") + (d.photos.length > 1 && o.photo ? '<span class="small">Tap to show one or both</span><div class="shp" role="group" aria-label="Photos on the card">' + d.photos.slice(0, 2).map(function (id, i) { var on = o.pick.indexOf(i) >= 0; return '<button type="button" data-act="sh-pick" data-v="' + i + '" aria-pressed="' + on + '" aria-label="Photo ' + (i + 1) + '"><img alt="" data-ph="' + esc(id) + '"><i aria-hidden="true">' + (on ? "✓" : "") + "</i></button>"; }).join("") + "</div>" : "") : "") + (d.kind === "drink" && d.feel ? t("feel", "My feeling", BC.FEELS[d.feel]) + (o.feel ? '<button type="button" class="btn" data-act="sh-pun" style="align-self:flex-start">Try another pun</button>' : "") : "") + (d.me.name ? t("name", "My name") : "") + (d.me.av ? t("av", "My character") : "") + (d.level ? t("badge", "My badge", d.level) : "") + (d.kind === "drink" && d.place ? t("place", d.where === "At a café" ? "Café name" : "Place name", "Only shows if you turn it on") : "") + (d.kind === "drink" && d.notes ? t("notes", "My notes", "Only shows if you turn it on") : "") +
      '</section><section class="sec"><button type="button" class="btn d block" data-act="sh-go">' + SHI + 'Share</button><button type="button" class="btn block" data-act="sh-save">Save picture</button></section>';
  }
  function paintShare() {
    var d = shareData(), my = ++SHN, ph = d.kind === "drink" && SH.o.photo && d.photos.length ? Promise.all(SH.o.pick.filter(function (i) { return d.photos[i]; }).map(function (i) { return BC.photos.view(d.photos[i]).catch(function () {}); })) : Promise.resolve([]);
    ph.then(function (u) { u = u.filter(Boolean); d.photo = u[0]; d.photo2 = u[1]; return BC.card(d, SH.o); }).then(function (c) { if (my !== SHN) return; SHC = { c: c, name: d.file + ".png" }; var i = $("#sh-img"); if (i) { i.src = c.toDataURL("image/png"); i.alt = "Your share picture"; } }).catch(function () { toast("That picture couldn’t be made. Please try again."); });
  }

  /* ---------- start over ---------- */
  var BUN = '<svg class="bun" viewBox="78 74 358 342" role="img" aria-label="A nervous little bun, shaking with gritted teeth"><g class="bun-l1" fill="#1B1210"><path d="M387.8 410.7C387.0 409.9 387.8 408.8 392.7 403.9C395.5 401.1 399.1 396.9 400.7 394.7C403.8 390.3 404.6 389.6 405.7 390.8C406.7 391.7 406.7 391.6 405.8 393.7C402.7 401.1 390.1 413.0 387.8 410.7ZM362.8 407.8C360.7 405.6 361.5 404.8 369.3 401.6C381.1 396.8 389.0 390.3 396.1 379.8C401.0 372.4 401.9 371.5 403.4 371.5C406.2 371.5 405.6 373.7 400.4 381.5C392.4 393.7 383.0 401.7 371.0 406.4C365.9 408.5 363.9 408.8 362.8 407.8ZM101.1 241.7C100.0 241.2 100.5 237.9 102.5 231.9C107.5 217.2 112.2 210.2 125.9 196.9C135.5 187.7 140.6 184.3 142.3 186.1C143.5 187.3 142.8 188.5 139.3 191.2C134.3 194.9 124.1 204.4 120.2 209.0C113.2 217.2 110.5 222.0 106.8 233.4C104.0 241.6 103.4 242.6 101.1 241.7ZM92.5 226.8C91.4 225.4 94.4 215.1 97.9 208.3C101.4 201.5 107.5 195.5 111.0 195.5C114.1 195.5 113.4 197.5 109.0 201.5C103.8 206.1 99.9 212.5 96.5 221.8C94.4 227.6 93.8 228.3 92.5 226.8Z"></path></g><g class="bun-l2" fill="#1B1210"><path d="M112.2 408.7C104.8 404.8 98.9 399.2 96.5 393.9C94.9 390.2 93.4 382.4 94.3 381.6C95.2 380.5 95.8 381.2 96.8 384.4C99.4 393.4 106.0 401.3 114.0 404.9C118.4 406.9 119.3 408.1 117.7 409.7C116.6 410.8 116.0 410.7 112.2 408.7ZM132.2 404.9C124.0 400.1 114.5 392.9 111.2 389.1C104.1 380.8 99.5 370.7 102.3 369.7C103.7 369.1 104.6 370.2 107.5 375.3C113.5 386.2 117.7 390.5 129.4 398.2C136.4 402.7 137.5 403.7 137.4 404.6C137.2 406.2 134.8 406.3 132.2 404.9ZM402.4 234.1C402.0 233.6 401.2 231.6 400.7 229.5C399.6 224.7 397.3 218.0 395.5 214.5C389.7 203.0 375.9 188.6 365.6 183.2C361.4 181.1 360.7 179.9 362.5 178.3C365.2 175.8 372.3 180.7 385.5 194.0C396.1 204.7 403.3 218.0 405.7 231.6C406.2 234.4 404.1 236.1 402.4 234.1ZM411.3 217.2C410.9 216.8 410.3 215.5 410.0 214.4C407.7 205.3 404.9 200.4 397.1 192.4C391.2 186.4 390.0 184.5 392.1 184.5C393.7 184.5 401.3 190.8 404.8 194.9C410.3 201.6 415.9 215.4 413.9 217.4C413.1 218.2 412.2 218.2 411.3 217.2Z"></path></g><g class="bun-b"><g class="bun-s"><path d="M245.4 125.0C233.9 120.8 222.9 112.3 219.9 105.6C216.8 98.7 221.5 90.0 228.8 89.2C233.5 88.6 236.6 90.0 241.0 94.4C247.6 101.0 250.5 107.5 251.8 118.4C252.9 127.1 252.4 127.6 245.4 125.0ZM257.0 124.3C254.5 121.6 256.2 112.4 260.5 104.6C269.2 89.0 281.6 83.9 287.9 93.2C294.3 102.7 281.6 118.2 262.5 124.3C258.0 125.8 258.4 125.8 257.0 124.3Z" fill="#F4474D"></path><path d="M250.8 136.9C250.4 132.5 250.5 132.6 244.0 130.3C220.0 121.6 208.2 105.8 215.6 92.0C220.6 82.4 233.8 80.8 243.4 88.5C245.8 90.4 249.9 95.7 252.3 100.2L254.1 103.6L257.4 98.7C267.6 83.3 281.9 78.4 290.7 87.2C303.0 99.6 290.4 120.6 265.6 128.8C258.8 131.1 259.0 130.9 259.0 135.2C259.0 138.9 259.2 139.7 260.5 140.1C260.9 140.3 259.0 140.4 256.2 140.5L251.1 140.5L250.8 136.9ZM250.8 121.1C249.2 100.5 237.3 86.3 225.9 91.4C216.2 95.7 219.1 108.3 231.9 116.9C236.5 120.1 248.1 125.3 250.7 125.5C250.9 125.5 251.0 123.6 250.8 121.1ZM266.5 121.5C279.5 116.4 288.2 107.3 288.2 98.8C288.3 88.3 276.2 86.7 267.8 96.1C261.0 103.7 256.6 114.2 257.3 121.0C257.7 124.7 258.4 124.8 266.5 121.5Z" fill="#1B1210"></path></g><path d="M228.8 404.0C186.4 401.3 161.9 395.0 141.4 381.5C132.0 375.3 125.8 368.5 119.2 357.2C116.0 351.6 115.9 351.5 112.6 353.7C102.9 360.2 92.9 359.4 89.0 351.8C86.4 346.8 86.4 337.3 88.9 330.2C91.6 322.3 97.0 312.2 103.2 303.6C105.5 300.4 106.5 298.6 106.5 297.5C106.5 291.1 111.3 269.8 114.8 261.0C119.5 249.0 128.4 233.4 136.8 222.6C146.5 210.2 166.0 193.9 187.0 180.8C199.5 172.9 201.7 170.6 204.4 162.4C207.1 154.6 208.8 152.2 213.1 150.0C218.8 147.2 224.2 148.0 230.4 152.8L234.1 155.6L238.9 150.9C241.6 148.3 245.3 145.4 247.1 144.3C248.9 143.3 250.8 142.0 251.3 141.5C252.0 140.7 252.8 140.5 255.2 140.5C260.2 140.5 264.2 142.7 269.4 148.4C275.0 154.5 274.6 154.4 278.8 151.5C291.8 142.8 301.4 146.1 307.0 161.2C310.3 170.1 312.3 172.3 322.2 178.3C338.3 187.8 355.5 201.0 368.7 213.9C380.7 225.6 392.8 245.4 398.5 262.5C401.6 271.6 405.5 291.0 405.5 296.9C405.5 298.7 405.9 299.4 408.7 302.6C429.5 326.5 432.2 356.6 413.5 356.6C408.8 356.6 401.6 354.1 399.3 351.6C397.5 349.6 396.4 350.5 393.3 356.2C378.8 382.6 348.5 397.4 299.0 402.2C278.0 404.3 246.6 405.1 228.8 404.0Z" fill="#FFFFFF"></path><path d="M228.8 405.5C166.4 401.6 134.2 387.5 117.5 356.6C115.5 353.0 115.8 353.0 112.6 355.2C104.3 360.8 94.3 360.8 89.7 355.3C85.2 350.0 84.2 339.3 87.4 330.2C90.1 322.3 95.5 312.2 101.7 303.6C104.0 300.4 105.0 298.6 105.0 297.5C105.0 291.1 109.8 269.8 113.3 261.0C123.0 236.2 137.0 217.4 159.8 198.9C169.7 190.8 174.2 187.6 192.2 175.8C198.7 171.6 200.7 169.1 202.8 162.8C208.0 146.9 218.8 142.4 230.4 151.3L234.1 154.1L237.9 150.3C241.2 147.0 244.7 144.3 249.6 141.3C250.8 140.6 251.0 140.1 251.0 138.2C251.0 136.0 251.0 136.0 255.0 136.0C259.0 136.0 259.0 136.0 259.0 137.4C259.0 139.2 259.3 139.6 262.4 141.0C264.5 141.9 266.3 143.5 269.6 147.1C275.2 153.1 274.6 152.9 278.9 150.0C291.8 141.3 302.6 145.2 308.2 160.6C311.6 169.8 312.6 171.1 322.2 176.8C343.0 189.1 367.7 209.3 377.7 222.1C387.8 235.2 395.6 249.2 400.0 262.5C403.1 271.6 407.0 291.0 407.0 296.9C407.0 298.7 407.4 299.4 410.2 302.6C417.1 310.5 422.3 319.5 425.6 329.1C429.8 341.1 426.9 353.3 419.1 357.0C414.0 359.4 403.1 357.3 399.3 353.1C397.8 351.4 397.2 351.8 395.0 355.7C379.8 383.5 349.2 398.8 299.0 403.7C278.0 405.8 246.6 406.6 228.8 405.5ZM287.2 397.3C341.5 393.1 369.4 381.4 386.7 355.4C391.5 348.1 392.4 346.0 393.3 340.0C394.3 332.9 395.5 331.0 398.9 331.0C401.3 331.0 402.2 332.2 401.8 335.2C401.4 338.2 402.6 345.0 403.8 346.9C406.2 350.5 414.4 351.7 417.3 348.8C423.7 342.4 416.7 320.3 404.3 307.8C400.6 304.2 400.8 304.7 399.8 295.4C398.6 284.3 395.8 272.8 391.9 262.0C386.1 246.1 370.5 222.3 359.9 213.5C353.5 208.1 324.9 187.5 315.3 181.3C307.0 175.9 304.1 172.3 300.5 163.4C295.1 149.7 286.7 148.8 279.7 161.2C277.7 164.9 276.4 166.0 274.4 166.0C271.3 166.0 269.5 163.7 269.5 159.8C269.5 157.3 268.1 155.1 263.8 151.1C257.9 145.6 253.2 145.7 247.2 151.8C244.8 154.2 244.6 154.6 243.5 159.3C242.1 165.1 240.7 167.0 237.8 167.0C235.9 167.0 234.9 166.2 233.7 164.0C233.0 162.5 225.9 156.5 223.3 155.2C217.7 152.2 213.3 155.5 210.1 165.1C207.0 174.2 205.0 176.4 190.8 186.0C172.6 198.3 157.3 210.2 149.7 218.1C128.3 240.3 114.6 269.8 112.7 297.9C112.3 303.5 111.9 304.9 110.5 305.4C109.0 306.0 103.5 313.8 100.1 320.5C89.4 341.0 91.2 355.0 103.9 350.7C109.6 348.8 110.7 346.8 110.6 339.3C110.5 333.2 111.3 331.5 114.4 331.5C116.5 331.5 117.2 332.7 118.7 339.0C121.1 349.3 127.1 359.0 136.7 368.4C156.1 387.2 179.3 394.6 229.0 398.0C238.3 398.6 275.6 398.2 287.2 397.3ZM231.5 338.2C225.8 337.8 203.9 335.0 200.8 334.2C176.9 328.1 174.2 298.3 197.3 295.0C207.9 293.5 295.7 293.1 304.2 294.5C305.9 294.8 309.1 295.2 311.4 295.5C325.7 297.3 332.4 308.3 326.6 320.2C321.5 330.4 311.5 335.2 290.8 337.5C285.9 338.0 237.8 338.6 231.5 338.2ZM261.4 331.2L265.5 330.9L265.5 318.0C265.5 298.7 266.5 300.5 256.1 300.6L247.2 300.8L247.1 315.7C247.0 327.4 247.1 330.8 247.6 331.1C248.4 331.6 255.7 331.6 261.4 331.2ZM241.0 316.0L241.0 301.0L233.1 301.0L225.2 301.0L224.8 307.8C224.6 311.6 224.5 318.2 224.5 322.6L224.5 330.4L227.1 330.6C228.6 330.7 232.3 330.9 235.4 330.9L241.0 331.0L241.0 316.0ZM286.3 330.4C286.3 330.3 286.5 323.7 286.7 315.6L287.1 301.0L279.0 301.0L271.0 301.0L271.0 310.4C271.0 315.5 271.2 322.3 271.3 325.4L271.7 331.1L278.9 330.8C282.9 330.6 286.2 330.4 286.3 330.4ZM299.8 328.9C304.8 328.1 304.5 329.0 304.8 314.7C305.2 300.3 306.0 301.8 297.1 301.2L292.5 300.8L292.5 315.5L292.5 330.1L294.6 329.8C295.8 329.6 298.1 329.2 299.8 328.9ZM219.0 315.5L219.0 301.5L212.1 301.6L205.2 301.8L204.8 314.4C204.6 321.4 204.5 327.2 204.7 327.3C204.9 327.6 215.6 329.3 217.6 329.4C219.0 329.5 219.0 329.5 219.0 315.5ZM198.9 308.4C199.0 301.3 198.8 301.1 194.0 303.5C186.3 307.4 187.7 320.7 196.1 324.9C198.2 326.0 198.2 326.0 198.6 320.4C198.7 317.3 198.9 311.9 198.9 308.4ZM316.7 321.4C321.4 316.3 321.9 308.1 317.6 305.1C316.0 303.9 311.9 302.8 311.4 303.4C311.3 303.6 311.0 308.8 310.8 314.9L310.5 326.0L312.5 324.9C313.7 324.3 315.6 322.7 316.7 321.4ZM253.5 217.0C252.3 215.8 252.2 214.6 253.3 212.1C255.4 206.9 256.0 197.3 254.7 189.2C253.7 183.6 254.0 182.5 256.3 182.5C259.3 182.5 261.0 187.1 261.4 196.3C262.0 211.1 258.1 221.6 253.5 217.0ZM201.0 211.0C198.9 208.9 200.3 206.6 205.3 204.1C214.4 199.5 221.6 191.8 222.8 185.4C223.6 181.1 228.5 181.2 228.5 185.5C228.5 191.5 222.3 200.1 212.9 206.8C205.8 211.9 202.9 212.9 201.0 211.0ZM304.2 209.1C293.6 201.6 284.0 189.8 284.0 184.1C284.0 179.6 288.1 179.6 289.5 184.1C290.9 188.9 299.4 198.2 307.3 203.5C312.2 206.8 313.1 208.0 312.0 209.9C310.7 212.2 308.4 212.0 304.2 209.1Z" fill="#1B1210" fill-rule="evenodd"></path><g class="bun-e" fill="#1B1210"><path d="M343.6 293.0C339.2 290.3 338.4 282.9 342.0 278.8C346.7 273.5 356.4 276.7 356.1 283.5C355.9 290.4 348.5 296.0 343.6 293.0ZM159.0 292.6C151.6 290.0 153.2 277.2 161.2 275.0C164.8 273.9 169.8 277.2 170.9 281.3C172.7 287.9 165.3 294.9 159.0 292.6Z"></path></g></g></svg>';
  function vStartOver() {
    var ph = 0; DB.entries.forEach(function (e) { ph += e.photos.length; }); var n = count(stampsOf(DB.entries));
    var li = [DB.entries.length && plural(DB.entries.length, "tasting") + (ph ? " and " + plural(ph, "photo") : ""), DB.syrups.length && plural(DB.syrups.length, "syrup recipe").replace("recipes", "recipes"), n && "Your " + plural(n, "stamp") + ", milestones and gold seals", "Your name, character and coffee answers", "Lesson progress and quiz scores"].filter(Boolean);
    return back("Start over", "", "#me") + '<section class="sec rowx" style="flex-direction:row">' + BUN + '<div class="say"><b>Uhh… are you sure?</b>This erases your journal from this phone.</div></section>' +
      '<section class="sec card" style="background:var(--sky)"><h2 style="font-size:calc(20px*var(--fs))">First, keep a copy</h2><p style="margin:0">' + (DB.backed ? "Your last backup was " + (DB.backed === today() ? "today" : esc(nice(DB.backed))) + ". " : "You haven’t saved a backup yet. ") + 'You can import it later if you change your mind.</p><button class="btn d" data-act="export" style="align-self:flex-start">Save a backup file</button></section>' +
      '<section class="sec card"><h2 style="font-size:calc(20px*var(--fs))">What gets erased</h2><ul class="plain">' + li.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ul></section><label class="ck"><input type="checkbox" id="so-ok">I understand this can’t be undone without a backup.</label><button type="button" class="btn block red" id="so-go" data-act="erase" disabled>Erase everything</button><p style="text-align:center"><a class="link" href="#me" style="display:inline-flex;align-items:center;min-height:44px;font-size:calc(15px*var(--fs))">Keep my journal</a></p>';
  }
  function eraseAll() {
    try { Object.keys(localStorage).forEach(function (k) { if (/^(brewscool|brewschool):/.test(k) && k !== "brewscool:theme" && k !== "brewscool:text") localStorage.removeItem(k); }); Object.keys(sessionStorage).forEach(function (k) { if (/^brews/.test(k) && k !== "brewscool:inapp") sessionStorage.removeItem(k); }); } catch (e) {}
    var done = function () { location.replace(location.pathname); };
    BC.photos.keys().then(function (ks) { return BC.photos.del(ks || []); }).then(done, done);
  }

  /* one-tap import link: #import=<deflate-raw, base64url JSON>. The fragment never leaves the phone. */
  function mergeBackup(o) {
    var have = {}, n = 0, upd = 0; DB.entries.forEach(function (x) { have[x.id] = x; });
    (o.entries || []).map(normalize).filter(Boolean).forEach(function (x) {
      var h = have[x.id]; if (!h) { DB.entries.push(x); have[x.id] = x; n++; return; }
      var ch = false; if (!(h.photos || []).length && (x.photos || []).length) { h.photos = x.photos; if (x.pv) h.pv = x.pv; ch = true; }
      ["recipe", "score"].forEach(function (k) { if (!has(h[k]) && has(x[k])) { h[k] = x[k]; ch = true; } });
      if (!h.serve && x.serve) { h.serve = x.serve; ch = true; }
      if (!h.place.name && x.place.name && h.setting === x.setting) { h.place = x.place; ch = true; }
      if (ch) upd++;
    });
    if (Array.isArray(o.syrups)) o.syrups.forEach(function (s) { if (!DB.syrups.some(function (y) { return y.id && y.id === s.id; })) DB.syrups.push(s); });
    if (o.photos) Object.keys(o.photos).forEach(function (id) { BC.photos.put(id, o.photos[id]).catch(function () {}); });
    if (o.me && typeof o.me === "object" && !(DB.me && (DB.me.av || DB.me.taste))) DB.me = o.me;
    if (Array.isArray(o.vols) && o.vols.length > (DB.vols || []).length) DB.vols = o.vols;
    if (o.finished) Object.keys(o.finished).forEach(function (k) { DB.finished[k] = o.finished[k]; }); fixKeys(); if (o.appset) DB.appset = 1; if (Array.isArray(o.want)) { var ow = wants().map(function (g) { return g[0]; }).reverse(); setWants(ow.concat(o.want.filter(function (x) { return typeof x === "string" && ow.indexOf(x) < 0; }))); } if (Array.isArray(o.notcafe)) o.notcafe.forEach(notCafe); if (Array.isArray(o.notsame)) DB.notsame = (DB.notsame || []).concat(o.notsame.filter(function (x) { return (DB.notsame || []).indexOf(x) < 0; }));
    save();
    return n ? "Imported " + n + " tasting" + (n === 1 ? "" : "s") + "!" : upd ? "Added missing details to " + upd + " tasting" + (upd === 1 ? "" : "s") + "." : "";
  }
  function hashImport() {
    var m = location.hash.match(/^#import=([A-Za-z0-9_-]+)/); if (!m) return Promise.resolve(false);
    history.replaceState(null, "", location.pathname + location.search + "#journal");
    try {
      var b = m[1].replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
      var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      var ds = new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw")));
      return ds.text().then(function (t) { toast(mergeBackup(JSON.parse(t)) || "Those tastings are already here."); return true; })
        .catch(function () { toast("That import link didn’t work."); return true; });
    } catch (e) { toast("That import link didn’t work."); return Promise.resolve(true); }
  }
  /* ---------- router ---------- */
  var FRAME_TABS = { learn: "home", find: "match", news: "news" };
  var frame = null;
  function showFrame(tab, card) {
    var goal = card || FRAME_TABS[tab];
    var w = $("#learnwrap");
    if (!frame) { frame = document.createElement("iframe"); frame.title = "Learn"; frame.src = "learn/index.html?app=1&v=128#" + goal; w.appendChild(frame); }
    else { try { frame.contentWindow.postMessage(card ? { bcCard: card } : { bcTab: goal }, location.origin); } catch (e) {} }
    w.hidden = false;
  }
  function route() {
    var h = (location.hash || "#journal").slice(1).split("/"), v = h[0] || "journal", view = $("#view");
    closeSheet();
    if (!DB.me && v !== "character" && v !== "taste" && v !== "backup") { v = "character"; history.replaceState(null, "", "#character"); }
    document.body.classList.toggle("ob", (v === "character" || v === "taste" || v === "backup") && !DB.me);
    if (FRAME_TABS[v]) { HERE = location.hash; showFrame(v, h[1] ? (v === "news" ? "news/" + h[1] : h[1] + (h[2] ? "/" + h[2] : "") + (h[3] ? "/" + h[3] : "")) : ""); view.innerHTML = ""; nav(v); return; }
    $("#learnwrap").hidden = true; if (document.body.classList.contains("framepop")) { document.body.classList.remove("framepop"); try { frame.contentWindow.postMessage({ bcClose: 1 }, location.origin); } catch (e) {} }
    if (v !== "log") dropDraft(); if (v !== "log" && F && !F.id && askTea() && !F.drink && !F.coffee.name && !F.method && !F.tea.name) F.kind = ""; if (v === "log") { var dr = !F && !PREFILL && getDraft(); if (dr && (dr.f.id || null) === (h[1] || null)) { F = fill(dr.f); QUICK = dr.q; } if (!F || (h[1] || null) !== (F.id || null)) { var ex = h[1] && DB.entries.filter(function (x) { return x.id === h[1]; })[0]; F = ex ? fill(JSON.parse(JSON.stringify(ex))) : blank(); BALL = false; if (ex && atHome(ex)) F.bagk = coffeeKey(ex.coffee); if (ex) QUICK = !(ex.coffee.origin || ex.coffee.process || ex.coffee.roast || has(ex.recipe) || has(ex.score)); else { QUICK = quickPref(); if (PREFILL) { PREFILL(F); PREFILL = null; if (!F.kind) F.kind = BC.isTea(F) ? "tea" : "coffee"; } else if (!askTea()) { try { F.kind = localStorage.getItem("brewscool:kind") || "coffee"; } catch (x) { F.kind = "coffee"; } } } } view.innerHTML = vLog(); nav("log"); }
    else if (v === "passport") { view.innerHTML = vPassport(); nav("journal"); }
    else if (v === "me") { W = null; view.innerHTML = vMe(); nav("journal"); }
    else if (v === "tasting") { var bl = h[1] && F ? "#log" + (F.id ? "/" + F.id : "") : ""; view.innerHTML = back("How to taste coffee", "There are no wrong answers", bl || "#learn") + BC.taste.html(LOGO(), bl); nav("learn"); }
    else if (v === "siopao") { view.innerHTML = vSiopao(); nav("journal"); }
    else if (v === "badges") { view.innerHTML = vBadges(); nav("journal"); }
    else if (v === "getapp") { view.innerHTML = vGetApp(h[1] === "home"); nav("journal"); }
    else if (v === "about") { view.innerHTML = vAbout(); nav("journal"); }
    else if (v === "backup") { view.innerHTML = vBackup(); nav("journal"); }
    else if (v === "favorites") { view.innerHTML = vFavs(); nav("journal"); }
    else if (v === "loved") { view.innerHTML = vLoved(h[1]); nav("journal"); }
    else if (v === "character" || v === "taste") { if (!W) work(!DB.me); view.innerHTML = v === "taste" ? vTaste() : vCharacter(); nav("journal"); }
    else if (v === "month") { view.innerHTML = vMonth(); nav("journal"); }
    else if (v === "places" || v === "bags" || v === "drinks") { if (!LM) LM = mkey(new Date()); view.innerHTML = v === "places" ? vPlaces() : v === "bags" ? vBags() : vDrinks(); nav("journal"); }
    else if (v === "picks") { view.innerHTML = vPicks(); nav("journal"); }
    else if (v === "syrups") { view.innerHTML = vSyrups(); nav("journal"); }
    else if (v === "syrup") { if (!SF || (h[1] || "") !== (SF.id || "")) { var sx = DB.syrups.filter(function (x) { return x.id === h[1]; })[0]; SF = sx ? { id: sx.id, name: sx.name, desc: sx.desc, ingredients: (sx.ingredients || []).map(ingLine).join("\n"), steps: (sx.steps || []).join("\n"), yield: sx.yield, shelfLife: sx.shelfLife, notes: sx.notes } : {}; } view.innerHTML = vSyrupForm(); nav("journal"); }
    else if (v === "text") { view.innerHTML = vText(); nav("journal"); }
    else if (v === "colors") { view.innerHTML = vColors(); nav("journal"); }
    else if (v === "startover") { view.innerHTML = vStartOver(); nav("journal"); }
    else if (v === "share" && SH && shareData()) { view.innerHTML = vShare(); nav("journal"); paintShare(); }
    else if (v === "all") { view.innerHTML = vAll(); nav("journal"); }
    else if (v === "search") { frameReady(); view.innerHTML = vSearch(); nav("journal"); if (!FQ) $("#fq").focus({ preventScroll: true }); }
    else { view.innerHTML = vHome(); nav("journal"); }
    if (LQ[v] !== undefined) listNow(v);
    BC.photos.fill(view);
    window.scrollTo(0, 0);
    if (location.hash !== HERE || !HERE) arrive(view);
    HERE = location.hash;
  }
  var HERE = "", ARR = 0;
  function arrive(v) { clearTimeout(ARR); v.classList.remove("enter"); void v.offsetWidth; v.classList.add("enter"); ARR = setTimeout(function () { v.classList.remove("enter"); }, $("#intro") ? 6500 : 3200); if (/^#tasting/.test(location.hash)) guide(v); }
  /* How to taste: each part plays the first time you scroll to it */
  var GIO = null;
  function guide(v) {
    if (GIO) GIO.disconnect(); if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    GIO = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.replace("rv", "rvd"); GIO.unobserve(x.target); } }); }, { threshold: .12 });
    [".fw-st li", ".fw-c", ".fw-g button"].forEach(function (q) { v.querySelectorAll(q).forEach(function (x, i) { x.style.setProperty("--i", i); }); });
    v.querySelectorAll(".fw-st li,.fw-c,#fw-cat,.fw,.fw-g").forEach(function (x) { x.classList.add("rv"); GIO.observe(x); });
  }
  document.addEventListener("pointerup", function (e) { if (e.target.closest && e.target.closest("#view button,#view a,#view input,#view select,#view label")) $("#view").classList.remove("enter"); }, true);
  var PREFILL = null;
  function quickPref() { try { return localStorage.getItem("brewscool:quick") !== "0"; } catch (e) { return true; } }
  function logWith(fn) { F = null; PREFILL = fn; go("#log"); }
  BC.redraw = function () { if (!overlay() && !/^#log/.test(location.hash)) again(); };
  function again() { var y = scrollY; closeSheet(); route(); scrollTo(0, y); }
  /* pop-ups add a history step, so the phone's Back button closes them instead of leaving the page */
  function overlay() { return $("#sheet") || $("#cel") || $(".bigph") || $(".phed"); }
  function mark() { if (!(history.state && history.state.ov)) history.pushState({ ov: 1 }, ""); }
  function unmark() { if (history.state && history.state.ov) history.back(); }
  window.addEventListener("popstate", function () { var o = $(".phed") || $(".bigph") || $("#cel") || $("#tour") || $("#sheet"); if (o) { if (o.id === "tour") { document.body.classList.remove("touring", "t-here"); TS = -1; DB.tour = 1; save(); } o.remove(); if ($("#sheet")) mark(); } });
  function go(to) { if (history.state && history.state.ov) { if (location.hash === to) { history.replaceState(null, ""); route(); } else location.replace(to); return; }
    goTo(to); }
  function goTo(to) { if (location.hash === to) route(); else location.hash = to; }
  /* starting from Home, searches begin empty again */
  addEventListener("hashchange", function () { if (!location.hash || location.hash === "#journal") { FQ = ""; FALLOF = {}; LQ = { all: "", places: "", drinks: "" }; } });
  function nav(cur) { document.querySelectorAll(".nav [data-tab]").forEach(function (b) { b.setAttribute("aria-current", String(b.dataset.tab === cur)); }); }

  /* ---------- sheet, toast, celebration ---------- */
  function openSheet(html) { closeSheet(); var s = document.createElement("div"); s.className = "sheet"; s.id = "sheet"; s.innerHTML = '<div class="box" role="dialog" aria-modal="true">' + html + "</div>"; s.addEventListener("click", function (e) { if (e.target === s) { closeSheet(); unmark(); } }); document.body.appendChild(s); BC.sio.aim(); mark(); BC.photos.fill(s); var f = s.querySelector(".box"); f.tabIndex = -1; f.focus({ preventScroll: true }); f.scrollTop = 0; }
  function closeSheet() { var s = $("#sheet"); if (s) s.remove(); }
  function toast(t) { var o = document.createElement("div"); o.className = "toast"; o.setAttribute("role", "status"); o.textContent = t; document.body.appendChild(o); setTimeout(function () { o.remove(); }, 2600); }
  function showScene(kind, d, acts) {
    var c = document.createElement("div"); c.id = "cel"; c.className = "scene"; c.setAttribute("role", "dialog"); c.setAttribute("aria-label", "Reward");
    c.innerHTML = BC.scene(kind, d).replace("@@", '<div class="acts">' + acts + "</div>");
    /* tap anywhere to jump to the end */
    c.addEventListener("click", function (e) { if (e.target.closest("button")) return; c.getAnimations && c.getAnimations({ subtree: true }).forEach(function (a) { try { a.finish(); } catch (x) {} }); });
    document.body.appendChild(c); mark(); var f = c.querySelector("[data-act=cel-done]") || c.querySelector("button"); if (f) f.focus({ preventScroll: true });
  }
  /* only the biggest reward plays: golden passport, then a finished page, then a milestone, then new stamps */
  function reward(before, after, fresh) {
    var a = count(before), b = count(after), go = '<button class="btn y" data-act="cel-pass">See my passport</button>', shb = function (v, x) { return '<button class="btn" data-act="share" data-v="' + v + '" data-x="' + esc(x) + '">' + SHI + "Share</button>"; }, two = function (v, x) { return '<div class="two">' + shb(v, x) + go + "</div>"; }, done = '<button class="btn" data-act="cel-done">Back to journal</button>';
    if (b >= TOTAL && a < TOTAL) { DB.vols = DB.vols || []; DB.goldAt = today(); save(); return showScene("gold", { name: esc(DB.me && DB.me.name || "A true coffee lover"), total: TOTAL, logo: LOGO().replace("<svg ", '<svg width="92" height="92" ') }, '<button class="btn y" data-act="cert">Share my certificate</button><button class="btn" data-act="new-vol">Start passport no. ' + (DB.vols.length + 2) + '</button><button class="link" data-act="cel-done" style="color:var(--card);min-height:44px">Not now</button>'); }
    var pg = PAGES.filter(function (p) { return pageDone(after, p[0]) && !pageDone(before, p[0]); })[0];
    if (pg) return showScene("page", { title: pg[1], items: catalog(pg[0]), text: { methods: "You tried every brew method", drinks: "You tried every drink", origins: "You tasted every origin", processes: "You tasted every process" }[pg[0]] + " and earned a gold seal." }, two("page", pg[0]) + done);
    var ms = BC.MILESTONES.filter(function (m) { return b >= m.n && a < m.n; }).pop();
    if (ms) { var nx = BC.MILESTONES.filter(function (m) { return m.n > ms.n; })[0]; return showScene("milestone", { m: ms, av: DB.me && DB.me.av, next: "Next stop: " + (nx ? nx.n + " stamps." : "all " + TOTAL + ".") }, two("mile", ms.n) + done); }
    if (!fresh.length) return celebrate([]);
    var slots = fresh.slice(0, 5).map(function (f, i) { return { name: f[1], icon: f[2], got: true, fresh: true, n: i }; }), had = [], not = [];
    PAGES.forEach(function (p) { catalog(p[0]).forEach(function (x) { var isF = fresh.some(function (f) { return f[0] === p[0] && f[1] === x[0]; }); if (isF) return; (after[p[0]][x[0]] ? had : not).push({ name: x[0], icon: x[1], got: !!after[p[0]][x[0]] }); }); });
    showScene("stamps", { fresh: fresh.length, slots: had.slice(-5).concat(slots, not).slice(0, 10) }, two("stamps", fresh.map(function (f) { return f[0] + ":" + f[1]; }).join("|")) + done);
  }
  function certificate() {
    var c = document.createElement("canvas"), g = c.getContext("2d"), nm = DB.me && DB.me.name || "A true coffee lover", when = parse(DB.goldAt || (DB.vols && DB.vols.length ? DB.vols[DB.vols.length - 1].date : today()));
    c.width = 1200; c.height = 900; g.fillStyle = "#F2C75F"; g.fillRect(0, 0, 1200, 900); g.fillStyle = "#FFFBF4"; g.strokeStyle = "#2A1E1A"; g.lineWidth = 6; g.fillRect(50, 50, 1100, 800); g.strokeRect(50, 50, 1100, 800); g.setLineDash([14, 12]); g.lineWidth = 3; g.strokeRect(76, 76, 1048, 748);
    g.fillStyle = "#2A1E1A"; g.textAlign = "center"; var F1 = "'Bricolage Grotesque',sans-serif", F2 = "'Instrument Sans',sans-serif";
    g.font = "800 64px " + F1; g.fillText("Golden coffee passport", 600, 380); g.font = "500 34px " + F2; g.fillText("This certifies that", 600, 460); g.font = "800 84px " + F1; g.fillText(nm, 600, 560, 980); g.font = "500 34px " + F2; g.fillText("collected all " + TOTAL + " coffee stamps", 600, 630); g.fillText(MONTHS[when.getMonth()] + " " + when.getDate() + ", " + when.getFullYear(), 600, 690); g.font = "700 28px " + F2; g.fillText("Brew’s Cool · Taste it. Log it. Collect it.", 600, 775);
    var im = new Image(); im.onload = function () { g.drawImage(im, 505, 110, 190, 190); c.toBlob(function (b) {
      var f = new File([b], "golden-coffee-passport.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: "My golden coffee passport" }).catch(function () {});
      else { var u = URL.createObjectURL(b), l = document.createElement("a"); l.href = u; l.download = f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); toast("Certificate saved"); }
    }, "image/png"); };
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(BC.solid(LOGO()).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="190" height="190" '));
  }
  function celebrate(newOnes) {
    var c = document.createElement("div"); c.id = "cel"; c.setAttribute("role", "dialog"); c.setAttribute("aria-label", "Drink logged");
    var col = ["#F2C75F","#F07A5F","#FFFBF4","#CDE7F7","#8FD3A8"], sp = "";
    for (var k = 0; k < 16; k++) { var a = k / 16 * Math.PI * 2, r = 110 + Math.random() * 60; sp += '<i class="sp" style="--dx:' + Math.round(Math.cos(a) * r) + "px;--dy:" + Math.round(Math.sin(a) * r) + "px;background:" + col[k % 5] + (k % 3 ? "" : ";border-radius:50%") + '"></i>'; }
    c.innerHTML = '<div class="lg">' + sp + LOGO() + '</div><div class="fd"><h1>Drink logged!</h1><p style="margin:6px 0 0;color:#E9DFD3">' + (newOnes.length ? newOnes.length + " new stamp" + (newOnes.length === 1 ? "" : "s") + " in your passport" : "Saved to your journal") + "</p></div>" +
      (newOnes.length ? '<div class="new fd">' + newOnes.slice(0, 4).map(function (s, i) { return stampBtn(s[0], s[1], s[2], today(), i); }).join("") + "</div>" : "") +
      '<div class="fd" style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px"><button class="btn y block" data-act="cel-pass">See my passport</button><button class="btn block" style="background:none;color:#FFFBF4;border-color:#FFFBF4" data-act="cel-done">Back to journal</button></div>';
    document.body.appendChild(c); mark(); c.querySelector("[data-act=cel-done]").focus();
  }

  /* ---------- events ---------- */
  function setPath(o, p, v) { var k = p.split("."); if (k.length === 2) o[k[0]][k[1]] = v; else o[k[0]] = v; }
  function refreshGain() { var g = $("#gain"); if (!g || !F) return; var b = stampsOf(DB.entries.filter(function (x) { return x.id !== F.id; })), a = stampsOf(DB.entries.filter(function (x) { return x.id !== F.id; }).concat([F])), n = count(a) - count(b); g.hidden = n <= 0; g.innerHTML = "Saving this earns <b>" + n + " new stamp" + (n === 1 ? "" : "s") + "</b> for your passport."; }
  document.addEventListener("input", function (e) { var sk = e.target.dataset && e.target.dataset.s; if (sk && SF) { SF[sk] = e.target.value; return; } var wk = e.target.dataset && e.target.dataset.w; if (wk && W) { if (wk === "name") { W.name = e.target.value; if (MK && MK.w === W && $("#avp")) { W.av.nm = W.name.trim(); if (W.av.cl === "barista") { $("#avp").innerHTML = BC.avatar(W.av, 140, "Your character so far"); $("#mkfr").innerHTML = BC.avatar(W.av, 84); } } } else W.fav[wk.slice(4)] = e.target.value; return; } var f = e.target.dataset && e.target.dataset.f; if (e.target.id === "f-me" && F) { var mo = e.target.value === "@other", was = otherM(F); F.mo = mo; if (mo !== was || !mo) F.method = mo ? "" : e.target.value; if (mo !== was) { reLog(); var mi = $(mo ? "#f-mo" : "#f-me"); if (mi) mi.focus({ preventScroll: true }); } refreshGain(); return; } if (f && F) { setPath(F, f, e.target.value); if (f === "drink") document.querySelectorAll('[data-k="drink"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === F.drink)); }); refreshGain(); } });
  document.addEventListener("change", function (e) {
    if (e.target.id === "so-ok") { $("#so-go").disabled = !e.target.checked; return; }
    if ((e.target.id === "f-ph" || e.target.id === "f-cam") && e.target.files.length) {
      if ($("#sheet")) { closeSheet(); unmark(); }
      var fs = [].slice.call(e.target.files, 0, 2 - F.photos.length), D = F, extra = e.target.files.length > fs.length;
      fs.reduce(function (p, f) { return p.then(function () { return BC.photos.shrink(f); }).then(function (u) { var id = uid(); return BC.photos.put(id, u).then(function () { D.photos.push(id); }); }); }, Promise.resolve())
        .then(function () { return fs.length === 1; }, function () { toast("That photo couldn’t be added. Try a different one."); }).then(function (one) { if (F === D && /^#log/.test(location.hash)) { reLog(); if (one) editPhoto(D, D.photos[D.photos.length - 1], reLog); } if (extra) toast("You can add 2 photos per drink"); });
      return;
    }
    if (e.target.id === "f-imp" && e.target.files[0]) {
      var rd = new FileReader(); rd.onload = function () { var had = !!DB.me; try { toast(mergeBackup(JSON.parse(rd.result)) || "Nothing new in that file."); if (DB.me && !had) { W = null; DB.remindN = DB.entries.length; save(); go("#journal"); } else route(); } catch (err) { toast("That file isn’t a Brew’s Cool backup."); } }; rd.readAsText(e.target.files[0]);
    }
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act],[data-tab]"); if (!b) return;
    if (b.dataset.tab) { e.preventDefault(); var t = b.dataset.tab; if (t === "log") { F = null; go("#log"); } else go("#" + t); return; }
    var a = b.dataset.act;
    if (a === "go") go(b.dataset.to);
    else if (a === "find-try") { FQ = b.dataset.v; $("#fq").value = FQ; document.querySelector(".fhead .fx").hidden = false; paintFind(); }
    else if (a === "find-all") { FALLOF[b.dataset.v] = 1; paintFind(); }
    else if (a === "find-place") { LQ.places = b.dataset.v; go("#places"); }
    else if (a === "sug" && b.dataset.ck) { var ck = b.dataset.ck; sugHide(); useCoffee(F, sorted().filter(function (x) { return x.coffee.name && coffeeKey(x.coffee) === ck; })); reLog(); }
    else if (a === "sug") { var pn = b.dataset.for === "f-pn", bi = $("#" + b.dataset.for); bi.value = b.dataset.v; bi.dispatchEvent(new Event("input", { bubbles: true })); if (pn && b.dataset.l) { F.place.location = b.dataset.l; $("#f-pl").value = b.dataset.l; } sugHide(); }
    else if (a === "fw" || a === "fw-n" || a === "fw-c") { BC.taste.tap(a, b.dataset.v); if (a === "fw") { var fg = $(".fw-g"); if (fg) { fg.querySelectorAll("button").forEach(function (x, i) { x.style.setProperty("--i", i); }); fg.classList.add("rvd"); } } }
    else if (a === "fw-log") logWith(function () { QUICK = false; });
    else if (a === "app-hide") { DB.appHide = 1; save(); again(); toast("Okay! It’s always in Meet the maker"); }
    else if (a === "set") { if (b.dataset.k === "setting" && F.setting !== b.dataset.v) { if (F.bagk && !F.id) F.coffee = blank().coffee; F.bagk = ""; delete F.bag; F.cf = false; BALL = false; } F[b.dataset.k] = b.dataset.v; if (b.dataset.k === "drink") { var i = $("#f-dr"); if (i) i.value = ""; } var y = scrollY; $("#view").innerHTML = vLog(); BC.photos.fill($("#view")); scrollTo(0, y); }
    else if (a === "rate") { var n = +b.dataset.v; F.rating = F.rating === n ? n - .5 : F.rating === n - .5 ? 0 : n; b.parentNode.innerHTML = rateBtns(F.rating); var rb = $('[data-act=rate][data-v="' + n + '"]'); if (rb) { rb.classList.add("pop"); rb.focus({ preventScroll: true }); } if (F.rating) F.feel = BC.sio.on() ? BC.sio.picks(F.rating)[0] : F.feel; else F.feel = ""; FALL = false; feelNow(true); }
    else if (a === "feel") { F.feel = b.dataset.v; feelNow(true); }
    else if (a === "feel-all") { FALL = !FALL; feelNow(); }
    else if (a === "sio-on") { DB.sio = DB.sio === false; save(); again(); }
    else if (a === "kind") { var kv = b.dataset.v; if (F.kind !== kv) { F.kind = kv; F.drink = ""; F.method = ""; F.mo = false; F.flavors = []; F.score = {}; if (kv === "tea") { F.coffee = blank().coffee; F.bagk = ""; } } try { localStorage.setItem("brewscool:kind", kv || "coffee"); } catch (x) {} reLog(); }
    else if (a === "mode") { QUICK = b.dataset.v === "1"; if (!F.id) try { localStorage.setItem("brewscool:quick", QUICK ? "1" : "0"); } catch (x) {} var my = scrollY; $("#view").innerHTML = vLog(); BC.photos.fill($("#view")); scrollTo(0, b.classList.contains("btn") ? Math.max(0, my - 200) : my); if (b.classList.contains("btn")) { var fc = $("#rcp"); if (fc) fc.scrollIntoView({ block: "start" }); } }
    else if (a === "serve") { F.serve = F.serve === b.dataset.v ? "" : b.dataset.v; document.querySelectorAll("[data-act=serve]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.v === F.serve)); }); }
    else if (a === "score") { var sk = b.dataset.k, sv = +b.dataset.v; F.score[sk] = F.score[sk] === sv ? 0 : sv; document.querySelectorAll('[data-act=score][data-k="' + sk + '"]').forEach(function (x) { x.setAttribute("aria-pressed", String(F.score[sk] >= +x.dataset.v)); }); }
    else if (a === "try-log") { var tr = weekTry().t; logWith(function (f) { var k = tr[1], v = tr[2]; if (k === "m") f.method = v; else if (k === "d") f.drink = v; else if (v === "cafe") f.setting = "cafe"; else if (k !== "x") { QUICK = false; f.coffee[k === "p" ? "process" : k === "o" ? "origin" : "roast"] = v; } }); }
    else if (a === "try-next") { var wk = iso(weekStart(new Date())); DB.tryShift = { w: wk, n: (DB.tryShift && DB.tryShift.w === wk ? DB.tryShift.n : 0) + 1 }; save(); again(); }
    else if (a === "pick-log") { var pk = picks()[+b.dataset.i].b; logWith(function (f) { QUICK = false; f.cn = true; f.coffee.name = pk[0]; f.coffee.roaster = pk[1]; f.coffee.roast = BC.ROASTS[Math.min(5, Math.max(1, Math.round(pk[2]))) - 1]; if (BC.PROCESSES.indexOf(pk[3]) >= 0) f.coffee.process = pk[3]; var o = BC.ORIGINS.filter(function (x) { return pk[4] === x || pk[4].indexOf(x + " (") === 0 && pk[4].indexOf(",") < 0; })[0]; if (o) f.coffee.origin = o; }); }
    else if (a === "bag-log" || a === "bag-again") { var be = DB.entries.filter(function (x) { return x.id === b.dataset.id; })[0]; logWith(function (f) { f.setting = be.setting; if (be.setting !== "home") f.place = { name: be.place.name, location: be.place.location }; var L = DB.entries.filter(function (x) { return x.coffee.name && coffeeKey(x.coffee) === coffeeKey(be.coffee); }); useCoffee(f, [be].concat(L), a === "bag-log" ? +be.bag || 1 : 0); }); }
    else if (a === "bag-pick") { var kp = b.dataset.k, was = b.getAttribute("aria-pressed") === "true", gp = bagChoices(F).filter(function (x) { return x.k === kp; })[0]; if (was || !gp) { F.coffee = blank().coffee; F.bagk = ""; delete F.bag; F.cf = F.cd = F.cn = false; } else useCoffee(F, gp.L, gp.n); reLog(); var bf = [].filter.call(document.querySelectorAll(".bagc"), function (x) { return x.dataset.k === kp; })[0]; if (bf) bf.focus({ preventScroll: true }); }
    else if (a === "bag-new") { var nw = !F.cn; F.coffee = blank().coffee; F.bagk = ""; delete F.bag; F.cf = F.cd = false; F.cn = nw; reLog(); if (nw) $("#f-cn").focus({ preventScroll: true }); }
    else if (a === "bag-all") { BALL = true; reLog(); }
    else if (a === "bag-det") { F.cd = true; reLog(); var co = $("#f-co"); if (co) co.focus({ preventScroll: true }); }
    else if (a === "bag-last") { F.cf = !F.cf; paintNote(); var bl = $("[data-act=bag-last]"); if (bl) bl.focus({ preventScroll: true }); }
    else if (a === "cq-yes") { toCafe(b.dataset.v); again(); scrollTo(0, 0); }
    else if (a === "cq-no") { notCafe(b.dataset.v); save(); again(); toast("Okay, it stays in Somewhere else"); }
    else if (a === "cq-ok") { CQ = null; again(); }
    else if (a === "cq-undo") { DB.entries.forEach(function (x) { if (CQ.ids.indexOf(x.id) >= 0) x.setting = "other"; }); CQ = null; save(); again(); toast("Undone. It’s back in Somewhere else"); }
    else if (a === "pl-yes") { F.setting = "cafe"; reLog(); }
    else if (a === "pl-no") { notCafe(F.place.name); save(); var ph = $("#plhelp"); if (ph) ph.innerHTML = placeHelp(F); }
    else if (a === "maps") keepDraft();
    else if (a === "unwant") { unwant(b.dataset.v); again(); toast("Removed. You can add it again in Learn"); }
    else if (a === "fold") openFold(b.dataset.v);
    else if (a === "ht") { HT = +b.dataset.v; again(); }
    else if (a === "hcard") { openSheet('<div class="ehead"><h2 style="margin:0;font-size:calc(24px*var(--fh))">This week’s try</h2><button type="button" class="wx" data-act="close" aria-label="Close">✕</button></div><div class="foldin">' + pairCards(1).a.replace('<span class="tag">This week’s try</span>', "") + "</div>"); $("#sheet").classList.add("foldsh"); }
    else if (a === "want-add") wantSheet("");
    else if (a === "want-own") wantOwn($("#w-q").value.replace(/\s+/g, " ").trim());
    else if (a === "want-back") wantSheet($("#w-dr").value.trim());
    else if (a === "want-spot") { $("#w-pn").value = b.dataset.v; if (b.dataset.l) $("#w-pl").value = b.dataset.l; $("#w-ps").innerHTML = ""; }
    else if (a === "want-pick" || a === "want-save") {
      var wv = b.dataset.v; if (a === "want-save") { var wc = ["#w-dr", "#w-pn", "#w-pl"].map(function (x) { return $(x).value.replace(/\s+/g, " ").trim(); }); if (!wc[0]) { toast("Type the drink’s name first"); $("#w-dr").focus(); return; } wv = ("own:" + wc.join("\n")).replace(/\n+$/, ""); }
      var wt = addWant(wv); again(); unmark(); toast(wt);
    }
    else if (a === "want-log") { var wn = b.dataset.v, wg = !/^own:/.test(wn) && BC.GUIDE.filter(function (g) { return g[0] === wn; })[0], ck = b.classList.contains("wck");
      if (ck) b.classList.add("on");
      if (wg) { setTimeout(function () { logWith(function (f) { f.wantid = wn; var n = wg[2].replace(/^Caffè /, "").replace(/ \(.*\)$/, "").replace(/^./, function (c) { return c.toUpperCase(); }); if (wg[1] === "tea-brewing") { f.kind = "tea"; f.drink = BC.teaOf({ kind: "tea", drink: wg[2] }) || n; } else { f.kind = "coffee"; f.drink = BC.DRINKS.filter(function (d) { return plain(d) === plain(n) || plain(d) === plain(wg[2]); })[0] || n; } }); }, 260); return; }
      var wo = ownWant(wn); logWith(function (f) { f.drink = wo[2]; f.wantid = wn; if (wo[5] || wo[6]) { f.setting = "cafe"; f.place.name = wo[5]; f.place.location = wo[6]; } }); }
    else if (a === "want-all") { WALL = !WALL; again(); }
    else if (a === "mg-tog") { if (MG.on[b.dataset.k]) delete MG.on[b.dataset.k]; else MG.on[b.dataset.k] = 1; again(); }
    else if (a === "mg-keep") { MG.keep = b.dataset.k; again(); }
    else if (a === "mg-yes") { mergeNow(); route(); }
    else if (a === "mg-no") { var ks = MG.id.split("¦"); DB.notsame = DB.notsame || []; ks.forEach(function (x, i) { ks.slice(i + 1).forEach(function (y) { DB.notsame.push(pairKey(x, y)); }); }); MG = null; save(); again(); toast("Okay, I’ll keep them apart"); }
    else if (a === "mg-all") { MG = { all: 1, on: {} }; UNDO = null; route(); }
    else if (a === "mg-close") { MG = null; again(); }
    else if (a === "mg-ok") { UNDO = null; again(); }
    else if (a === "mg-undo") { DB.entries.forEach(function (x) { var o = UNDO.old[x.id]; if (o) { x.coffee.name = o[0]; x.coffee.roaster = o[1]; } }); DB.finished = UNDO.fin; UNDO = null; save(); again(); toast("Undone. They’re separate again"); }
    else if (a === "bag-fin") { if (DB.finished[b.dataset.k]) delete DB.finished[b.dataset.k]; else DB.finished[b.dataset.k] = today(); save(); again(); toast(DB.finished[b.dataset.k] ? "Moved to Finished" : "Back to Still brewing"); }
    else if (a === "month") { LM = mkey(new Date()); LD = null; go("#month"); }
    else if (a === "list") { LM = b.dataset.v; LF = { places: "month", bags: "month", drinks: "all" }; go(b.dataset.to); }
    else if (a === "mstep") { shiftMonth(+b.dataset.v); again(); }
    else if (a === "mday") { LD = b.dataset.v; again(); }
    else if (a === "day-log") { var dv = b.dataset.v; logWith(function (f) { f.date = dv; }); }
    else if (a === "lfilter") { LF[b.dataset.l] = b.dataset.v; again(); }
    else if (a === "ph-add") {
      if (F.photos.length >= 2) toast("You can add 2 photos per drink");
      else if (!matchMedia("(pointer:coarse)").matches) $("#f-ph").click();
      else openSheet('<div class="ehead"><h2 style="margin:0;font-size:calc(24px*var(--fh))">Add a photo</h2><button type="button" class="wx" data-act="close" aria-label="Close">✕</button></div><div class="phq"><button type="button" class="phqb" data-act="ph-cam">' + CAM + '<span><b>Take a photo</b><small>Open the camera</small></span></button><button type="button" class="phqb" data-act="ph-lib">' + PICS + "<span><b>Choose from my photos</b><small>" + (F.photos.length ? "Pick 1 more" : "Pick 1 or 2") + "</small></span></button></div>");
    }
    /* keep the unfinished log in case the phone closes the app while its camera is open */
    else if (a === "ph-cam") { keepDraft(); $("#f-cam").click(); }
    else if (a === "ph-lib") { keepDraft(); $("#f-ph").click(); }
    else if (a === "syr-pick") openSheet(vSyrPick()), $("#sheet .box").classList.add("pinkbox");
    else if (a === "syr-tog" || a === "syr-off" || a === "syr-add") {
      var L1 = syrList(F.recipe.syrup), nm1 = a === "syr-add" ? $("#sy-name").value.replace(/\s*\+\s*/g, " and ").trim() : b.dataset.v, i1 = L1.indexOf(nm1); if (!nm1) return;
      if (i1 >= 0) { if (a !== "syr-add") L1.splice(i1, 1); } else L1.push(nm1); F.recipe.syrup = L1.join(" + "); reLog();
      if (a !== "syr-off") { openSheet(vSyrPick()); $("#sheet .box").classList.add("pinkbox"); }
    }
    else if (a === "syr-done") { var ty = $("#sy-name"); if (ty && ty.value.trim()) { var L3 = syrList(F.recipe.syrup), v3 = ty.value.replace(/\s*\+\s*/g, " and ").trim(); if (L3.indexOf(v3) < 0) L3.push(v3); F.recipe.syrup = L3.join(" + "); reLog(); } closeSheet(); unmark(); }
    else if (a === "syr-new") { var tn = $("#sy-name").value.trim(); closeSheet(); BACKLOG = true; SF = { name: tn }; go("#syrup"); }
    else if (a === "ph-del") { F.photos = F.photos.filter(function (x) { return x !== b.dataset.id; }); if (F.pv) delete F.pv[b.dataset.id]; reLog(); }
    else if (a === "ph-edit") editPhoto(F, b.dataset.id, reLog);
    else if (a === "ph-edit2") { var pe = DB.entries.filter(function (x) { return x.photos.indexOf(b.dataset.id) >= 0; })[0], bg = $(".bigph"); if (bg) bg.remove(); if (pe) editPhoto(pe, b.dataset.id, function () { save(); again(); openSheet(vEntry(pe)); toast("Photo saved"); }); }
    else if (a === "ph-open") { var big = document.createElement("div"); big.className = "bigph"; big.innerHTML = '<img alt="Photo of this drink" data-ph="' + esc(b.dataset.id) + '"><button type="button" class="rbtn" aria-label="Close photo">✕</button><button type="button" class="btn" data-act="ph-edit2" data-id="' + esc(b.dataset.id) + '">Edit photo</button>'; big.onclick = function (ev) { if (ev.target.closest(".btn")) return; big.remove(); if (!$("#sheet")) unmark(); }; document.body.appendChild(big); BC.photos.fill(big); big.querySelector("button").focus(); }
    else if (/^av(-pre|-ex|-tab|-rand|-undo|-top)?$/.test(a)) mkAct(a, b);
    else if (a === "av-save" && mkLocked()) kitSheet();
    else if (a === "kit-save") { W.av = BC.appStrip(W.av, JSON.parse(MK.new0)); closeSheet(); unmark(); setTimeout(function () { var sv = $("[data-act=av-save]"); if (sv) sv.click(); }, 60); }
    else if (a === "kit-get") { closeSheet(); unmark(); setTimeout(function () { go("#getapp"); }, 60); }
    else if (a === "kit-back" || a === "kit-later") { closeSheet(); unmark(); }
    else if (a === "kit-try") { closeSheet(); unmark(); setTimeout(function () { W = null; go("#character"); }, 60); }
    else if (a === "av-save") { if (W.first) go("#taste"); else { DB.me = Object.assign(DB.me || {}, { name: W.name.trim(), av: mkDone() }); if (save()) { go("#me"); toast("Looking good!"); } } }
    else if (a === "ts") {
      var tk = b.dataset.k, tv = b.dataset.v, mx = QS.filter(function (q) { return q[0] === tk; })[0][4];
      if (mx === 1) W.taste[tk] = W.taste[tk] === tv ? "" : tv; else { var ta = W.taste[tk], ti = ta.indexOf(tv); if (ti >= 0) ta.splice(ti, 1); else if (ta.length >= mx) { toast("You can pick " + mx); return; } else ta.push(tv); }
      document.querySelectorAll('[data-act=ts][data-k="' + tk + '"]').forEach(function (x) { var c1 = W.taste[tk]; x.setAttribute("aria-pressed", String(Array.isArray(c1) ? c1.indexOf(x.dataset.v) >= 0 : c1 === x.dataset.v)); });
    }
    else if (a === "ts-save") { var f1 = W.first; DB.me = Object.assign(DB.me || {}, { name: W.name.trim(), av: mkDone(), taste: W.taste, fav: W.fav }); if (!save()) return; W = null; if (f1) history.replaceState(null, "", "#journal"), route(), newHere(); else go("#me"); if (!f1 || TS < 0) toast(f1 ? "Welcome" + (DB.me.name ? ", " + DB.me.name : "") + "!" : "Saved"); }
    else if (a === "text") { BC.text.set(+b.dataset.v); if (TS >= 0) { tourShow(); var tb = $('#tour [data-act=text][data-v="' + b.dataset.v + '"]'); if (tb) tb.focus({ preventScroll: true }); } else { again(); var tx = $('[data-act=text][data-v="' + b.dataset.v + '"]'); if (tx) tx.focus({ preventScroll: true }); } }
    else if (a === "text-next") { var nt = BC.text.now() % 3 + 1; BC.text.set(nt); again(); toast("Text size: " + BC.TEXT[nt]); var ta = $("[data-act=text-next]"); if (ta) ta.focus({ preventScroll: true }); }
    else if (a === "tour") tourStart();
    else if (a === "tour-next") { TS++; tourShow(); }
    else if (a === "tour-back") { TS--; tourShow(); }
    else if (a === "tour-end") tourEnd();
    else if (a === "tour-log") tourEnd("#log");
    else if (a === "ob-skip") { DB.me = Object.assign({}, location.hash === "#taste" ? { name: W.name.trim(), av: mkDone() } : { name: W.name.trim() }); save(); W = null; history.replaceState(null, "", "#journal"); route(); newHere(); }
    else if (a === "cert") certificate();
    else if (a === "share") { SH = { v: b.dataset.v, id: b.dataset.id, x: b.dataset.x, o: { feel: true, photo: true, name: true, av: true, badge: true, place: false, notes: false, pick: [0] } }; SHC = null; if (SH.v === "month" && !LM) LM = mkey(new Date()); var c6 = $("#cel"); if (c6) c6.remove(); go("#share"); }
    else if (a === "sh-pun") { SH.pun = ""; paintShare(); }
    else if (a === "sh-opt") { SH.o[b.dataset.v] = !SH.o[b.dataset.v]; if (b.dataset.v === "photo" || b.dataset.v === "feel") again(); else { b.setAttribute("aria-checked", String(SH.o[b.dataset.v])); paintShare(); } }
    else if (a === "sh-pick") { var pk = SH.o.pick, pi = +b.dataset.v, px = pk.indexOf(pi); if (px < 0) { pk.push(pi); pk.sort(); } else if (pk.length > 1) pk.splice(px, 1); else { toast("Keep at least one, or turn off My photo"); return; } px = pk.indexOf(pi) >= 0; b.setAttribute("aria-pressed", String(px)); b.querySelector("i").textContent = px ? "✓" : ""; paintShare(); }
    else if (a === "sh-go" || a === "sh-save") { if (!SHC) return; BC.sendPicture(SHC.c, SHC.name, "My coffee in Brew’s Cool", a === "sh-save").then(function (r) { if (r === "saved") toast("Saved! Look in your Downloads"); }); }
    else if (a === "theme") { BC.theme.set({ color: b.dataset.v }); again(); var tb = $('[data-act=theme][data-v="' + b.dataset.v + '"]'); if (tb) tb.focus({ preventScroll: true }); }
    else if (a === "style") { BC.theme.set({ style: b.dataset.v }); if (BC.lay && BC.lay.set) BC.lay.set({}); again(); var sb = $('[data-act=style][data-v="' + b.dataset.v + '"]'); if (sb) sb.focus({ preventScroll: true }); }
    else if (a === "theme-auto") { BC.theme.set({ auto: !BC.theme.read().auto }); again(); var ta2 = $("[data-act=theme-auto]"); if (ta2) ta2.focus({ preventScroll: true }); }
    else if (a === "bk-later") { DB.remindN = DB.entries.length; save(); again(); toast("Okay, I’ll ask again after 10 more drinks"); }
    else if (a === "erase") { if ($("#so-ok") && $("#so-ok").checked) eraseAll(); }
    else if (a === "new-vol") { DB.vols = DB.vols || []; DB.vols.push({ at: Date.now(), date: DB.goldAt || today() }); delete DB.goldAt; save(); var c5 = $("#cel"); if (c5) c5.remove(); go("#passport"); toast("Passport no. " + (DB.vols.length + 1) + " is ready!"); }
    else if (a === "syr-open") { var so = DB.syrups.filter(function (x) { return x.id === b.dataset.id; })[0]; if (so) openSheet(vSyrup(so)); }
    else if (a === "syr-edit") { closeSheet(); SF = null; go("#syrup/" + b.dataset.id); }
    else if (a === "syr-del") { if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Tap again to delete"; b.style.background = "var(--warn)"; return; } DB.syrups = DB.syrups.filter(function (x) { return x.id !== b.dataset.id; }); save(); again(); unmark(); toast("Deleted"); }
    else if (a === "syr-save") {
      if (!(SF.name || "").trim()) { toast("Give your syrup a name first."); return; }
      var lines = function (t) { return (t || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }, old = DB.syrups.filter(function (x) { return x.id === SF.id; })[0], sy = old || { id: uid(), created: Date.now() };
      ["name", "desc", "yield", "shelfLife", "notes"].forEach(function (k) { sy[k] = (SF[k] || "").trim(); }); sy.ingredients = lines(SF.ingredients).map(parseIng); sy.steps = lines(SF.steps); sy.updated = Date.now(); if (!old) DB.syrups.push(sy);
      if (!save()) return; SF = null; if (BACKLOG && F) { var l2 = syrList(F.recipe.syrup); if (l2.indexOf(sy.name) < 0) l2.push(sy.name); F.recipe.syrup = l2.join(" + "); history.replaceState(null, "", F.id ? "#log/" + F.id : "#log"); } else history.replaceState(null, "", "#syrups"); BACKLOG = false; route(); toast("Syrup saved");
    }
    else if (a === "flavor") { var v = b.dataset.v, low = F.flavors.map(function (x) { return x.toLowerCase(); }), ix = low.indexOf(v.toLowerCase()); if (ix >= 0) F.flavors.splice(ix, 1); else F.flavors.push(v); b.setAttribute("aria-pressed", String(ix < 0)); }
    else if (a === "fav") { F.fav = !F.fav; b.setAttribute("aria-pressed", String(F.fav)); b.textContent = F.fav ? "♥ Favorite" : "♡ Mark as favorite"; }
    else if (a === "save") {
      if (F.kind === "tea") { F.coffee = blank().coffee; F.tea.name = (F.tea.name || "").trim(); F.tea.brand = (F.tea.brand || "").trim(); } else F.tea = {};
      if (!F.drink && !F.coffee.name && !F.method && !F.tea.name) { toast(F.kind === "tea" ? "Pick a tea first." : "Add a drink, a coffee or a brew method first."); return; }
      if (!F.date) F.date = today(); delete F.mo; F.method = (F.method || "").trim(); if (F.setting === "home") F.place = { name: "", location: "" };
      F.coffee.name = (F.coffee.name || "").trim(); F.coffee.roaster = (F.coffee.roaster || "").trim();
      if (atHome(F)) { var bn = bagNow(F); if (bn > 1) F.bag = bn; else delete F.bag; if (F.cf) DB.finished[bagKey(F)] = today(); } else delete F.bag; delete F.bagk; delete F.cn; delete F.cd; delete F.cf;
      var before = stampsOf(DB.entries), tb = teaStamps(DB.entries), isNew = !F.id;
      var wid = F.wantid; delete F.wantid; var wd = isNew ? wantDone(F, wid) : ""; if (isNew) { F.id = uid(); F.created = Date.now(); DB.entries.push(F); } else DB.entries = DB.entries.map(function (x) { return x.id === F.id ? F : x; });
      if (!save()) return;
      if (F.photos.length && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      var after = stampsOf(DB.entries), fresh = [];
      ["methods","drinks","origins","processes"].forEach(function (k) { Object.keys(after[k]).forEach(function (n) { if (!before[k][n]) { var ic = k === "methods" ? BC.METHODS.filter(function (m) { return m[0] === n; })[0][1] : k === "drinks" ? BC.DRINK_ICON(n) : k === "origins" ? "bean" : "drop"; fresh.push([k, n, ic]); } }); });
      var ta = teaStamps(DB.entries); Object.keys(ta).forEach(function (n) { if (!tb[n]) fresh.push(["teas", n, "tea"]); });
      F = null; dropDraft(); history.replaceState(null, "", "#journal"); route();
      if (isNew || fresh.length) reward(before, after, fresh); else toast("Changes saved"); if (wd) toast(wd + " is off your Want to try list");
    }
    else if (a === "open") { var en = DB.entries.filter(function (x) { return x.id === b.dataset.id; })[0]; if (en) openSheet(vEntry(en)); }
    else if (a === "edit") { closeSheet(); F = null; go("#log/" + b.dataset.id); }
    else if (a === "fav-pick") setFav(b.dataset.k, b.dataset.v);
    else if (a === "fav-auto") setFav(b.dataset.k, "");
    else if (a === "fav-type") { var fv = $("#fv-" + b.dataset.k), ft = fv.value.replace(/\s+/g, " ").trim(); if (ft) setFav(b.dataset.k, ft); else { toast("Type it first"); fv.focus(); } }
    else if (a === "favtoggle") { DB.entries.forEach(function (x) { if (x.id === b.dataset.id) x.fav = !x.fav; }); save(); route(); unmark(); }
    else if (a === "del") { if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Tap again to delete"; b.style.background = "var(--warn)"; return; } var gone = DB.entries.filter(function (x) { return x.id === b.dataset.id; })[0]; DB.entries = DB.entries.filter(function (x) { return x.id !== b.dataset.id; }); save(); if (gone) BC.photos.del(gone.photos || []).catch(function () {}); route(); unmark(); toast("Deleted"); }
    else if (a === "ptab") { PT = b.dataset.v; route(); }
    else if (a === "stamp") {
      var kind = b.dataset.kind, name = b.dataset.name, S = stampsOf(DB.entries); S.teas = teaStamps(DB.entries); var d = S[kind][name];
      var how = kind === "teas" ? "Have a " + name.toLowerCase() : kind === "methods" ? "Brew or order a coffee made with " + name : kind === "drinks" ? "Have a " + name : kind === "origins" ? "Try a coffee from " + name : "Try a " + name.toLowerCase() + " process coffee";
      openSheet('<div style="display:flex;gap:14px;align-items:center"><div class="stamp' + (d ? "" : " no") + '" style="pointer-events:none">' + stampSVG((catalog(kind).filter(function (x) { return x[0] === name; })[0] || [0, "cup"])[1], !!d, -6) + '</div><div><h2 style="font-size:calc(22px*var(--fh))">' + esc(name) + "</h2><p style=\"margin:4px 0 0\">" + (d ? "Stamped on " + nice(d) + "." : esc(how) + ", then log it to earn this stamp.") + '</p></div></div><div class="two" style="margin-top:14px">' + (d ? "" : '<button class="btn y" data-act="go-log">+ Log a drink</button>') + '<button class="btn" data-act="close">Close</button></div>');
    }
    else if (a === "go-log") { closeSheet(); F = null; go("#log"); }
    else if (a === "close") { closeSheet(); unmark(); }
    else if (a === "export") {
      var ids = []; DB.entries.forEach(function (x) { ids = ids.concat(x.photos || []); });
      Promise.all(ids.map(function (id) { return BC.photos.get(id).catch(function () {}); })).then(function (us) {
        var ph = {}; ids.forEach(function (id, k) { if (us[k]) ph[id] = us[k]; });
        var blob = new Blob([JSON.stringify({ app: "brewscool", v: 2, exported: new Date().toISOString(), entries: DB.entries, syrups: DB.syrups, finished: DB.finished, appset: DB.appset || (INAPP ? 1 : 0), notsame: DB.notsame || [], notcafe: DB.notcafe || [], want: wants().map(function (g) { return g[0]; }).reverse(), me: DB.me, vols: DB.vols || [], photos: ph })], { type: "application/json" }), url = URL.createObjectURL(blob), l = document.createElement("a");
        l.href = url; l.download = "brewscool-backup-" + today() + ".json"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 5000); DB.backed = today(); DB.backedN = DB.entries.length; save(); if (/^#(me|backup|journal|startover)?$/.test(location.hash)) again(); toast("Saved! Look in your Downloads");
      });
    }
    else if (a === "cel-pass" || a === "cel-done") { var c = $("#cel"); if (c) c.remove(); if (a === "cel-pass") go("#passport"); else unmark(); }
  });
  document.addEventListener("keydown", function (e) { var w = (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest(".fw-w"); if (w) { e.preventDefault(); BC.taste.tap("fw", w.dataset.v); } });
  document.addEventListener("keydown", function (e) { if (e.key !== "Enter") return; if (e.target.id === "w-q") e.target.blur(); else if (/^w-(dr|pn)$/.test(e.target.id)) { e.preventDefault(); $(e.target.id === "w-dr" ? "#w-pn" : "#w-pl").focus(); } else if (e.target.id === "w-pl") $("[data-act=want-save]").click(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var bp = $(".bigph"); if (bp) { bp.remove(); return; } if (overlay()) { var c = $("#cel"); if (c) c.remove(); closeSheet(); unmark(); } } });
  window.addEventListener("message", function (e) { if (e.origin !== location.origin) return; var d = e.data || {}; if (d.bcApp === "log") { var nm = d.prefill && d.prefill.name; logWith(function (f) { if (nm) f.drink = nm; }); } if (d.bcApp === "taste") go("#tasting"); if ("bcPop" in d) document.body.classList.toggle("framepop", !!d.bcPop); });
  /* a card is open in Learn, Find coffee or News: a tap on the dimmed menu only closes the card */
  document.addEventListener("click", function (e) { if (!document.body.classList.contains("framepop") || !e.target.closest || !e.target.closest(".nav")) return; e.preventDefault(); e.stopImmediatePropagation(); try { frame.contentWindow.postMessage({ bcClose: 1 }, location.origin); } catch (x) {} }, true);
  window.addEventListener("hashchange", function () { if (/^#import=/.test(location.hash)) hashImport().then(route); else route(); });

  setInterval(function () { if (INAPP && !DB.appset && !document.hidden && !$("#intro")) kitHello(); }, 1500);
  load(); (function () { var d = getDraft(); if (d && /^(#journal)?$/.test(location.hash)) { history.replaceState(null, "", "#journal"); history.pushState(null, "", "#log" + (d.f.id ? "/" + d.f.id : "")); } })(); hashImport().then(route);
  /* tidy photos left behind by logs that were never saved */
  if (DB.entries.length) BC.photos.keys().then(function (ks) { var use = {}; DB.entries.forEach(function (e) { (e.photos || []).forEach(function (i) { use[i] = 1; }); }); var dp = getDraft(); if (dp) (dp.f.photos || []).forEach(function (i) { use[i] = 1; }); return BC.photos.del((ks || []).filter(function (k) { return !use[k]; })); }).catch(function () {});
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
})();
