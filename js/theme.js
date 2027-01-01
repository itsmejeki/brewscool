/* Brew's Cool colors: Crayon, Matcha, Pastel, Cinnamon, Romaxy, Midnight, and "Match my phone". Loaded first by the app and by the lessons. */
window.BC = window.BC || {};
(function (BC) {
  "use strict";
  var K = "ink,edge,sh,inkbg,card,paper,grid,line,crema,lighty,note,coral,peach,mint,sky,skyl,pink,rose,green,violet,teal,muted,dash,dim,dash2,star,star0,heart,rust,warn,scrim".split(",");
  var P = {
    honey: "#2A1E1A,#2A1E1A,#2A1E1A,#2A1E1A,#FFFBF4,#F8F3E9,#E8DFD0,#EDE3D6,#F2C75F,#F8E3AC,#FBF0D2,#E88A70,#F0C0B0,#C5DFD6,#BFD9E6,#D6E6EF,#EFCFDA,#EDB9CC,#A3D2B4,#D3C4EC,#24766F,#5C4B42,#B3A397,#6F5F55,#8E7D72,#A9502B,#D8CBBE,#B5412A,#83391F,#FADFD7,rgba(42,30,26,.5)",
    pastel: "#2F2740,#2F2740,#2F2740,#2F2740,#FFFFFF,#F7F4FA,#E7E1EF,#E7E1EF,#D5C8F0,#E9E1F8,#F1ECFB,#F3AFC2,#FAD6CA,#CFEADD,#CFE3F6,#DEEBF8,#F8D5E3,#F5C3D7,#BFE3CC,#DCD0F5,#5A4D92,#5D5470,#B0A6C2,#6B627D,#85799B,#93467E,#D5CCE2,#B23A5E,#7A3B70,#FBDDE4,rgba(47,39,64,.5)",
    cinnamon: "#33201A,#33201A,#33201A,#33201A,#FFF9EF,#F4EADC,#E2D3BE,#E9DAC5,#DDA377,#F0D5B5,#F6E5CD,#D67A58,#EBC3AB,#D5D2AE,#E5D6BA,#EDE2CB,#E6C0B4,#E3B29F,#C3C99A,#D9C3C0,#6A3F2C,#62493B,#B59F8B,#75604F,#8F7863,#9C4522,#DCC9B3,#A83A22,#7E3719,#F5D9CC,rgba(51,32,26,.5)",
    cotton: "#3A2633,#3A2633,#3A2633,#3A2633,#FFFBFB,#F8F1F2,#EBDDE1,#EFE1E5,#E9BFCC,#F4DDE4,#FAECF0,#DB91A9,#F2D6D0,#CBE0DF,#BCDAE5,#DBEAF0,#F1D1DB,#E6B5C5,#B8D5CC,#D5CBE3,#3E6B80,#604A5A,#BBA3AE,#76606C,#927A87,#98405F,#DECBD2,#B03A5C,#823452,#F7DBDF,rgba(58,38,51,.5)",
    notebook: "#1E2230,#1E2230,rgba(30;34;48;.16),#1E2230,#FFFFFF,#FAF9F3,#CFDDEE,#D9E0E8,#F9D65E,#FCF0B8,#FDF6D6,#F0837F,#F7CFC9,#A8DCCB,#A9C7EC,#D3E3F6,#F6C4BF,#F2A7A0,#BFE3C4,#CFC6EE,#2B5C9E,#4D5363,#A3ABBA,#616879,#7D8596,#C2691C,#D5D9E0,#D33A40,#A02C31,#FBDEDB,rgba(30;34;48;.5)",
    matcha: "#22301F,#22301F,rgba(34;48;31;.18),#22301F,#FFFFFF,#EEF4E6,#D5E5C8,#DCE8D2,#A9D18E,#DDEFC9,#EAF4D9,#7DBB87,#F2E3C4,#BFE0A8,#BFDCD6,#DCECE8,#F3DDD3,#E8BFB0,#B5D9B0,#DCDDB2,#34794C,#4C5B47,#A9BB9F,#5F6F59,#7F8F78,#9A5A17,#CFDCC6,#C7463F,#8A3A26,#F7DDD3,rgba(34;48;31;.5)",
    midnight: "#F2E7D9,#A08C7C,#1C1613,#5B4A41,#3A312D,#2C2522,#382F2B,#574A43,#875F30,#655036,#4D4131,#AE5640,#74493D,#375E58,#3A5A6D,#38515F,#6B4557,#704759,#3F6650,#5B4F78,#2A6862,#D3C3B4,#7D6B5F,#C0AF9F,#9A8778,#F0A97C,#66564C,#F2917A,#F0B08C,#74392F,rgba(16,12,10,.62)"
  };
  /* Honey is gone from the list (too close to Crayon); its colors stay only for lessons opened on their own. Anyone who had it gets Crayon */
  var N = BC.THEMES = { notebook: ["Crayon", "Sunny yellow, red, mint and blue"], matcha: ["Matcha", "Soft greens, calm and fresh"], pastel: ["Pastel", "Lavender and soft pink"], cinnamon: ["Cinnamon", "Caramel, cream and espresso"], cotton: ["Romaxy", "Dusty pink and quiet sky blue"], midnight: ["Midnight", "Dark, for night time"] };
  /* the style is the shape of things; the color is picked on its own, so they mix */
  BC.STYLES = { note: ["Notebook", "Lined paper, tape and sticky notes"], classic: ["Boxy", "The original, with rounded boxes"] };
  var css = "";
  Object.keys(P).forEach(function (t) { var o = {}; P[t].split(/,(?![^(]*\))/).forEach(function (v, i) { o[K[i]] = v.replace(/;/g, ","); }); P[t] = o; css += (t === "honey" ? ":root," : "") + 'html[data-theme="' + t + '"]{' + K.map(function (k) { return "--" + k + ":" + o[k]; }).join(";") + ";color-scheme:" + (t === "midnight" ? "dark" : "light") + "}\n"; });
  BC.PAL = P;
  css += ":root{--disp:'Bricolage Grotesque',system-ui,sans-serif;--body:'Instrument Sans',system-ui,-apple-system,sans-serif}html[data-sty=note]{--disp:Fredoka,Nunito,system-ui,sans-serif;--body:Nunito,system-ui,sans-serif;--rule:color-mix(in srgb,var(--sky) 38%,var(--paper));--margin:color-mix(in srgb,var(--coral) 55%,var(--paper))}html[data-sty=note][data-theme=notebook]{--rule:#D6E2F0;--margin:#EFA9A6}";
  css += ":root{--fs:1;--fh:1}html[data-text=\"2\"]{--fs:1.17;--fh:1.1}html[data-text=\"3\"]{--fs:1.36;--fh:1.2}";
  var s = document.createElement("style"); s.id = "theme-vars"; s.textContent = css; (document.head || document.documentElement).appendChild(s);
  var KEY = "brewscool:theme", mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : { matches: false };
  function read() { var o; try { o = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} o = o || {}; return { color: N[o.color] ? o.color : "notebook", auto: o.auto !== false, style: o.style === "note" || o.style === "classic" ? o.style : o.color === "notebook" ? "note" : "classic" }; }
  /* the lessons opened on their own (not inside the app) keep the original look */
  var alone = /\/learn\//.test(location.pathname) && !/[?&]app=1/.test(location.search);
  function now() { if (alone) return "honey"; var o = read(); return o.auto && mq.matches ? "midnight" : o.color; }
  function apply() { var t = now(); document.documentElement.setAttribute("data-theme", t); document.documentElement.setAttribute("data-sty", alone ? "classic" : read().style); var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "midnight" ? P[t].paper : P[t].crema); }
  /* new people start in Notebook; anyone with a journal already keeps the boxy look until they switch */
  function fresh() { try { localStorage.setItem(KEY, JSON.stringify({ color: "notebook", auto: true, style: "note" })); } catch (e) {} }
  try { if (!/\/learn\//.test(location.pathname) && !localStorage.getItem(KEY) && !localStorage.getItem("brewscool:v1")) fresh(); } catch (e) {}
  BC.theme = { read: read, now: now, set: function (o) { var c = read(); if (o.color) c.color = o.color; if (o.auto != null) c.auto = !!o.auto; if (o.style) c.style = o.style; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} apply(); }, dark: function () { return mq.matches; }, clear: function () { fresh(); apply(); } };
  /* text size: 1 normal, 2 large, 3 extra large */
  var TK = "brewscool:text";
  function size() { var n; try { n = +localStorage.getItem(TK); } catch (e) {} return n === 2 || n === 3 ? n : 1; }
  function sizeUp() { document.documentElement.setAttribute("data-text", alone ? 1 : size()); }
  BC.TEXT = ["", "Normal", "Large", "Extra large"];
  BC.text = { now: size, set: function (n) { try { localStorage.setItem(TK, n); } catch (e) {} sizeUp(); } };
  /* pictures (share cards, certificate) can't read page colors, so they get real ones; Midnight pictures use Crayon */
  BC.pal = function () { var t = now(); return P[t === "midnight" ? "notebook" : t]; };
  BC.solid = function (svg) { var p = BC.pal(); return svg.replace(/var\(--([a-z0-9]+)\)/g, function (m, k) { return p[k] || m; }); };
  apply(); sizeUp();
  if (mq.addEventListener) mq.addEventListener("change", apply); else if (mq.addListener) mq.addListener(apply);
  window.addEventListener("storage", function (e) { if (!e.key || e.key === KEY) apply(); if (!e.key || e.key === TK) sizeUp(); });
})(window.BC);
