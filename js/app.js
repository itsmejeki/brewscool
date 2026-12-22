/* Brew's Cool app — Round 1: journal, log, celebration, passport, learn, backup */
(function () {
  "use strict";
  var BC = window.BC, KEY = "brewscool:v1";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var today = function () { return iso(new Date()); };
  var parse = function (s) { var p = (s || "").split("-"); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); };
  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var nice = function (s) { var d = parse(s); return MON[d.getMonth()] + " " + d.getDate(); };

  /* ---------- storage ---------- */
  var DB = { entries: [], syrups: [], v: 1 };
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o && Array.isArray(o.entries)) DB = o; if (!Array.isArray(DB.syrups)) DB.syrups = []; } catch (e) {} }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); return true; } catch (e) { toast("Couldn’t save on this phone. Is storage full?"); return false; } }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  /* old Coffee Tasting Notebook / Brew's Cool journal entries → new shape */
  function fromOld(e) {
    var c = e.coffee || {}, b = e.brew || {}, cf = e.cafe || {}, fl = [];
    (e.notesKw || []).forEach(function (k) { fl.push(k); });
    if (e.scores) Object.keys(e.scores).forEach(function (k) { (e.scores[k].notes || []).forEach(function (n) { fl.push(n); }); });
    var seen = {}; fl = fl.filter(function (x) { x = String(x).toLowerCase(); if (seen[x]) return false; seen[x] = 1; return true; }).slice(0, 8);
    return { id: e.id || uid(), date: e.date || today(), setting: e.setting === "cafe" ? "cafe" : e.setting === "home" ? "home" : "other",
      drink: e.drinkName || b.drink || cf.drink || "", method: b.method || "", rating: +e.overall || 0, fav: !!e.fav,
      coffee: { name: c.name || "", roaster: c.roaster || "", origin: c.origin || "", process: c.process || "", roast: c.roast || "" },
      place: { name: cf.name || "", location: cf.location || "" }, flavors: fl, notes: e.notes || "", created: e.created || Date.now() };
  }
  function normalize(e) { return (e && (e.brew || e.scores || e.cafe)) ? fromOld(e) : e; }

  /* ---------- stamps ---------- */
  function methodOf(e) {
    var keys = [(e.method || "").toLowerCase(), (e.drink || "").toLowerCase()];
    for (var i = 0; i < BC.METHODS.length; i++) { var m = BC.METHODS[i]; for (var k = 0; k < keys.length; k++) if (keys[k] && m[2].indexOf(keys[k]) >= 0) return m[0]; }
    return "";
  }
  function drinkOf(e) { var d = (e.drink || "").toLowerCase(); for (var i = 0; i < BC.DRINKS.length; i++) if (BC.DRINKS[i].toLowerCase() === d) return BC.DRINKS[i]; return ""; }
  function stampsOf(list) {
    var S = { methods: {}, drinks: {}, origins: {}, processes: {} };
    list.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (e) {
      var m = methodOf(e), d = drinkOf(e), o = e.coffee && e.coffee.origin, p = e.coffee && e.coffee.process;
      if (m && !S.methods[m]) S.methods[m] = e.date;
      if (d && !S.drinks[d]) S.drinks[d] = e.date;
      if (o && BC.ORIGINS.indexOf(o) >= 0 && !S.origins[o]) S.origins[o] = e.date;
      if (p && BC.PROCESSES.indexOf(p) >= 0 && !S.processes[p]) S.processes[p] = e.date;
    });
    return S;
  }
  var count = function (S) { return Object.keys(S.methods).length + Object.keys(S.drinks).length + Object.keys(S.origins).length + Object.keys(S.processes).length; };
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
    if (kind === "methods") return BC.METHODS.map(function (m) { return [m[0], m[1]]; });
    if (kind === "drinks") return BC.DRINKS.map(function (d) { return [d, BC.DRINK_ICON(d)]; });
    if (kind === "origins") return BC.ORIGINS.map(function (o) { return [o, "bean"]; });
    return BC.PROCESSES.map(function (p) { return [p, "drop"]; });
  }

  /* ---------- helpers for views ---------- */
  var LOGO = function (cls) { return '<svg class="' + (cls || "") + '" viewBox="0 0 96 96" aria-hidden="true"><circle cx="50" cy="52" r="36" fill="#FFC63D"/><g fill="none" stroke="#2A1E1A" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22,50 H66 V58 C66,70 58,76 44,76 C30,76 22,70 22,58Z" fill="#FFFBF4"/><path d="M66,54 C77,54 77,68 64,68"/><path d="M14,82 H74"/><path d="M34,42 c-5,-5 5,-9 0,-14"/><path d="M47,42 c-5,-5 5,-9 0,-14"/><g class="stp"><g transform="rotate(-14 72 28)"><circle cx="72" cy="28" r="15" fill="#F07A5F"/><circle cx="72" cy="28" r="10.5" stroke="#FFFBF4" stroke-width="2.2" stroke-dasharray="3 3"/><path d="M66,28.5 l4,4 l8,-8.5" stroke="#FFFBF4" stroke-width="3.4"/></g></g></g></svg>'; };
  function stars(r) { if (!r) return '<span class="small muted">Not rated</span>'; var f = Math.floor(r), h = r - f >= .5, s = ""; for (var i = 0; i < 5; i++) s += i < f ? "★" : (i === f && h ? "½" : "☆"); return '<span class="stars" aria-label="' + r + ' of 5 stars">' + s + "</span>"; }
  function title(e) { return e.drink || e.coffee.name || "Tasting"; }
  function sub(e) { var a = [e.setting === "cafe" ? (e.place.name || "Café") : e.setting === "home" ? "Home" : "Out"]; if (e.coffee.name && e.drink) a.push(e.coffee.name); if (e.flavors.length) a.push(e.flavors.slice(0, 2).join(", ")); return a.join(" · "); }
  function row(e) { return '<button type="button" class="row" data-act="open" data-id="' + e.id + '">' + (e.fav ? '<span class="heart" aria-label="Favorite">♥</span>' : "") + '<span class="mid"><b>' + esc(title(e)) + "</b><span>" + esc(nice(e.date) + " · " + sub(e)) + "</span></span>" + stars(e.rating) + "</button>"; }
  function sorted() { return DB.entries.slice().sort(function (a, b) { return a.date === b.date ? (b.created || 0) - (a.created || 0) : (a.date < b.date ? 1 : -1); }); }
  function weekStart(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); return x; }
  function streak() {
    var weeks = {}; DB.entries.forEach(function (e) { weeks[iso(weekStart(parse(e.date)))] = 1; });
    var w = weekStart(new Date()), n = 0; if (!weeks[iso(w)]) w.setDate(w.getDate() - 7);
    while (weeks[iso(w)]) { n++; w.setDate(w.getDate() - 7); } return n;
  }

  /* ---------- views ---------- */
  function vHome() {
    var list = sorted(), S = stampsOf(DB.entries), now = new Date(), ws = weekStart(now), logged = {};
    DB.entries.forEach(function (e) { logged[e.date] = 1; });
    var days = "", wk = 0;
    for (var i = 0; i < 7; i++) { var d = new Date(ws); d.setDate(ws.getDate() + i); var k = iso(d), t = k === today(), fut = k > today(); if (logged[k]) wk += DB.entries.filter(function (e) { return e.date === k; }).length;
      days += '<div class="day' + (t ? " today" : logged[k] ? " log" : fut ? " future" : "") + '"><small>' + ["MON","TUE","WED","THU","FRI","SAT","SUN"][i] + "</small><b>" + d.getDate() + "</b><i>" + (logged[k] ? "✓" : t ? "●" : "") + "</i></div>"; }
    var st = streak(), mk = iso(now).slice(0, 7), mon = DB.entries.filter(function (e) { return e.date.slice(0, 7) === mk; });
    var places = {}, bags = {}; mon.forEach(function (e) { if (e.setting === "cafe" && e.place.name) places[e.place.name.toLowerCase()] = 1; if (e.coffee.name) bags[(e.coffee.name + "|" + e.coffee.roaster).toLowerCase()] = 1; });
    var m = BC.METHODS, got = m.filter(function (x) { return S.methods[x[0]]; }), next = m.filter(function (x) { return !S.methods[x[0]]; })[0];
    var preview = got.concat(m.filter(function (x) { return !S.methods[x[0]]; })).slice(0, 10);
    var favs = list.filter(function (e) { return e.fav; }).slice(0, 3);
    var h = '<header class="top">' + LOGO() .replace('<svg class=""', '<svg width="48" height="48"') + '<div class="ttl"><b>Brew’s Cool</b><small>Taste it. Log it. Collect it.</small></div><a class="rbtn" href="#me" aria-label="Me: about and backup"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2A1E1A" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/></svg></a></header>';
    h += '<section class="sec"><div class="sechead small"><b>This week</b><span class="muted">' + wk + " drink" + (wk === 1 ? "" : "s") + " logged" + (st > 1 ? " · " + st + "-week streak" : "") + '</span></div><div class="week">' + days + "</div></section>";
    if (!list.length) {
      h += '<section class="sec card taped" style="background:#FFC63D"><h2 style="font-size:22px">Log your first drink</h2><p style="margin:0">Every drink you log earns stamps for your passport: the brew method, the drink, the origin and the process.</p><button class="btn c" data-act="go" data-to="#log" style="align-self:flex-start">+ Log a drink</button><button class="link" data-act="go" data-to="#me" style="align-self:flex-start">Have a backup file? Import it</button></section>';
    }
    h += '<section class="sec card"><div class="sechead"><h2 style="font-size:22px">My coffee passport</h2><button class="link" data-act="go" data-to="#passport">See all ' + count(S) + " stamps</button></div><div class=\"stamps\">" +
      preview.map(function (x, i) { return stampBtn("methods", x[0], x[1], S.methods[x[0]], i); }).join("") + '</div><div class="small">' + got.length + " of " + m.length + " brew methods" + (next ? " · next: " + esc(next[0]) : " · all collected!") + '</div><div class="bar"><i style="width:' + Math.round(got.length / m.length * 100) + '%"></i></div></section>';
    h += '<section class="sec"><h2>' + MONTHS[now.getMonth()] + ' so far</h2><div class="stats"><div class="stat" style="background:#F9B6A4"><small>Places</small><b>' + Object.keys(places).length + " café" + (Object.keys(places).length === 1 ? "" : "s") + '</b></div><div class="stat" style="background:#B9E3D8"><small>Coffee bags</small><b>' + Object.keys(bags).length + " bag" + (Object.keys(bags).length === 1 ? "" : "s") + '</b></div><div class="stat" style="background:#FFE08A"><small>Drinks</small><b>' + mon.length + " cup" + (mon.length === 1 ? "" : "s") + "</b></div></div></section>";
    if (favs.length) h += '<section class="sec"><div class="sechead"><h2><span class="heart">♥</span> Favorites</h2></div>' + favs.map(row).join("") + "</section>";
    if (list.length) h += '<section class="sec"><div class="sechead"><h2>Recent tastings</h2>' + (list.length > 5 ? '<button class="link" data-act="go" data-to="#all">See all ' + list.length + "</button>" : "") + "</div>" + list.slice(0, 5).map(row).join("") + "</section>";
    return h;
  }
  function vAll() {
    var list = sorted(), out = "", cur = "";
    list.forEach(function (e) { var mk = e.date.slice(0, 7); if (mk !== cur) { cur = mk; var d = parse(e.date); out += '<h2 style="font-size:18px;margin-top:10px">' + MONTHS[d.getMonth()] + " " + d.getFullYear() + "</h2>"; } out += row(e); });
    return '<header class="top"><a class="rbtn" href="#journal" aria-label="Back">←</a><div class="ttl"><b>All tastings</b><small>' + list.length + " logged</small></div></header><section class=\"sec\">" + (out || '<div class="empty">Nothing logged yet.</div>') + "</section>";
  }

  /* log form state */
  var F = null;
  function blank() { return { id: null, date: today(), setting: "home", drink: "", method: "", rating: 0, fav: false, coffee: { name: "", roaster: "", origin: "", process: "", roast: "" }, place: { name: "", location: "" }, flavors: [], notes: "" }; }
  function opts(list, v, ph) { return '<option value="">' + ph + "</option>" + list.map(function (x) { return "<option" + (x === v ? " selected" : "") + ">" + esc(x) + "</option>"; }).join(""); }
  function vLog() {
    var e = F, isQ = BC.QUICK_DRINKS.indexOf(e.drink) >= 0;
    var h = '<header class="top"><a class="rbtn" href="#journal" aria-label="Cancel">←</a><div class="ttl"><b>' + (e.id ? "Edit tasting" : "Log a drink") + '</b></div></header>';
    h += '<section class="sec"><span class="flabel">Where?</span><div class="seg">' + [["home","At home"],["cafe","At a café"],["other","Somewhere else"]].map(function (x) { return '<button type="button" data-act="set" data-k="setting" data-v="' + x[0] + '" aria-pressed="' + (e.setting === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></section>";
    if (e.setting === "cafe") h += '<section class="sec"><div class="field"><label for="f-pn">Café name</label><input class="in" id="f-pn" data-f="place.name" value="' + esc(e.place.name) + '" autocomplete="off" list="dl-cafes"></div><div class="field"><label for="f-pl">Town or address (optional)</label><input class="in" id="f-pl" data-f="place.location" value="' + esc(e.place.location) + '"></div></section>';
    h += '<section class="sec"><span class="flabel">What did you have?</span><div class="chips">' + BC.QUICK_DRINKS.map(function (d) { return '<button type="button" class="chip" data-act="set" data-k="drink" data-v="' + esc(d) + '" aria-pressed="' + (e.drink === d) + '">' + esc(d) + "</button>"; }).join("") + '</div><div class="field"><label for="f-dr">Or type it</label><input class="in" id="f-dr" data-f="drink" value="' + (isQ ? "" : esc(e.drink)) + '" list="dl-drinks" placeholder="e.g. Flat White, Cafecito"></div></section>';
    h += '<section class="sec two"><div class="field"><label for="f-me">Brew method</label><select class="in" id="f-me" data-f="method">' + opts(BC.METHODS.map(function (m) { return m[0]; }), e.method, "Choose…") + '</select></div><div class="field"><label for="f-dt">Date</label><input class="in" type="date" id="f-dt" data-f="date" value="' + esc(e.date) + '" max="' + today() + '"></div></section>';
    h += '<section class="sec"><span class="flabel">The coffee (optional)</span><div class="two"><div class="field"><label for="f-cn">Name</label><input class="in" id="f-cn" data-f="coffee.name" value="' + esc(e.coffee.name) + '" list="dl-coffees"></div><div class="field"><label for="f-cr">Roaster</label><input class="in" id="f-cr" data-f="coffee.roaster" value="' + esc(e.coffee.roaster) + '" list="dl-roasters"></div></div><div class="two"><div class="field"><label for="f-co">Origin</label><select class="in" id="f-co" data-f="coffee.origin">' + opts(BC.ORIGINS.concat(["Blend"]), e.coffee.origin, "Not sure") + '</select></div><div class="field"><label for="f-cp">Process</label><select class="in" id="f-cp" data-f="coffee.process">' + opts(BC.PROCESSES, e.coffee.process, "Not sure") + '</select></div></div><div class="field"><label for="f-rr">Roast</label><select class="in" id="f-rr" data-f="coffee.roast">' + opts(BC.ROASTS, e.coffee.roast, "Not sure") + "</select></div></section>";
    h += '<section class="sec"><span class="flabel" id="rl">How was it?</span><div class="rate" role="group" aria-labelledby="rl">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="' + (e.rating >= n ? "on" : "") + '" data-act="rate" data-v="' + n + '" aria-label="' + n + " star" + (n > 1 ? "s" : "") + '" aria-pressed="' + (Math.round(e.rating) === n) + '">★</button>'; }).join("") + "</div></section>";
    h += '<section class="sec"><span class="flabel">Flavors you noticed</span><div class="chips">' + BC.FLAVORS.map(function (f) { var on = e.flavors.map(function (x) { return x.toLowerCase(); }).indexOf(f.toLowerCase()) >= 0; return '<button type="button" class="chip" data-act="flavor" data-v="' + f + '" aria-pressed="' + on + '">' + f + "</button>"; }).join("") + '</div><div class="field"><label for="f-no">Notes (optional)</label><textarea class="in" id="f-no" data-f="notes" placeholder="What stood out? What would you change next time?">' + esc(e.notes) + "</textarea></div>" +
      '<button type="button" class="chip" data-act="fav" aria-pressed="' + e.fav + '" style="align-self:flex-start">' + (e.fav ? "♥ Favorite" : "♡ Mark as favorite") + "</button></section>";
    var before = stampsOf(DB.entries.filter(function (x) { return x.id !== e.id; })), after = stampsOf(DB.entries.filter(function (x) { return x.id !== e.id; }).concat([e])), gain = count(after) - count(before);
    h += '<div class="hint" id="gain"' + (gain > 0 ? "" : " hidden") + ">Saving this earns <b>" + gain + " new stamp" + (gain === 1 ? "" : "s") + "</b> for your passport.</div>";
    h += '<div class="savebar"><button type="button" class="btn d block" data-act="save">' + (e.id ? "Save changes" : "Save tasting") + "</button></div>";
    var cafes = {}, coffees = {}, roasters = {}; DB.entries.forEach(function (x) { if (x.place.name) cafes[x.place.name] = 1; if (x.coffee.name) coffees[x.coffee.name] = 1; if (x.coffee.roaster) roasters[x.coffee.roaster] = 1; });
    var dl = function (id, o) { return '<datalist id="' + id + '">' + Object.keys(o).map(function (k) { return '<option value="' + esc(k) + '">'; }).join("") + "</datalist>"; };
    var dd = {}; BC.DRINKS.forEach(function (d) { dd[d] = 1; });
    return h + dl("dl-cafes", cafes) + dl("dl-coffees", coffees) + dl("dl-roasters", roasters) + dl("dl-drinks", dd);
  }
  function vPassport() {
    var S = stampsOf(DB.entries), tab = PT;
    var tabs = [["methods","Methods",BC.METHODS.length],["drinks","Drinks",BC.DRINKS.length],["origins","Origins",BC.ORIGINS.length],["processes","Process",BC.PROCESSES.length]];
    var items = catalog(tab), have = S[tab];
    items = items.filter(function (x) { return have[x[0]]; }).concat(items.filter(function (x) { return !have[x[0]]; }));
    return '<header class="top"><a class="rbtn" href="#journal" aria-label="Back">←</a><div class="ttl"><b>My coffee passport</b><small>' + count(S) + " stamps · " + streak() + "-week streak</small></div></header>" +
      '<div class="chips" role="group" aria-label="Stamp types">' + tabs.map(function (t) { return '<button type="button" class="chip" data-act="ptab" data-v="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + " " + Object.keys(S[t[0]]).length + "/" + t[2] + "</button>"; }).join("") + "</div>" +
      '<section class="sec card"><div class="stamps">' + items.map(function (x, i) { return stampBtn(tab, x[0], x[1], have[x[0]], i); }).join("") + "</div></section><p class=\"small muted\" style=\"text-align:center\">Tap a dashed stamp to see how to earn it.</p>";
  }
  var PT = "methods";
  function vMe() {
    return '<header class="top"><a class="rbtn" href="#journal" aria-label="Back">←</a><div class="ttl"><b>About Brew’s Cool</b></div></header>' +
      '<section class="sec"><div class="polaroid"><img src="img/jeki.png" alt="Illustration of Jeki in a pink hoodie and cap, holding an iced coffee, with a little dumpling friend on his shoulder" width="715" height="490"></div></section>' +
      '<section class="sec"><h2 style="font-size:30px">Hi, I’m Jeki!</h2><p class="small" style="margin:0;font-weight:700;color:#8A3B22">Jeki Bacsal · brews coffee · makes content · loves to sing · builds app prototypes</p>' +
      '<p style="margin:0">Brew’s Cool is a tasting journal for anyone who loves coffee. Log what you drink in seconds, collect a stamp for every new brew method, drink, origin and process, and learn as you go with guides and 3D how-tos.</p>' +
      '<p style="margin:0">I made it because I kept forgetting the cups I loved: where I had them, what was in them, and what to try next.</p></section>' +
      '<section class="sec card"><h2 style="font-size:22px">Say hi</h2><p class="small muted" style="margin:0">Questions, ideas or a café I should try? I read every message.</p><a class="btn d" href="mailto:hello@brewscool.com">hello@brewscool.com</a></section>' +
      '<section class="sec card"><h2 style="font-size:22px">Back up your journal</h2><p class="small muted" style="margin:0">Your journal is saved only on this phone. Save a backup file now and then, and import it if you get a new phone.</p><button class="btn y" data-act="export">Save a backup file</button><label class="btn" for="f-imp">Import a backup file</label><input type="file" id="f-imp" accept=".json,application/json" class="sr"><p class="small muted" style="margin:0">' + DB.entries.length + " tastings on this phone.</p></section>" +
      '<p class="small muted" style="text-align:center">Brew’s Cool 1.0 · Made with coffee in Westmont, IL</p>';
  }
  function vEntry(e) {
    var info = [["Date", nice(e.date)], ["Where", e.setting === "cafe" ? [e.place.name, e.place.location].filter(Boolean).join(", ") || "Café" : e.setting === "home" ? "Home" : "Somewhere else"], ["Brew method", e.method], ["Coffee", [e.coffee.name, e.coffee.roaster].filter(Boolean).join(" · ")], ["Origin", e.coffee.origin], ["Process", e.coffee.process], ["Roast", e.coffee.roast], ["Flavors", e.flavors.join(", ")], ["Notes", e.notes]];
    return '<h2 style="font-size:24px">' + esc(title(e)) + (e.fav ? ' <span class="heart">♥</span>' : "") + "</h2><div style=\"margin:6px 0 12px\">" + stars(e.rating) + "</div>" +
      info.filter(function (x) { return x[1]; }).map(function (x) { return '<div style="margin:0 0 8px"><div class="small muted" style="font-weight:700">' + x[0] + "</div><div>" + esc(x[1]) + "</div></div>"; }).join("") +
      '<div class="two" style="margin-top:14px"><button class="btn y" data-act="edit" data-id="' + e.id + '">Edit</button><button class="btn" data-act="favtoggle" data-id="' + e.id + '">' + (e.fav ? "♥ Unfavorite" : "♡ Favorite") + '</button></div><button class="btn block" style="margin-top:10px;min-height:46px;font-size:15px" data-act="del" data-id="' + e.id + '">Delete</button>';
  }


  /* one-tap import link: #import=<deflate-raw, base64url JSON>. The fragment never leaves the phone. */
  function mergeBackup(o) { var list = (o.entries || []).map(normalize).filter(Boolean), have = {}, n = 0; DB.entries.forEach(function (x) { have[x.id] = 1; }); list.forEach(function (x) { if (!have[x.id]) { DB.entries.push(x); n++; } }); if (Array.isArray(o.syrups)) o.syrups.forEach(function (s) { if (!DB.syrups.some(function (y) { return y.id && y.id === s.id; })) DB.syrups.push(s); }); save(); return n; }
  function hashImport() {
    var m = location.hash.match(/^#import=([A-Za-z0-9_-]+)/); if (!m) return Promise.resolve(false);
    history.replaceState(null, "", location.pathname + location.search + "#journal");
    try {
      var b = m[1].replace(/-/g, "+").replace(/_/g, "/"); while (b.length % 4) b += "=";
      var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      var ds = new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw")));
      return ds.text().then(function (t) { var n = mergeBackup(JSON.parse(t)); toast(n ? "Imported " + n + " tasting" + (n === 1 ? "" : "s") + "!" : "Those tastings are already here."); return true; })
        .catch(function () { toast("That import link didn’t work."); return true; });
    } catch (e) { toast("That import link didn’t work."); return Promise.resolve(true); }
  }
  /* ---------- router ---------- */
  var FRAME_TABS = { learn: "home", find: "match", news: "news" };
  var frame = null;
  function showFrame(tab) {
    var w = $("#learnwrap");
    if (!frame) { frame = document.createElement("iframe"); frame.title = "Learn"; frame.src = "learn/index.html?app=1#" + FRAME_TABS[tab]; w.appendChild(frame); }
    else { try { frame.contentWindow.postMessage({ bcTab: FRAME_TABS[tab] }, location.origin); } catch (e) {} }
    w.hidden = false;
  }
  function route() {
    var h = (location.hash || "#journal").slice(1).split("/"), v = h[0] || "journal", view = $("#view");
    closeSheet();
    if (FRAME_TABS[v]) { showFrame(v); view.innerHTML = ""; nav(v); return; }
    $("#learnwrap").hidden = true;
    if (v === "log") { if (!F || (h[1] || null) !== (F.id || null)) { var ex = h[1] && DB.entries.filter(function (x) { return x.id === h[1]; })[0]; F = ex ? JSON.parse(JSON.stringify(ex)) : blank(); if (!ex && PREFILL) { F.drink = PREFILL; PREFILL = null; } } view.innerHTML = vLog(); nav("log"); }
    else if (v === "passport") { view.innerHTML = vPassport(); nav("journal"); }
    else if (v === "me") { view.innerHTML = vMe(); nav("journal"); }
    else if (v === "all") { view.innerHTML = vAll(); nav("journal"); }
    else { view.innerHTML = vHome(); nav("journal"); }
    window.scrollTo(0, 0);
  }
  var PREFILL = null;
  function go(to) { if (location.hash === to) route(); else location.hash = to; }
  function nav(cur) { document.querySelectorAll(".nav [data-tab]").forEach(function (b) { b.setAttribute("aria-current", String(b.dataset.tab === cur)); }); }

  /* ---------- sheet, toast, celebration ---------- */
  function openSheet(html) { closeSheet(); var s = document.createElement("div"); s.className = "sheet"; s.id = "sheet"; s.innerHTML = '<div class="box" role="dialog" aria-modal="true">' + html + "</div>"; s.addEventListener("click", function (e) { if (e.target === s) closeSheet(); }); document.body.appendChild(s); var f = s.querySelector("button"); if (f) f.focus(); }
  function closeSheet() { var s = $("#sheet"); if (s) s.remove(); }
  function toast(t) { var o = document.createElement("div"); o.className = "toast"; o.setAttribute("role", "status"); o.textContent = t; document.body.appendChild(o); setTimeout(function () { o.remove(); }, 2600); }
  function celebrate(newOnes) {
    var c = document.createElement("div"); c.id = "cel"; c.setAttribute("role", "dialog"); c.setAttribute("aria-label", "Drink logged");
    var col = ["#FFC63D","#F07A5F","#FFFBF4","#CDE7F7","#8FD3A8"], sp = "";
    for (var k = 0; k < 16; k++) { var a = k / 16 * Math.PI * 2, r = 110 + Math.random() * 60; sp += '<i class="sp" style="--dx:' + Math.round(Math.cos(a) * r) + "px;--dy:" + Math.round(Math.sin(a) * r) + "px;background:" + col[k % 5] + (k % 3 ? "" : ";border-radius:50%") + '"></i>'; }
    c.innerHTML = '<div class="lg">' + sp + LOGO() + '</div><div class="fd"><h1>Drink logged!</h1><p style="margin:6px 0 0;color:#E9DFD3">' + (newOnes.length ? newOnes.length + " new stamp" + (newOnes.length === 1 ? "" : "s") + " in your passport" : "Saved to your journal") + "</p></div>" +
      (newOnes.length ? '<div class="new fd">' + newOnes.slice(0, 4).map(function (s, i) { return stampBtn(s[0], s[1], s[2], today(), i); }).join("") + "</div>" : "") +
      '<div class="fd" style="display:flex;flex-direction:column;gap:10px;width:100%;max-width:340px"><button class="btn y block" data-act="cel-pass">See my passport</button><button class="btn block" style="background:none;color:#FFFBF4;border-color:#FFFBF4" data-act="cel-done">Back to journal</button></div>';
    document.body.appendChild(c); c.querySelector("[data-act=cel-done]").focus();
  }

  /* ---------- events ---------- */
  function setPath(o, p, v) { var k = p.split("."); if (k.length === 2) o[k[0]][k[1]] = v; else o[k[0]] = v; }
  function refreshGain() { var g = $("#gain"); if (!g || !F) return; var b = stampsOf(DB.entries.filter(function (x) { return x.id !== F.id; })), a = stampsOf(DB.entries.filter(function (x) { return x.id !== F.id; }).concat([F])), n = count(a) - count(b); g.hidden = n <= 0; g.innerHTML = "Saving this earns <b>" + n + " new stamp" + (n === 1 ? "" : "s") + "</b> for your passport."; }
  document.addEventListener("input", function (e) { var f = e.target.dataset && e.target.dataset.f; if (f && F) { setPath(F, f, e.target.value); if (f === "drink") document.querySelectorAll('[data-k="drink"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === F.drink)); }); refreshGain(); } });
  document.addEventListener("change", function (e) {
    if (e.target.id === "f-imp" && e.target.files[0]) {
      var rd = new FileReader(); rd.onload = function () { try { var n = mergeBackup(JSON.parse(rd.result)); toast(n ? "Imported " + n + " tasting" + (n === 1 ? "" : "s") + "!" : "Nothing new in that file."); route(); } catch (err) { toast("That file isn’t a Brew’s Cool backup."); } }; rd.readAsText(e.target.files[0]);
    }
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act],[data-tab]"); if (!b) return;
    if (b.dataset.tab) { e.preventDefault(); var t = b.dataset.tab; if (t === "log") { F = null; go("#log"); } else go("#" + t); return; }
    var a = b.dataset.act;
    if (a === "go") go(b.dataset.to);
    else if (a === "set") { F[b.dataset.k] = b.dataset.v; if (b.dataset.k === "drink") { var i = $("#f-dr"); if (i) i.value = ""; } var y = scrollY; $("#view").innerHTML = vLog(); scrollTo(0, y); }
    else if (a === "rate") { var n = +b.dataset.v; F.rating = F.rating === n ? 0 : n; document.querySelectorAll("[data-act=rate]").forEach(function (x) { x.classList.toggle("on", F.rating >= +x.dataset.v); x.setAttribute("aria-pressed", String(F.rating === +x.dataset.v)); }); }
    else if (a === "flavor") { var v = b.dataset.v, low = F.flavors.map(function (x) { return x.toLowerCase(); }), ix = low.indexOf(v.toLowerCase()); if (ix >= 0) F.flavors.splice(ix, 1); else F.flavors.push(v); b.setAttribute("aria-pressed", String(ix < 0)); }
    else if (a === "fav") { F.fav = !F.fav; b.setAttribute("aria-pressed", String(F.fav)); b.textContent = F.fav ? "♥ Favorite" : "♡ Mark as favorite"; }
    else if (a === "save") {
      if (!F.drink && !F.coffee.name && !F.method) { toast("Add a drink, a coffee or a brew method first."); return; }
      if (!F.date) F.date = today();
      var before = stampsOf(DB.entries), isNew = !F.id;
      if (isNew) { F.id = uid(); F.created = Date.now(); DB.entries.push(F); } else DB.entries = DB.entries.map(function (x) { return x.id === F.id ? F : x; });
      if (!save()) return;
      var after = stampsOf(DB.entries), fresh = [];
      ["methods","drinks","origins","processes"].forEach(function (k) { Object.keys(after[k]).forEach(function (n) { if (!before[k][n]) { var ic = k === "methods" ? BC.METHODS.filter(function (m) { return m[0] === n; })[0][1] : k === "drinks" ? BC.DRINK_ICON(n) : k === "origins" ? "bean" : "drop"; fresh.push([k, n, ic]); } }); });
      F = null; history.replaceState(null, "", "#journal"); route();
      if (isNew) celebrate(fresh); else toast("Changes saved");
    }
    else if (a === "open") { var en = DB.entries.filter(function (x) { return x.id === b.dataset.id; })[0]; if (en) openSheet(vEntry(en)); }
    else if (a === "edit") { closeSheet(); F = null; go("#log/" + b.dataset.id); }
    else if (a === "favtoggle") { DB.entries.forEach(function (x) { if (x.id === b.dataset.id) x.fav = !x.fav; }); save(); route(); }
    else if (a === "del") { if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Tap again to delete"; b.style.background = "#FFE0D9"; return; } DB.entries = DB.entries.filter(function (x) { return x.id !== b.dataset.id; }); save(); route(); toast("Deleted"); }
    else if (a === "ptab") { PT = b.dataset.v; route(); }
    else if (a === "stamp") {
      var kind = b.dataset.kind, name = b.dataset.name, S = stampsOf(DB.entries), d = S[kind][name];
      var how = kind === "methods" ? "Brew or order a coffee made with " + name : kind === "drinks" ? "Have a " + name : kind === "origins" ? "Try a coffee from " + name : "Try a " + name.toLowerCase() + " process coffee";
      openSheet('<div style="display:flex;gap:14px;align-items:center"><div class="stamp' + (d ? "" : " no") + '" style="pointer-events:none">' + stampSVG((catalog(kind).filter(function (x) { return x[0] === name; })[0] || [0, "cup"])[1], !!d, -6) + '</div><div><h2 style="font-size:22px">' + esc(name) + "</h2><p style=\"margin:4px 0 0\">" + (d ? "Stamped on " + nice(d) + "." : esc(how) + ", then log it to earn this stamp.") + '</p></div></div><div class="two" style="margin-top:14px">' + (d ? "" : '<button class="btn y" data-act="go-log">+ Log a drink</button>') + '<button class="btn" data-act="close">Close</button></div>');
    }
    else if (a === "go-log") { closeSheet(); F = null; go("#log"); }
    else if (a === "close") closeSheet();
    else if (a === "export") {
      var blob = new Blob([JSON.stringify({ app: "brewscool", v: 1, exported: new Date().toISOString(), entries: DB.entries, syrups: DB.syrups }, null, 1)], { type: "application/json" }), url = URL.createObjectURL(blob), l = document.createElement("a");
      l.href = url; l.download = "brewscool-backup-" + today() + ".json"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000); toast("Backup file saved");
    }
    else if (a === "cel-pass" || a === "cel-done") { var c = $("#cel"); if (c) c.remove(); if (a === "cel-pass") go("#passport"); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var c = $("#cel"); if (c) c.remove(); closeSheet(); } });
  window.addEventListener("message", function (e) { if (e.origin !== location.origin) return; var d = e.data || {}; if (d.bcApp === "log") { F = null; PREFILL = d.prefill && d.prefill.name || null; go("#log"); } });
  window.addEventListener("hashchange", function () { if (/^#import=/.test(location.hash)) hashImport().then(route); else route(); });

  load(); hashImport().then(route);
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
})();
