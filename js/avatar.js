/* Brew's Cool characters: drawn people a user can pick and change. BC.avatar(options, size, label) returns an SVG */
(function (BC) {
  "use strict";
  const O = "#4A2A22", ST = `stroke="${O}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
  const SK = { a: ["#F6D3B3", "#E9B08E"], b: ["#EDB98F", "#DB9872"], c: ["#C98A5C", "#AE6E45"], d: ["#8D5836", "#744427"], e: ["#6B4028", "#53301D"] };
  const hex = (v, d) => /^#[0-9a-fA-F]{6}$/.test(v || "") ? v : d;
  const HAIR = ["cap", "curly", "long", "hijab", "side", "bald", "bun", "beanie", "braids", "short"];
  BC.SKINS = [["a", "Light"], ["b", "Light medium"], ["c", "Medium"], ["d", "Deep"], ["e", "Deepest"]].map(x => [x[0], SK[x[0]][0], x[1]]);
  BC.HAIR_COLORS = [["#2B1B17", "Black"], ["#6B432E", "Brown"], ["#A6552F", "Red brown"], ["#E3B65B", "Blond"], ["#B9B3AC", "Gray"], ["#3A3D4D", "Navy"], ["#0F7F78", "Teal"], ["#F07A5F", "Coral"]];
  BC.TOP_COLORS = [["#E99A9A", "Pink"], ["#F07A5F", "Coral"], ["#FFC63D", "Yellow"], ["#8FD3A8", "Green"], ["#A9DBF2", "Light blue"], ["#5C7FA8", "Blue"], ["#CDB8F0", "Purple"], ["#3F5552", "Dark green"]];
  BC.EXTRAS = [["glasses", "Glasses"], ["phones", "Headphones"], ["beard", "Beard"], ["earrings", "Earrings"], ["apron", "Apron"], ["cup", "Coffee cup"]];
  BC.CHARACTERS = [
    ["Cap and headphones", { skin: "b", hair: "cap", hc: "#3A3D4D", top: "#E99A9A", eyes: "closed", mouth: "smile", ex: ["glasses", "phones"], bg: "#FFE08A" }],
    ["Curly hair and earrings", { skin: "d", hair: "curly", hc: "#2B1B17", top: "#FFC63D", eyes: "open", mouth: "side", ex: ["earrings"], bg: "#A9DBF2" }],
    ["Long hair", { skin: "a", hair: "long", hc: "#A6552F", top: "#8FD3A8", eyes: "open", mouth: "calm", ex: [], bg: "#F9B6A4" }],
    ["Hijab", { skin: "c", hair: "hijab", hc: "#0F7F78", top: "#CDB8F0", eyes: "closed", mouth: "smile", ex: [], bg: "#FFE08A" }],
    ["Short hair and collar", { skin: "a", hair: "side", hc: "#B9B3AC", top: "#5C7FA8", eyes: "open", mouth: "calm", ex: ["glasses", "collar"], bg: "#B9E3D8" }],
    ["Beard", { skin: "e", hair: "bald", hc: "#2B1B17", top: "#F07A5F", eyes: "closed", mouth: "smile", ex: ["beard"], bg: "#CDB8F0" }],
    ["Bun and a coffee cup", { skin: "b", hair: "bun", hc: "#2B1B17", top: "#A9DBF2", eyes: "closed", mouth: "smile", ex: ["cup"], bg: "#F7C6DA" }],
    ["Beanie", { skin: "c", hair: "beanie", hc: "#F07A5F", top: "#3F5552", eyes: "open", mouth: "side", ex: [], bg: "#FFFBF4" }],
    ["Braids and earrings", { skin: "e", hair: "braids", hc: "#2B1B17", top: "#F7AFCB", eyes: "closed", mouth: "smile", ex: ["earrings"], bg: "#8FD3A8" }]
  ];
  BC.avatar = function (o, size, label) {
    o = o || BC.CHARACTERS[7][1];
    const [s, sh] = SK[o.skin] || SK.b, hair = HAIR.includes(o.hair) ? o.hair : "short", hc = hex(o.hc, "#2B1B17"), top = hex(o.top, "#A9DBF2"), bg = o.bg === "transparent" ? "transparent" : hex(o.bg, "#FFE08A"), st = ST, ex = Array.isArray(o.ex) ? o.ex : [], has = k => ex.includes(k);
    let B = "", F = "", hood = "", neck = "", x = "";
    const c = (X, Y, r, line) => `<circle cx="${X}" cy="${Y}" r="${r}" fill="${hc}" ${line ? st : ""}/>`;
    if (hair === "long") B += `<path d="M29 56 C24 16 96 16 91 56 L96 96 C86 102 76 98 75 90 H45 C44 98 34 102 24 96Z" fill="${hc}" ${st}/>`;
    if (hair === "braids") { B += `<path d="M30 56 C26 16 94 16 90 56 V70 H30Z" fill="${hc}" ${st}/>`; for (const X of [27, 93]) for (const Y of [66, 78, 90, 102]) B += c(X, Y, 7.5, 1); }
    if (hair === "curly") { for (const q of [[30,58,11],[27,43,12],[34,29,12],[48,20,12],[63,17,12],[78,22,12],[89,33,12],[93,47,12],[90,60,11]]) B += c(q[0], q[1], q[2], 1); B += `<path d="M30 60 C28 26 92 26 90 60Z" fill="${hc}"/>`; }
    if (hair === "bun") B += c(60, 14, 12, 1);
    if (hair === "hijab") B += `<path d="M24 62 C20 12 100 12 96 62 C98 84 92 104 60 108 C28 104 22 84 24 62Z" fill="${hc}" ${st}/>`;
    const body = `<path d="M12 124 C12 98 32 92 48 90 H72 C88 92 108 98 108 124Z" fill="${top}" ${st}/>`;
    if (hair !== "hijab" || has("apron")) neck = `<path d="M50 76 V90 C50 103 70 103 70 90 V76Z" fill="${s}" ${st}/><path d="M51.2 84 C55 88.500 65 88.500 68.800 84 V79 H51.200Z" fill="${sh}"/>`;
    if (has("apron")) hood = `<path d="M48 88 C46 107 74 107 72 88" fill="none" ${st}/><path d="M42 97 L46 112 M78 97 L74 112" fill="none" stroke="${O}" stroke-width="7"/><path d="M42 97 L46 112 M78 97 L74 112" fill="none" stroke="#0F7F78" stroke-width="3.400"/><path d="M41 111 H79 V126 H41Z" fill="#0F7F78" ${st}/>`;
    else if (has("collar")) hood = `<path d="M48 88 L60 106 L51 113 L40 93Z M72 88 L60 106 L69 113 L80 93Z" fill="#FFFBF4" ${st}/>`;
    else if (hair !== "hijab") hood = `<path d="M48 86 C46 107 74 107 72 86 C80 89 84 94 82 99 C78 114 42 114 38 99 C36 94 40 89 48 86Z" fill="${top}" ${st}/><path d="M53 111 V121 M67 111 V121" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`;
    const ears = hair === "hijab" || hair === "long" ? "" : [34, 86].map(X => `<circle cx="${X}" cy="58" r="7" fill="${s}" ${st}/>`).join("");
    const face = `<path d="M35 48 C35 26 85 26 85 48 V58 C85 77 72 86 60 86 C48 86 35 77 35 58Z" fill="${s}" ${st}/>`;
    if (hair === "short") F += `<path d="M33 53 C27 24 48 16 63 17 C82 18 92 30 87 53 C85 46 83 41 79 37 C67 42 50 41 42 35 C37 41 35 47 33 53Z" fill="${hc}" ${st}/>`;
    if (hair === "side") F += `<path d="M33 54 C27 26 44 14 64 15 C84 16 93 32 87 54 C85 44 80 38 72 33 C62 42 46 43 38 43 C35 46 34 50 33 54Z" fill="${hc}" ${st}/>`;
    if (hair === "cap") F += `<path d="M34 46 C32 20 50 13 62 13 C78 13 90 24 87 46 C72 39 50 38 34 46Z" fill="${hc}" ${st}/><path d="M36 45 C24 42 14 46 14 51 C22 55 36 50 58 41Z" fill="${hc}" ${st}/><path d="M83 46 V55 L87 52 V46Z" fill="#3B2A26"/>`;
    if (hair === "beanie") F += `<path d="M33 42 C31 14 48 9 60 9 C72 9 89 14 87 42Z" fill="${hc}" ${st}/><path d="M31 36 H89 V47 H31Z" rx="4" fill="${hc}" ${st}/><path d="M41 37 V46 M50 37 V46 M60 37 V46 M70 37 V46 M79 37 V46" fill="none" ${st} stroke-width="1.6"/>`;
    if (hair === "long" || hair === "bun" || hair === "braids") F += `<path d="M34 54 C30 26 46 18 60 18 C74 18 90 26 86 54 C83 42 74 35 60 31 C46 35 37 42 34 54Z" fill="${hc}" ${st}/>`;
    if (hair === "curly") { for (const q of [[42,34,8],[54,30,8],[67,30,8],[79,35,8]]) F += c(q[0], q[1], q[2]); F += `<path d="M35 40 C40 45 47 42 48 37 C53 41 59 40 61 36 C66 41 72 39 74 36 C77 41 82 43 86 40" fill="none" ${st}/>`; }
    if (hair === "hijab") F += `<path d="M35 52 C35 26 85 26 85 52 C82 40 74 33 60 33 C46 33 38 40 35 52Z" fill="${hc}" ${st}/><path d="M37 70 C44 90 62 93 85 64 C92 90 78 109 56 107 C44 106 36 96 35 84" fill="${hc}" ${st}/>`;
    const beard = has("beard") ? `<path d="M35.5 57 C40 66 48 67 60 66 C72 67 80 66 84.5 57 C86 78 72 88 60 88 C48 88 34 78 35.5 57Z" fill="${/cap|beanie|hijab/.test(hair) ? "#2B1B17" : hc}" ${st}/>` : "";
    const e = `<path d="M42 47 C45 44 50 44 53 46 M67 46 C70 44 75 44 78 47" fill="none" stroke="${o.skin === "e" ? "#241713" : "#3B2A26"}" stroke-width="2.8" stroke-linecap="round"/>` +
      (o.eyes === "closed" ? `<path d="M43 57 C45 53 51 53 53 57 M67 57 C69 53 75 53 77 57" fill="none" ${st}/>` : `<circle cx="48" cy="56" r="3" fill="${O}"/><circle cx="72" cy="56" r="3" fill="${O}"/><circle cx="49" cy="55" r="1" fill="#fff"/><circle cx="73" cy="55" r="1" fill="#fff"/>`) +
      `<ellipse cx="42" cy="65" rx="5" ry="3.4" fill="#F07A5F" opacity=".35"/><ellipse cx="78" cy="65" rx="5" ry="3.4" fill="#F07A5F" opacity=".35"/><path d="M60 57 C58 61 57 64 61 64.5" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`;
    const m = `<path d="${o.mouth === "calm" ? "M55 73 H65" : o.mouth === "side" ? "M55 74 C60 75 64 74 67 71" : "M53 72 C57 76 64 76 68 72"}" fill="none" stroke="${has("beard") ? "#FFFBF4" : O}" stroke-width="2.4" stroke-linecap="round"/>`;
    if (has("glasses")) x += `<g fill="#fff" fill-opacity=".25" stroke="${O}" stroke-width="2.2"><circle cx="48" cy="56" r="9.5"/><circle cx="72" cy="56" r="9.5"/><path d="M57.500 55 C59 53 61 53 62.500 55" fill="none"/></g>`;
    if (has("earrings") && hair !== "hijab") x += `<circle cx="34" cy="70" r="3.6" fill="#FFC63D" ${st} /><circle cx="86" cy="70" r="3.6" fill="#FFC63D" ${st}/>`;
    if (has("phones")) { const t = ({ cap: 10, beanie: 6, bun: 16, curly: 8, hijab: 18 }[hair] || 14) - 6, band = `M31 54 C27 ${t} 93 ${t} 89 54`; x += `<path d="${band}" fill="none" stroke="${O}" stroke-width="8.500" stroke-linecap="round"/><path d="${band}" fill="none" stroke="#4E6864" stroke-width="4" stroke-linecap="round"/><rect x="23" y="45" width="15" height="25" rx="7.500" fill="#4E6864" ${st}/><rect x="82" y="45" width="15" height="25" rx="7.500" fill="#4E6864" ${st}/><path d="M28 51 V63 M92 51 V63" stroke="#8FB0AA" stroke-width="2.400" stroke-linecap="round"/>`; }
    if (has("cup")) {
      x += `<path d="M22 126 C22 115 30 107 39 104 L46 116 C42 119 40 122 40 126Z M98 126 C98 115 90 107 81 104 L74 116 C78 119 80 122 80 126Z" fill="${top}" ${st}/>`;
      x += `<path d="M47 95 H73 L70.500 124 H49.500Z" fill="#FFFBF4" ${st}/><path d="M48 102 H72 L70.900 115 H49.100Z" fill="#C98A4B" ${st} stroke-width="1.800"/><path d="M45.500 90 H74.500 V95.500 H45.500Z" fill="#FFFBF4" ${st}/>`;
      for (const a of [1, -1]) { const t = v => a === 1 ? v : 120 - v; x += `<path d="M${t(39)} 104 C${t(41)} 100 ${t(46)} 99 ${t(50)} 101 C${t(55)} 102 ${t(57)} 104 ${t(55)} 106.500 C${t(58)} 107.500 ${t(58)} 111 ${t(55)} 112 C${t(57)} 114 ${t(55)} 117 ${t(52)} 117 C${t(49)} 118.500 ${t(46)} 118 ${t(44)} 115Z" fill="${s}" ${st}/><path d="M${t(50)} 106.500 H${t(55)} M${t(50)} 112 H${t(55)}" fill="none" stroke="${O}" stroke-width="1.800" stroke-linecap="round"/>`; }
    }
    return `<svg width="${size || 120}" height="${size || 120}" viewBox="0 0 120 120" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} style="display:block;background:${bg}">` + B + body + neck + hood + ears + face + beard + e + m + F + x + "</svg>";
  };
  /* ---------- the character maker (v: 2): every part is its own choice. Characters made before it keep the drawing above ---------- */
  Object.assign(SK, { f: ["#FBE3CF", "#F0BFA0"], g: ["#DDA273", "#C58558"], h: ["#AB7146", "#925B34"], i: ["#54321F", "#3F2416"] });
  BC.SKINS2 = [["f", "Fair"], ["a", "Light"], ["b", "Light medium"], ["g", "Golden"], ["c", "Medium"], ["h", "Tan"], ["d", "Deep"], ["e", "Deeper"], ["i", "Deepest"]].map(x => [x[0], SK[x[0]][0], x[1]]);
  BC.HAIR_COLORS2 = [["#2B1B17", "Black"], ["#4A2C1E", "Dark brown"], ["#6B432E", "Brown"], ["#A6552F", "Red brown"], ["#D9793B", "Ginger"], ["#E3B65B", "Blond"], ["#B9B3AC", "Gray"], ["#F3EEE6", "White"], ["#0F7F78", "Teal"], ["#F07A5F", "Coral"], ["#F2A0BE", "Pink"], ["#8E77C9", "Purple"]];
  BC.HAT_COLORS = [["#3A3D4D", "Navy"], ["#2B1B17", "Black"], ["#F07A5F", "Coral"], ["#FFC63D", "Yellow"], ["#0F7F78", "Teal"], ["#8FD3A8", "Green"], ["#A9DBF2", "Light blue"], ["#CDB8F0", "Purple"], ["#F2A0BE", "Pink"], ["#FFFBF4", "Cream"]];
  BC.TOP_COLORS2 = BC.TOP_COLORS.concat([["#2B2A33", "Black"], ["#FFFBF4", "Cream"]]);
  BC.BGS = [["#FFE08A", "Yellow"], ["#F9B6A4", "Peach"], ["#F7C6DA", "Pink"], ["#CDB8F0", "Purple"], ["#A9DBF2", "Blue"], ["#B9E3D8", "Mint"], ["#8FD3A8", "Green"], ["#FFFBF4", "Cream"]];
  BC.PARTS = {
    hair: [["bald", "Bald"], ["buzz", "Buzz cut"], ["short", "Short"], ["side", "Side part"], ["quiff", "Swept up"], ["spiky", "Spiky"], ["coils", "Short coils"], ["afro", "Afro"], ["curly", "Curly"], ["bob", "Bob"], ["bangs", "Bangs"], ["long", "Long"], ["wavy", "Wavy"], ["pony", "Ponytail"], ["bun", "Bun"], ["braids", "Braids"], ["locs", "Locs"]],
    hat: [["none", "No hat"], ["cap", "Cap"], ["beanie", "Beanie"], ["bucket", "Bucket hat"], ["beret", "Beret"], ["wrap", "Head wrap"], ["hijab", "Hijab"], ["siopao", "Siopao beanie"]],
    eyes: [["open", "Open"], ["closed", "Happy"], ["wink", "Wink"], ["sleepy", "Sleepy"], ["lash", "Lashes"]],
    brow: [["soft", "Soft"], ["bold", "Bold"], ["up", "Raised"], ["flat", "Straight"]],
    mouth: [["smile", "Smile"], ["grin", "Big grin"], ["side", "Smirk"], ["calm", "Calm"], ["wow", "Wow"]],
    fac: [["none", "None"], ["stubble", "Stubble"], ["mustache", "Mustache"], ["goatee", "Goatee"], ["full", "Full beard"]],
    cl: [["hoodie", "Hoodie"], ["tee", "T-shirt"], ["stripe", "Striped tee"], ["collar", "Collared shirt"], ["turtle", "Turtleneck"], ["barista", "Barista apron"]],
    gl: [["none", "None"], ["round", "Round"], ["square", "Square"], ["sun", "Sunglasses"]],
    ear: [["none", "None"], ["studs", "Studs"], ["hoops", "Hoops"]]
  };
  BC.EXTRAS2 = [["phones", "Headphones"], ["cup", "Coffee cup"], ["freckles", "Freckles"]];
  /* comes with the installed app; anyone can try these on */
  BC.APPSET = [["cl", "barista"], ["hat", "siopao"], ["ex", "buddy"], ["bg", "cafe"]];
  BC.appOnly = o => o && o.v === 2 ? BC.APPSET.filter(x => x[0] === "ex" ? (o.ex || []).includes(x[1]) : o[x[0]] === x[1]) : [];
  BC.appStrip = function (o, was) { was = was && BC.appStrip(was) || {}; o = JSON.parse(JSON.stringify(o)); for (const x of BC.appOnly(o)) { if (x[0] === "ex") o.ex = o.ex.filter(k => k !== x[1]); else o[x[0]] = was[x[0]] || { cl: "hoodie", hat: "none", bg: "#FFE08A" }[x[0]]; } return o; };
  /* the first, plain apron is no longer offered; anyone already wearing it keeps it */
  const pick = (k, v) => k === "cl" && v === "apron" || BC.PARTS[k].some(x => x[0] === v) ? v : BC.PARTS[k][0][0];
  /* an older character, with its parts pulled apart so each one can be changed */
  BC.avatar2 = function (o) {
    o = JSON.parse(JSON.stringify(o || BC.CHARACTERS[0][1])); if (o.v === 2) return o;
    const ex = Array.isArray(o.ex) ? o.ex : [], hat = /^(cap|beanie|hijab)$/.test(o.hair) ? o.hair : "none";
    return { v: 2, skin: o.skin, hair: hat === "none" ? o.hair : "buzz", hc: hat === "none" ? o.hc : "#2B1B17", hat, hatc: hat === "none" ? "#3A3D4D" : o.hc, eyes: o.eyes, brow: "soft", mouth: o.mouth, fac: ex.includes("beard") ? "full" : "none", cl: ex.includes("apron") ? "apron" : ex.includes("collar") ? "collar" : "hoodie", top: o.top, gl: ex.includes("glasses") ? "round" : "none", ear: ex.includes("earrings") ? "studs" : "none", ex: ex.filter(x => /^(phones|cup)$/.test(x)), bg: o.bg };
  };
  BC.avatarRandom = function () {
    const free = (k, L) => L.filter(x => !BC.APPSET.some(y => y[0] === k && y[1] === x[0])), r = L => L[Math.floor(Math.random() * L.length)][0], q = n => Math.random() < n, P = BC.PARTS, o = { v: 2, skin: r(BC.SKINS2), hair: r(P.hair), hc: r(q(.75) ? BC.HAIR_COLORS2.slice(0, 7) : BC.HAIR_COLORS2), hat: q(.35) ? r(free("hat", P.hat).slice(1)) : "none", hatc: r(BC.HAT_COLORS), eyes: r(P.eyes), brow: r(P.brow), mouth: r(P.mouth), fac: q(.25) ? r(P.fac.slice(1)) : "none", cl: r(free("cl", P.cl)), top: r(BC.TOP_COLORS2), gl: q(.35) ? r(P.gl.slice(1)) : "none", ear: q(.35) ? r(P.ear.slice(1)) : "none", ex: BC.EXTRAS2.map(x => x[0]).filter(() => q(.22)), bg: r(BC.BGS) };
    return o;
  };
  const first = BC.avatar;
  function maker(o, size, label) {
    const st = ST, ex = Array.isArray(o.ex) ? o.ex : [], has = k => ex.includes(k), [s, sh] = SK[o.skin] || SK.b, K = /[dei]/.test(o.skin) ? "#1F100B" : O;
    const hair = pick("hair", o.hair), hat = pick("hat", o.hat), hc = hex(o.hc, "#2B1B17"), hatc = hex(o.hatc, "#3A3D4D"), top = hex(o.top, "#A9DBF2"), shop = o.bg === "cafe", bg = o.bg === "transparent" ? "transparent" : shop ? "#F3D9B1" : hex(o.bg, "#FFE08A"), cl = pick("cl", o.cl), fac = pick("fac", o.fac), gl = pick("gl", o.gl), ear = pick("ear", o.ear), eyes = pick("eyes", o.eyes), mouth = pick("mouth", o.mouth), brow = pick("brow", o.brow);
    const P = (d, f, w) => `<path d="${d}" fill="${f}" ${st}${w ? ` style="stroke-width:${w}"` : ""}/>`, L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c || O}" stroke-width="${w || 2.4}" stroke-linecap="round" stroke-linejoin="round"/>`, C = (X, Y, r, f, line) => `<circle cx="${X}" cy="${Y}" r="${r}" fill="${f}" ${line ? st : ""}/>`;
    /* hair: B sits behind the head, F in front */
    let B = "", F = "", H = "";
    const part = "M34 54 C30 26 46 18 60 18 C74 18 90 26 86 54 C83 42 74 35 60 31 C46 35 37 42 34 54Z", back = "M34 53 C30 26 46 18 60 18 C74 18 90 26 86 53 C83 41 74 33 60 33 C46 33 37 41 34 53Z";
    if (hair === "buzz") F = P("M35 51 C33 23 87 23 85 51 C83 42 80 38 74 37 H46 C40 38 37 42 35 51Z", hc);
    if (hair === "short") F = P("M33 53 C27 24 48 16 63 17 C82 18 92 30 87 53 C85 46 83 41 79 37 C67 42 50 41 42 35 C37 41 35 47 33 53Z", hc);
    if (hair === "side") F = P("M33 54 C27 26 44 14 64 15 C84 16 93 32 87 54 C85 44 80 38 72 33 C62 42 46 43 38 43 C35 46 34 50 33 54Z", hc);
    if (hair === "quiff") F = P("M34 53 C30 40 32 32 37 28 C36 14 58 5 78 11 C92 15 92 34 86 53 C85 45 82 41 78 38 C66 39 52 38 45 34 C39 39 36 45 34 53Z", hc) + L("M46 27 C54 20 64 18 74 20", O, 1.8);
    if (hair === "spiky") F = P("M34 53 L30 35 L38 36 L37 21 L48 26 L54 11 L63 23 L75 12 L77 26 L89 22 L84 35 L91 38 L86 53 C84 46 81 41 78 39 C66 42 52 42 42 39 C38 42 36 47 34 53Z", hc);
    if (hair === "coils") { for (const q of [[37,45,6],[37,35,7],[43,27,7.5],[52,22,8],[62,21,8],[72,24,8],[80,31,7.5],[84,40,6.5],[84,47,5]]) F += C(q[0], q[1], q[2], hc, 1); F += `<path d="M38 42 C40 27 80 27 82 42 C74 36 46 36 38 42Z" fill="${hc}"/>` + L("M39 43 C43 40 45 39 48 40 C52 36 56 39 60 37 C64 39 68 36 72 40 C75 39 78 40 81 43", O, 2); }
    if (hair === "afro") { for (const q of [[30,62,9],[23,50,11],[23,36,12],[31,25,12],[44,17,12],[60,14.5,12],[76,17,12],[89,25,12],[97,36,12],[97,50,11],[90,62,9]]) B += C(q[0], q[1], q[2], hc, 1); B += `<ellipse cx="60" cy="42" rx="36" ry="30" fill="${hc}"/>`; F = `<path d="M34 52 C30 24 90 24 86 52 C83 42 76 36 60 36 C44 36 37 42 34 52Z" fill="${hc}"/>` + L("M35 51 C38 41 46 36 60 36 C74 36 82 41 85 51", O, 2); }
    if (hair === "curly") { for (const q of [[30,58,11],[27,43,12],[34,29,12],[48,20,12],[63,17,12],[78,22,12],[89,33,12],[93,47,12],[90,60,11]]) B += C(q[0], q[1], q[2], hc, 1); B += `<path d="M30 60 C28 26 92 26 90 60Z" fill="${hc}"/>`; for (const q of [[42,34,8],[54,30,8],[67,30,8],[79,35,8]]) F += C(q[0], q[1], q[2], hc); F += L("M35 40 C40 45 47 42 48 37 C53 41 59 40 61 36 C66 41 72 39 74 36 C77 41 82 43 86 40"); }
    if (hair === "bob") { B = P("M29 54 C25 13 95 13 91 54 L93 78 C93 86 82 87 78 82 H42 C38 87 27 86 27 78Z", hc); F = P(part, hc); }
    if (hair === "bangs") { B = P("M29 56 C24 14 96 14 91 56 L94 92 C86 98 76 95 75 88 H45 C44 95 34 98 26 92Z", hc); F = P("M34 56 C29 25 46 17 60 17 C74 17 91 25 86 56 C85 51 84 48 82 46 C68 49 52 49 38 46 C36 48 35 51 34 56Z", hc) + L("M52 37 V45 M62 35 V45 M72 38 V45", O, 1.7); }
    if (hair === "long") { B = P("M29 56 C24 16 96 16 91 56 L96 96 C86 102 76 98 75 90 H45 C44 98 34 102 24 96Z", hc); F = P(part, hc); }
    if (hair === "wavy") { B = P("M29 54 C22 13 98 13 91 54 C100 60 90 67 98 75 C102 83 93 86 95 94 C88 102 77 98 76 89 H44 C43 98 32 102 25 94 C27 86 18 83 22 75 C30 67 20 60 29 54Z", hc); F = P("M34 55 C28 26 46 16 63 17 C80 18 91 28 86 55 C85 44 79 36 70 29 C63 42 45 41 34 55Z", hc); }
    if (hair === "pony") { B = P("M80 27 C101 17 113 36 107 57 C104 71 98 76 91 80 C93 66 91 52 82 43Z", hc); F = P(back, hc) + C(87, 32, 4.5, "#F07A5F", 1); }
    if (hair === "bun") { B = C(60, 14, 12, hc, 1); F = P(back, hc); }
    if (hair === "braids") { B = P("M30 56 C26 16 94 16 90 56 V70 H30Z", hc); for (const X of [27, 93]) for (const Y of [66, 78, 90, 102]) B += C(X, Y, 7.5, hc, 1); F = P(part, hc); }
    if (hair === "locs") { const S = [[33,34,24,90],[38,34,33,97],[87,34,96,90],[82,34,87,97],[30,40,18,78],[90,40,102,78]]; for (const q of S) B += L(`M${q[0]} ${q[1]} L${q[2]} ${q[3]}`, O, 11.5) + L(`M${q[0]} ${q[1]} L${q[2]} ${q[3]}`, hc, 7); F = P("M33 54 C27 24 46 15 60 15 C74 15 93 24 87 54 C84 43 76 36 60 33 C44 36 36 43 33 54Z", hc) + L("M60 16 V32 M48 19 C46 25 43 31 41 37 M72 19 C74 25 77 31 79 37", O, 1.8); }
    /* hats: hair above the hat line is cut away, the rest shows underneath */
    if (hat === "hijab") { B = P("M24 62 C20 12 100 12 96 62 C98 84 92 104 60 108 C28 104 22 84 24 62Z", hatc); F = ""; H = P("M35 52 C35 26 85 26 85 52 C82 40 74 33 60 33 C46 33 38 40 35 52Z", hatc) + P("M37 70 C44 90 62 93 85 64 C92 90 78 109 56 107 C44 106 36 96 35 84", hatc); }
    else if (hat !== "none") {
      const cut = (t, y) => t ? `<svg x="0" y="${y}" width="120" height="${120 - y}" viewBox="0 ${y} 120 ${120 - y}">${t}</svg>` : "";
      const low = { curly: [[29,54,9.5],[28,66,10.5],[91,54,9.5],[92,66,10.5]], afro: [[28,53,10.5],[23,64,11],[29,76,10.5],[92,53,10.5],[97,64,11],[91,76,10.5]] }[hair];
      if (low) B = low.map(q => C(q[0], q[1], q[2], hc, 1)).join(""); else if (hair === "pony") B = P("M84 48 C104 43 112 56 107 70 C104 80 98 86 91 90 C94 76 92 62 84 54Z", hc); else if (hair === "locs") B = [[36,48,25,90],[38,48,34,97],[84,48,95,90],[82,48,86,97]].map(q => L(`M${q[0]} ${q[1]} L${q[2]} ${q[3]}`, O, 11.5) + L(`M${q[0]} ${q[1]} L${q[2]} ${q[3]}`, hc, 7)).join(""); else B = hair === "bun" ? "" : cut(B, 38); F = cut(F, 40);
      if (hat === "cap") H = P("M33 47 C30 19 49 12 62 12 C79 12 91 23 88 47 C73 39 50 38 33 47Z", hatc) + P("M36 45 C24 42 14 46 14 51 C22 55 36 50 58 41Z", hatc) + C(62, 12.5, 2.4, hatc, 1);
      if (hat === "beanie") H = P("M32 42 C30 13 48 8 60 8 C72 8 90 13 88 42Z", hatc) + P("M30 36 H90 V47 H30Z", hatc) + L("M41 37 V46 M50 37 V46 M60 37 V46 M70 37 V46 M79 37 V46", O, 1.6);
      if (hat === "bucket") H = P("M36 34 C37 17 44 11 60 11 C76 11 83 17 84 34Z", hatc) + P("M36 32 H84 C89 38 96 43 100 49 C78 42 42 42 20 49 C24 43 31 38 36 32Z", hatc) + L("M37 32 H83", O, 1.8);
      if (hat === "siopao") H = `<g transform="translate(0 4.500) scale(1 .9)">` + P("M60 9 C59 5 60 3 61 1", "none") + `<g ${st} style="stroke-width:1.8"><path d="M61 5 C52 -3 46 1 47 6 C51 10 57 9 61 5Z" fill="#EF4450"/><path d="M61 5 C70 -3 76 1 75 6 C71 10 65 9 61 5Z" fill="#EF4450"/></g>` + P("M31 45 C25 24 44 13 52 10 C55 7 58 11 60 9 C62 11 65 7 68 10 C76 13 95 24 89 45 C74 39 46 39 31 45Z", "#FFFDF9") + L("M52 12 C51 16 49 19 46 21 M60 12 V19 M68 12 C69 16 71 19 74 21", O, 2) + C(49, 30, 2.2, O) + C(71, 30, 2.2, O) + L("M56 32 C57 34.500 59.500 34.500 60 32 C60.500 34.500 63 34.500 64 32", O, 1.9) + "</g>";
      if (hat === "beret") H = P("M34 40 C14 34 22 12 58 11 C92 10 106 26 88 40 C72 35 50 35 34 40Z", hatc) + L("M60 11 C60 8 61 6 63 5", O, 3);
      if (hat === "wrap") H = P("M33 47 C29 18 46 11 60 11 C74 11 91 18 87 47 C80 38 70 34 60 34 C50 34 40 38 33 47Z", hatc) + C(60, 13, 9, hatc, 1) + L("M39 34 C46 26 54 23 60 22 M81 34 C74 26 66 23 60 22 M56 11 C58 14 62 15 65 13", O, 1.8);
    }
    /* clothes */
    const wrap = hat === "hijab"; let N = "", D = "";
    const body = P("M12 124 C12 98 32 92 48 90 H72 C88 92 108 98 108 124Z", cl === "apron" ? top : top);
    if (!wrap || cl === "apron" || cl === "barista") N = P("M50 76 V90 C50 103 70 103 70 90 V76Z", s) + `<path d="M51.2 84 C55 88.5 65 88.5 68.8 84 V79 H51.2Z" fill="${sh}"/>`;
    if (cl === "stripe") { D = L("M23 106.500 C44 113 76 113 97 106.500 M18 116.500 C44 122.500 76 122.500 102 116.500", "#FFFBF4", 3.6); }
    if (cl === "tee" || cl === "stripe") D += wrap ? "" : L("M47 90 C46 108 74 108 73 90");
    if (cl === "collar") D = (wrap ? "" : P("M48 88 L60 106 L51 113 L40 93Z M72 88 L60 106 L69 113 L80 93Z", "#FFFBF4")) + L("M60 108 V124", O, 2) + C(63.5, 117, 1.4, O);
    if (cl === "turtle" && !wrap) D = P("M46 84 C52 89 68 89 74 84 C76 90 76 95 74 99 C66 104 54 104 46 99 C44 95 44 90 46 84Z", top) + L("M53 89 V100 M60 90 V101.5 M67 89 V100", O, 1.5);
    if (cl === "hoodie" && !wrap) D = P("M48 86 C46 107 74 107 72 86 C80 89 84 94 82 99 C78 114 42 114 38 99 C36 94 40 89 48 86Z", top) + L("M53 111 V121 M67 111 V121", O, 2);
    if (cl === "apron") D = L("M48 88 C46 107 74 107 72 88") + L("M42 97 L46 112 M78 97 L74 112", O, 7) + L("M42 97 L46 112 M78 97 L74 112", "#0F7F78", 3.4) + P("M41 111 H79 V126 H41Z", "#0F7F78");
    if (cl === "barista") {
      const raw = String(o.nm || "").trim().slice(0, 10), nm = raw.replace(/[&<>"]/g, z => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]), fs = Math.min(7.2, 50 / Math.max(1, raw.length)), cy = nm ? 113 : 104;
      D = L("M48 88 C46 107 74 107 72 88") + L("M41 92 L43 101 M79 92 L77 101", O, 7.4) + L("M41 92 L43 101 M79 92 L77 101", "#B9713F", 3.8) + P("M36 97.500 H84 L87 126 H33Z", "#4F7196") + `<path d="M39 100.200 H81" stroke="#E9D3A6" stroke-width="1" stroke-dasharray="2.4 1.8"/>` + C(43.5, 100, 1.5, "#FFC63D") + C(76.5, 100, 1.5, "#FFC63D");
      if (nm) D += `<g transform="translate(0 ${wrap ? 8.5 : 0})"><rect x="41" y="102.500" width="38" height="8.600" rx="2.400" fill="#FFFBF4" stroke="${O}" stroke-width="1.400"/><text x="60" y="109.200" text-anchor="middle" font-family="'Instrument Sans',system-ui,sans-serif" font-weight="700" font-size="${fs.toFixed(1)}" fill="${O}">${nm}</text></g>`;
      if (!nm || !wrap) D += `<path transform="translate(0 ${cy - 110 + (wrap ? 8 : 0)})" d="M54 110.500 H65 V113.500 C65 117 62.500 118.500 59.500 118.500 C56.500 118.500 54 117 54 113.500Z M65 111.500 C69 111.200 69 115.700 64.500 115.700" fill="#FFFBF4" stroke="${O}" stroke-width="1.500" stroke-linejoin="round"/>`;
    }
    /* face */
    const ears = wrap || hair === "long" || hair === "wavy" || hair === "bob" || hair === "bangs" ? "" : [34, 86].map(X => C(X, 58, 7, s, 1)).join(""), head = P("M35 48 C35 26 85 26 85 48 V58 C85 77 72 86 60 86 C48 86 35 77 35 58Z", s);
    const bc = hc === "#F3EEE6" ? "#DAD2C7" : hc; let X = "", bd = "";
    if (fac === "full") bd = P("M35.5 57 C40 66 48 67 60 66 C72 67 80 66 84.5 57 C86 78 72 88 60 88 C48 88 34 78 35.5 57Z", bc);
    if (fac === "stubble") bd = `<path d="M36 60 C42 68 50 68 60 67 C70 68 78 68 84 60 C84 77 71 85 60 85 C49 85 36 77 36 60Z" fill="${bc}" opacity=".28"/>`;
    if (fac === "goatee") bd = P("M52 68 C56 66 64 66 68 68 C71 78 68 88 60 88 C52 88 49 78 52 68Z", bc, 2);
    const bw = brow === "bold" ? 4.4 : 2.8, by = brow === "up" ? "M42 44 C45 39.500 50 39.500 53 42 M67 42 C70 39.500 75 39.500 78 44" : brow === "flat" ? "M42 45.500 H53 M67 45.500 H78" : "M42 47 C45 44 50 44 53 46 M67 46 C70 44 75 44 78 47";
    const ey = (x, k) => k === "closed" ? L(`M${x - 5} 57 C${x - 3} 53 ${x + 3} 53 ${x + 5} 57`, K) : k === "sleepy" ? L(`M${x - 5} 55 H${x + 5}`, K) + `<path d="M${x - 3.2} 55.6 A3.2 3.2 0 0 0 ${x + 3.2} 55.6Z" fill="${K}"/>` : C(x, 56, 3, K) + C(x + 1, 55, 1, "#fff") + (k === "lash" ? L(x < 60 ? "M43.500 54 C45 51.500 49 51 52 53.500 M43.500 54 L41 52.500 M45.500 52 L43.800 49.800" : "M76.500 54 C75 51.500 71 51 68 53.500 M76.500 54 L79 52.500 M74.500 52 L76.200 49.800", K, 2) : "");
    let E = L(by, K, bw) + (eyes === "wink" ? ey(48, "open") + ey(72, "closed") : ey(48, eyes) + ey(72, eyes)) + `<ellipse cx="42" cy="65" rx="5" ry="3.4" fill="#F07A5F" opacity=".35"/><ellipse cx="78" cy="65" rx="5" ry="3.4" fill="#F07A5F" opacity=".35"/>`;
    if (has("freckles")) for (const q of [[40,62],[44,64.5],[48,62.5],[72,62.5],[76,64.5],[80,62]]) E += C(q[0], q[1], 1.05, /[ei]/.test(o.skin) ? "#2A150D" : "#A65F3C");
    E += L("M60 57 C58 61 57 64 61 64.5", K, 2);
    const dark = fac === "full" || fac === "goatee", lum = parseInt(bc.slice(1, 3), 16) * .3 + parseInt(bc.slice(3, 5), 16) * .59 + parseInt(bc.slice(5, 7), 16) * .11, mc = dark ? (lum > 120 ? O : "#FFFBF4") : K;
    let M = mouth === "grin" ? `<path d="M52 71.5 H68 C68 80 52 80 52 71.500Z" fill="#7A2E27" stroke="${mc}" stroke-width="2" stroke-linejoin="round"/><path d="M54 72.600 H66 V74.800 H54Z" fill="#fff"/>` : mouth === "wow" ? `<ellipse cx="60" cy="74.500" rx="3.600" ry="4.200" fill="#7A2E27" stroke="${mc}" stroke-width="2"/>` : L(mouth === "calm" ? "M55 73 H65" : mouth === "side" ? "M55 74 C60 75 64 74 67 71" : "M53 72 C57 76 64 76 68 72", mc);
    if (fac === "mustache") M += P("M60 67.500 C56 64.500 49 66 46 71 C52 72.500 57 72 60 69.800 C63 72 68 72.500 74 71 C71 66 64 64.500 60 67.500Z", bc, 1.8);
    /* things worn on the face and head */
    if (gl === "round") X += `<g fill="#fff" fill-opacity=".25" stroke="${K}" stroke-width="2.2"><circle cx="48" cy="56" r="9.5"/><circle cx="72" cy="56" r="9.5"/><path d="M57.5 55 C59 53 61 53 62.5 55" fill="none"/></g>`;
    if (gl === "square") X += `<g fill="#fff" fill-opacity=".25" stroke="${K}" stroke-width="2.6"><rect x="38.5" y="48.500" width="18.500" height="15" rx="3.500"/><rect x="63" y="48.500" width="18.500" height="15" rx="3.500"/><path d="M57 54.500 H63" fill="none"/></g>`;
    if (gl === "sun") X += `<g fill="#2B2A33" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"><path d="M38 50 H57 C57.500 60 54 65 47.500 65 C41 65 38 60 38 50Z"/><path d="M82 50 H63 C62.500 60 66 65 72.500 65 C79 65 82 60 82 50Z"/><path d="M57 51.500 H63" fill="none"/></g><path d="M42 53.500 L46 61 M67 53.500 L71 61" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`;
    if (!wrap && ear === "studs") X += C(34, 70, 3.6, "#FFC63D", 1) + C(86, 70, 3.6, "#FFC63D", 1);
    if (!wrap && ear === "hoops") for (const q of [34, 86]) X += `<circle cx="${q}" cy="73" r="5.4" fill="none" stroke="${O}" stroke-width="4.6"/><circle cx="${q}" cy="73" r="5.4" fill="none" stroke="#FFC63D" stroke-width="2.200"/>`;
    if (has("phones")) { const t = ({ cap: 9, siopao: 4, beanie: 5, bucket: 8, beret: 8, wrap: 4, hijab: 18 }[hat] || { bun: 12, curly: 2, afro: -4, quiff: 4, spiky: 6, coils: 9, locs: 10 }[hair] || 14) - 6, band = `M31 54 C27 ${t} 93 ${t} 89 54`; X += `<path d="${band}" fill="none" stroke="${O}" stroke-width="8.500" stroke-linecap="round"/><path d="${band}" fill="none" stroke="#4E6864" stroke-width="4" stroke-linecap="round"/><rect x="23" y="45" width="15" height="25" rx="7.500" fill="#4E6864" ${st}/><rect x="82" y="45" width="15" height="25" rx="7.500" fill="#4E6864" ${st}/><path d="M28 51 V63 M92 51 V63" stroke="#8FB0AA" stroke-width="2.400" stroke-linecap="round"/>`;  }
    if (has("cup")) {
      X += `<path d="M22 126 C22 115 30 107 39 104 L46 116 C42 119 40 122 40 126Z M98 126 C98 115 90 107 81 104 L74 116 C78 119 80 122 80 126Z" fill="${top}" ${st}/>`;
      X += `<path d="M47 95 H73 L70.500 124 H49.500Z" fill="#FFFBF4" ${st}/><path d="M48 102 H72 L70.900 115 H49.100Z" fill="#C98A4B" ${st} stroke-width="1.800"/><path d="M45.500 90 H74.500 V95.500 H45.500Z" fill="#FFFBF4" ${st}/>`;
      for (const a of [1, -1]) { const t = v => a === 1 ? v : 120 - v; X += `<path d="M${t(39)} 104 C${t(41)} 100 ${t(46)} 99 ${t(50)} 101 C${t(55)} 102 ${t(57)} 104 ${t(55)} 106.500 C${t(58)} 107.500 ${t(58)} 111 ${t(55)} 112 C${t(57)} 114 ${t(55)} 117 ${t(52)} 117 C${t(49)} 118.500 ${t(46)} 118 ${t(44)} 115Z" fill="${s}" ${st}/><path d="M${t(50)} 106.500 H${t(55)} M${t(50)} 112 H${t(55)}" fill="none" stroke="${O}" stroke-width="1.800" stroke-linecap="round"/>`; }
    }
    /* his buddy hangs on from behind the shoulder: body behind it, arms over the front, drawn with the same lines as the character.
       Left out of very small pictures, where another Siopao is often on the page */
    let U = "", G = "";
    if (has("buddy") && (size || 120) >= 70) {
      const w = "#FFFDF9";
      const hx = hat === "hijab" ? -5 : 0;
      U = `<g transform="translate(${26.5 + hx} ${80.5 - hx * .35}) rotate(-14)">` + L("M0 -11 C0 -13 .3 -14.500 .8 -16", O, 2) + `<g ${st} style="stroke-width:1.600"><path d="M.8 -15.500 C-5.500 -21.500 -10 -18.500 -9 -14.500 C-6 -11.800 -2 -12.500 .8 -15.500Z" fill="#EF4450"/><path d="M.8 -15.500 C7 -21.500 11.500 -18.500 10.500 -14.500 C7.500 -11.800 3.500 -12.500 .8 -15.500Z" fill="#EF4450"/></g>` +
        P("M-17 22 C-21 6 -13 -5 -6 -8.500 C-4.300 -12 -2 -9.300 0 -11 C2 -9.300 4.300 -12 6 -8.500 C13 -5 21 6 17 22Z", w, 2.2) + L("M-4.500 -8 C-5 -5.500 -6.300 -4 -8 -3 M0 -9.500 V-5 M4.500 -8 C5 -5.500 6.300 -4 8 -3", O, 1.500) +
        L("M-8.800 4 C-7.800 1.800 -5 1.800 -4 4 M4 4 C5 1.800 7.800 1.800 8.800 4", O, 2) + `<ellipse cx="-10.500" cy="7.500" rx="2.600" ry="1.700" fill="#F07A5F" opacity=".4"/><ellipse cx="10.500" cy="7.500" rx="2.600" ry="1.700" fill="#F07A5F" opacity=".4"/>` + L("M-2.800 6 C-2.200 8.400 -.3 8.400 0 6.200 C.3 8.400 2.200 8.400 2.800 6", O, 1.700) + "</g>";
      const arm = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">` + P("M-4.300 .6 C-4.300 7 4.300 7 4.300 .6", w, 2.2) + `<path d="M-3.200 1.800 V-4 H3.200 V1.800Z" fill="${w}"/>` + "</g>";
      G = (hx ? arm(18.500, 102.500, -34) + arm(31, 95.200, -20) : arm(22, 99.500, -26) + arm(37, 93, -12));
    }
    let S = ""; if (shop) S = `<rect width="120" height="120" fill="#F3D9B1"/><rect y="84" width="120" height="36" fill="#D9A877"/><g stroke="${O}" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round"><path d="M0 84 H120" fill="none"/><rect x="-4" y="22" width="30" height="40" rx="3" fill="#BFE3F2"/><path d="M11 22 V62 M-4 42 H26" fill="none"/><path d="M92 32 H124 M92 58 H124" stroke-width="3.200" fill="none"/><path d="M97 21 H106 V26 C106 30 97 30 97 26Z" fill="#F07A5F"/><path d="M110 21 H119 V26 C119 30 110 30 110 26Z" fill="#8FD3A8"/><path d="M97 43 H107 V56 H97Z" fill="#8A5A3A"/><path d="M111 43 H120 V56 H111Z" fill="#FFC63D"/><path d="M34 0 V8 M86 0 V8" fill="none"/><path d="M26 17 C26 10 30 8 34 8 C38 8 42 10 42 17Z M78 17 C78 10 82 8 86 8 C90 8 94 10 94 17Z" fill="#0F7F78"/></g><circle cx="34" cy="18.500" r="3" fill="#FFF3C4"/><circle cx="86" cy="18.500" r="3" fill="#FFF3C4"/>`;
    return `<svg width="${size || 120}" height="${size || 120}" viewBox="0 0 120 120" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} style="display:block;background:${bg}">` + S + B + U + body + N + D + G + ears + head + bd + E + M + F + H + X + "</svg>";
  }
  BC.avatar = function (o, size, label) { return o && o.v === 2 ? maker(o, size, label) : first(o, size, label); };
})(window.BC);
