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
    ["Beard and apron", { skin: "e", hair: "bald", hc: "#2B1B17", top: "#F07A5F", eyes: "closed", mouth: "smile", ex: ["beard", "apron"], bg: "#CDB8F0" }],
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
})(window.BC);
