/* Brew's Cool — catalogs for the journal and passport */
window.BC = window.BC || {};
(function (BC) {
  BC.ORIGINS = ["Ethiopia","Kenya","Rwanda","Burundi","Uganda","Tanzania","Colombia","Brazil","Peru","Ecuador","Bolivia","Guatemala","Honduras","El Salvador","Costa Rica","Nicaragua","Panama","Mexico","Jamaica","Hawaii (Kona)","Yemen","India","Indonesia (Sumatra)","Papua New Guinea","Philippines","Vietnam","China (Yunnan)"];
  BC.PROCESSES = ["Washed","Natural","Honey","Anaerobic","Wet-hulled","Carbonic maceration"];
  BC.ROASTS = ["Light","Medium-light","Medium","Medium-dark","Dark"];
  /* brew methods: [name, icon, other names that count] */
  BC.METHODS = [
    ["Espresso","esp",["espresso","ristretto"]],
    ["V60","v60",["pour-over (v60)","hario v60","v60","pour-over"]],
    ["Chemex","chemex",["chemex"]],
    ["Kalita Wave","v60",["kalita wave"]],
    ["AeroPress","aero",["aeropress"]],
    ["French press","press",["french press"]],
    ["Moka pot","moka",["moka pot"]],
    ["Cold brew","cold",["cold brew"]],
    ["Clever Dripper","v60",["clever dripper"]],
    ["Drip / batch","drip",["batch / drip","drip / batch brew","drip coffee","black / filter"]],
    ["Siphon","siphon",["siphon"]],
    ["Turkish","turk",["turkish / cezve","turkish coffee"]],
    ["Percolator","perc",["percolator"]],
    ["Kyoto drip","kyoto",["kyoto slow drip"]],
    ["Cupping","cup",["cupping"]]
  ];
  BC.DRINKS = ["Espresso","Americano","Macchiato","Cortado","Gibraltar","Flat White","Cappuccino","Latte","Mocha","Iced Latte","Iced Coffee","Cold Brew","Nitro","Cà phê sữa đá","Egg coffee","Yuenyeung","Filter coffee (kaapi)","Kapeng barako","Turkish coffee","Arabic coffee (qahwa)","Frappé","Irish coffee","Café de olla","Cafecito"];
  BC.QUICK_DRINKS = ["Cappuccino","Latte","Cortado","Espresso","Americano","Pour-over","Cold Brew","Iced Latte"];
  BC.FLAVORS = ["Chocolate","Caramel","Nutty","Fruity","Berry","Citrus","Floral","Honey","Vanilla","Spicy","Toasty","Smoky","Earthy","Bright","Smooth","Creamy","Sweet","Bitter","Sour"];
  /* tea has its own short list, its own words and its own stamps */
  BC.QUICK_TEAS = ["Green tea","Black tea","Matcha","Milk tea","Chai","Oolong","Herbal tea","Iced tea"];
  BC.TEA_METHODS = ["Tea bag","Loose leaf","Gongfu","Whisked","Cold brewed","On the stove"];
  BC.TEA_FLAVORS = ["Grassy","Floral","Fruity","Citrus","Honey","Malty","Nutty","Toasty","Earthy","Smoky","Spicy","Savory","Creamy","Smooth","Refreshing","Sweet","Bitter","Dry"];
  BC.TEAS = [["Matcha",/matcha/],["Hojicha",/hojicha/],["Chai",/chai/],["Milk tea",/milk tea|boba|bubble tea|latte/],["White tea",/white|silver needle/],["Oolong",/oolong|tie ?guan/],["Pu-erh",/pu-?erh/],["Black tea",/black|earl grey|breakfast|assam|darjeeling|ceylon/],["Green tea",/green|sencha|jasmine|genmaicha|longjing|gyokuro/],["Herbal tea",/herbal|chamomile|peppermint|mint|hibiscus|rooibos|ginger|salabat|barley/],["Fruit tea",/fruit|lemon|peach|mango|berry/],["Iced tea",/iced tea|cold/]];
  BC.isTea = function (e) { return !!e && (e.kind === "tea" || !e.kind && !(e.coffee && e.coffee.name) && /\b(tea|matcha|hojicha|chai|oolong|pu-?erh|boba|sencha|rooibos|salabat|earl grey)\b/i.test(e.drink || "") && !/coffee|espresso|dirty/i.test(e.drink || "")); };
  BC.teaOf = function (e) { if (!BC.isTea(e)) return ""; var t = ((e.drink || "") + " " + (e.tea && e.tea.name || "")).toLowerCase(); for (var i = 0; i < BC.TEAS.length; i++) if (BC.TEAS[i][1].test(t)) return BC.TEAS[i][0]; return ""; };
  /* drink-to-icon for drink stamps */
  BC.DRINK_ICON = function (d) {
    d = (d || "").toLowerCase();
    if (/espresso|ristretto|macchiato|cortado|gibraltar|cafecito/.test(d)) return "esp";
    if (/iced|cold|nitro|frapp|sữa đá/.test(d)) return "cold";
    if (/turkish|arabic/.test(d)) return "turk";
    return "latte";
  };
  /* line icons drawn in a 40x40 box */
  BC.ICONS = {
    v60: "M8 6 H32 L23 20 H17Z M11 24 H29 V28 C29 33 25 36 20 36 C15 36 11 33 11 28Z",
    esp: "M9 17 H28 V23 C28 29 24 31 18 31 C12 31 9 29 9 23Z M28 19 C33 19 33 26 28 26 M6 35 H31 M15 12 c-2-2 2-4 0-6 M21 12 c-2-2 2-4 0-6",
    cold: "M12 7 L14 35 H26 L28 7Z M13 15 H27 M16 19 h4 v4 h-4z M21 24 h4 v4 h-4z M25 3 L22 15",
    latte: "M8 15 H31 V21 C31 29 26 33 19 33 C12 33 8 29 8 21Z M31 17 C36 17 36 24 31 24 M19 26 c-4-3-4-6-2-7 c1-1 2 0 2 1 c0-1 1-2 2-1 c2 1 2 4-2 7z",
    moka: "M11 35 L14 22 H26 L29 35Z M14 22 L12 11 H28 L26 22 M12 11 L20 5 L28 11 M28 13 C34 14 34 23 27 25",
    chemex: "M11 5 H29 L21 20 L29 35 H11 L19 20Z M16 19 H24",
    press: "M12 10 H28 V35 H12Z M10 8 H30 M20 2 V21 M14 21 H26 M28 14 C33 14 33 26 28 26",
    siphon: "M14 4 H26 L24 15 H16Z M20 15 V21 M12 28 a8 7 0 1 0 16 0 a8 7 0 1 0 -16 0 M11 38 H29",
    turk: "M10 13 H26 L28 33 H8Z M26 17 L37 13",
    aero: "M13 4 H27 V30 H13Z M11 4 H29 M15 30 V34 H25 V30 M10 34 H30 M13 12 H27",
    drip: "M8 6 H32 V12 H8Z M12 12 V16 H28 V12 M13 20 H27 L25 34 H15Z M10 36 H30",
    perc: "M12 8 H28 L30 35 H10Z M17 8 V4 H23 V8 M30 14 L36 18 L30 22",
    kyoto: "M14 3 H26 V11 H14Z M20 11 V15 M15 15 H25 V22 H15Z M20 22 V27 M13 27 H27 L25 37 H15Z",
    cup: "M6 16 H34 L31 30 C30 34 10 34 9 30Z M14 10 c-2-2 2-4 0-6 M20 10 c-2-2 2-4 0-6 M26 10 c-2-2 2-4 0-6",
    tea: "M8 16 H30 V22 C30 30 25 33 19 33 C13 33 8 30 8 22Z M30 18 C35 18 35 25 30 25 M19 16 V22 M16 22 H22 V28 H16Z M14 11 c-2-2 2-4 0-6 M23 11 c-2-2 2-4 0-6",
    globe: "M20 4 a16 16 0 1 0 0.01 0 M4 20 H36 M20 4 C12 12 12 28 20 36 C28 28 28 12 20 4",
    bean: "M20 4 C30 4 34 18 30 28 C26 38 14 38 10 28 C6 18 10 4 20 4Z M17 8 C25 15 13 22 23 32",
    drop: "M20 4 C26 14 32 20 32 26 A12 12 0 0 1 8 26 C8 20 14 14 20 4Z"
  };
})(window.BC);
