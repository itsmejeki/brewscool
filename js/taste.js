/* Brew's Cool tasting guide: 5 steps, 7 things to notice, and a flavor wheel you can tap */
(function (BC) {
"use strict";
var WHEEL=[
 {n:"Fruity",c:"#c2563f",o:["Strawberry","Blueberry","Raspberry","Cherry","Lemon","Orange","Grapefruit","Lime","Peach","Apricot","Apple","Pear","Grape","Mango","Pineapple","Passion fruit","Raisin","Prune","Fig"]},
 {n:"Floral",c:"#a9608f",o:["Jasmine","Rose","Chamomile","Lavender","Orange blossom","Black tea","Hibiscus"]},
 {n:"Sweet",c:"#c48a2a",o:["Caramel","Honey","Brown sugar","Maple","Vanilla","Molasses","Toffee","Marshmallow"]},
 {n:"Nutty / Cocoa",c:"#7a5236",o:["Almond","Hazelnut","Peanut","Walnut","Milk chocolate","Dark chocolate","Cocoa"]},
 {n:"Spice",c:"#a3542a",o:["Cinnamon","Clove","Nutmeg","Cardamom","Black pepper","Anise"]},
 {n:"Roasted",c:"#5b4a3f",o:["Toast","Cereal / grain","Malt","Smoky","Tobacco","Burnt"]},
 {n:"Green / Vegetal",c:"#6f8a4a",o:["Fresh herbs","Grassy","Green pepper","Peapod","Olive"]},
 {n:"Fermented",c:"#7d4a78",o:["Winey","Whiskey","Rum","Overripe fruit","Funky"]}
];
var WHEEL_TIPS={
"Fruity":{t:["Fruit shows up best once the cup cools a little, so keep sipping as it goes from hot to warm.","Look for it in light roasts, especially from Ethiopia and Kenya. Dark roasts usually hide it.","Practice: eat a few berries or a slice of orange, then sip. Your brain starts linking the taste."],n:{"Strawberry":"Sweet, jammy and a little candy-like. Think strawberry jam more than fresh berries.","Blueberry":"Deep, purple and jammy, almost like blueberry muffin. Classic in natural Ethiopians.","Raspberry":"Sweet but tart, a little sharp at the edges of your tongue.","Cherry":"Can be bright like fresh cherries or darker like cherry cola. Notice which one.","Lemon":"Sharp and zesty, makes your mouth water right away. Often in washed coffees.","Orange":"Rounder and sweeter than lemon, like orange juice or orange peel.","Grapefruit":"Bright with a slightly bitter edge at the end.","Lime":"Very zippy and tart, almost tingly, with a green feel.","Peach":"Soft, sweet and juicy, with gentle acidity. Like canned peaches.","Apricot":"Like peach but a little tangier and denser, similar to dried apricot.","Apple":"Crisp and clean. Green apple is tart, red apple is sweeter.","Pear":"Mild, sweet and soft, less tangy than apple.","Grape":"Juicy and sweet like grape juice. Can lean toward red wine.","Mango":"Tropical, ripe and very sweet, with a thick, juicy feel.","Pineapple":"Tropical and tangy-sweet, with a bright bite.","Passion fruit":"Very tart and perfumed, a tropical sour punch.","Raisin":"Dried, concentrated sweetness, darker than fresh grape.","Prune":"Deep, dark dried-fruit sweetness, often in darker or natural coffees.","Fig":"Earthy, jammy sweetness, like a fig cookie."}},
"Floral":{t:["Florals are mostly in the smell. Take a short sniff right before you sip, then breathe out through your nose after.","Light roasts, washed Ethiopians and Geishas are the best places to find them.","Practice: smell jasmine or chamomile tea, then go back to your coffee."],n:{"Jasmine":"Sweet and perfumy, like jasmine tea. Very common in washed Ethiopians and Geishas.","Rose":"Soft, sweet and perfumy. Think rose water, not a bouquet.","Chamomile":"Gentle, honey-like and herbal, like chamomile tea.","Lavender":"Sweet and a little soapy-perfumy. Usually very faint in coffee.","Orange blossom":"Floral with a citrus lift, like orange blossom water.","Black tea":"Light, slightly drying and tea-like. Often goes with a lighter body.","Hibiscus":"Tart and floral, like hibiscus tea or red zinger."}},
"Sweet":{t:["Sweetness gets easier to notice as the coffee cools.","Notice it right after you swallow. Good coffee leaves a sweet finish with no sugar added.","Practice: taste a little caramel, honey or brown sugar on its own, then sip."],n:{"Caramel":"Cooked sugar, round and buttery. One of the most common notes in medium roasts.","Honey":"Floral sweetness with a soft, sticky feel. Often in honey-process coffees.","Brown sugar":"Sweet with a slight molasses depth. Common in Central American coffees.","Maple":"Woody, rich sweetness, like maple syrup on pancakes.","Vanilla":"Creamy, soft and sweet. It's usually more of a smell than a taste.","Molasses":"Dark, heavy sweetness with a slightly bitter edge.","Toffee":"Buttery, slightly burnt sugar, deeper than caramel.","Marshmallow":"Light, fluffy sweetness, sometimes a little toasted."}},
"Nutty / Cocoa":{t:["These are the comfort notes in medium and darker roasts, and the easiest place for beginners to start.","Brazil, Colombia and most house blends are full of them.","Practice: munch a couple of almonds or a square of chocolate, then sip."],n:{"Almond":"Mild and smooth, slightly sweet, like marzipan or almond milk.","Hazelnut":"Toasty and rich, like Nutella without the sugar.","Peanut":"Roasty and savory, like peanut butter. Common in Brazils.","Walnut":"Nutty with a slightly bitter, drying skin.","Milk chocolate":"Sweet, creamy chocolate with a smooth finish.","Dark chocolate":"Bittersweet and deeper. Shows up in darker roasts and espresso.","Cocoa":"Dry and powdery chocolate, less sweet, like cocoa powder."}},
"Spice":{t:["Spice usually shows up in the aroma and the aftertaste.","Look for it in Indonesian, Indian and some Central American coffees.","Practice: smell a pinch of each spice from the pantry, then smell your cup."],n:{"Cinnamon":"Warm, sweet spice, like a cinnamon roll. Often in the aftertaste.","Clove":"Warm, numbing and a little medicinal.","Nutmeg":"Warm and nutty, like eggnog or pumpkin pie.","Cardamom":"Bright, piney-citrusy warmth, like chai.","Black pepper":"A mild tingle or bite on the tongue, more of a feeling than a flavor.","Anise":"Licorice-like and sweet, like black jellybeans."}},
"Roasted":{t:["These come from roasting, so darker roasts have more of them.","A little toast or malt is pleasant. Smoky, ashy or burnt usually means the roast went too far.","Practice: compare a light roast and a dark roast side by side."],n:{"Toast":"Like lightly toasted bread. Pleasant and warm.","Cereal / grain":"Like breakfast cereal or crackers, slightly bready.","Malt":"Sweet and grainy, like malted milk balls or a malted shake.","Smoky":"Like a campfire or grilled food. Shows up in very dark roasts.","Tobacco":"Earthy, dry and slightly sweet, like pipe tobacco smell.","Burnt":"Ashy and bitter, like burnt toast. Usually a sign of an over-roast."}},
"Green / Vegetal":{t:["These show up in underdeveloped (too light) roasts or under-extracted brews.","A little herbal can be nice, but strong grassy notes usually mean something's off.","Practice: smell fresh herbs or a snap pea to learn the reference."],n:{"Fresh herbs":"Like basil, mint or parsley. Can be pleasant in small amounts.","Grassy":"Like fresh-cut grass. Often a sign the roast was too light.","Green pepper":"Like a raw bell pepper. Common in some Kenyans and Rwandas.","Peapod":"Like raw peas or snap peas, a sign of under-roasting.","Olive":"Savory and briny, like green olives."}},
"Fermented":{t:["Usually found in natural and anaerobic-process coffees.","A little can be fun and fruity. Too much starts to taste sour or funky.","Practice: compare a washed coffee and a natural from the same country."],n:{"Winey":"Like red wine: fruity, a little tart and slightly boozy.","Whiskey":"Warm and boozy, often in barrel-aged coffees.","Rum":"Sweet and boozy, like rum raisin.","Overripe fruit":"Like a banana or strawberries a day too old: very sweet with a ferment.","Funky":"Strong, wild ferment that some people love and some don't."}}
};
/* ---- flavor note illustrations (Brew's Cool style) ---- */
function nC(x,y,r){return "M"+(x-r)+" "+y+"a"+r+" "+r+" 0 1 0 "+(2*r)+" 0a"+r+" "+r+" 0 1 0 "+(-2*r)+" 0Z";}
function nE(x,y,rx,ry){return "M"+(x-rx)+" "+y+"a"+rx+" "+ry+" 0 1 0 "+(2*rx)+" 0a"+rx+" "+ry+" 0 1 0 "+(-2*rx)+" 0Z";}
function nDots(a){return a.map(function(p){return "M"+p[0]+" "+p[1]+"h.01";}).join("");}
function nPetals(n,len,w,col,r0){var o=[];for(var i=0;i<n;i++)o.push([nE(32,32-(r0||8)-len/2,w,len/2),col,"rotate("+(i*360/n)+" 32 32)"]);return o;}
function NA(f,l){
  var p=function(x){return '<path d="'+x[0]+'"'+(x[2]?' transform="'+x[2]+'"':'');};
  return '<svg class="na" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(3 2.5)">'+f.map(function(x){return p(x)+' fill="'+x[1]+'"/>';}).join("")+'</g>'+
   '<g fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+f.map(function(x){return p(x)+'/>';}).join("")+(l||[]).map(function(d){return '<path d="'+d+'"/>';}).join("")+'</g></svg>';
}
var NG="#2E9E6A",NY="#F2C75F",NCO="#F07A5F",NT="#3BB3C3",NP="#F59CC0",NB="#5AB4F5",NPU="#8E6BD6",NBR="#A0673E",NR="#D9463B",NOR="#F28C28";
var LEAF="M33 15c3-6 10-8 15-6-2 6-9 9-15 6Z";
function nSlice(c){return NA([[nC(32,34,20),c]],[nC(32,34,15),"M32 19v30M17 34h30M21.4 23.4l21.2 21.2M42.6 23.4L21.4 44.6"]);}
function nStone(c){return NA([["M32 18c12-6 24 4 22 18-1 12-10 20-22 20S11 48 10 36c-2-14 10-24 22-18Z",c],[LEAF,NG]],["M32 19c-4 10-4 24 0 36","M33 18v-4"]);}
function nFlower(pc,cc,n,len,w){return NA(nPetals(n||5,len||12,w||6,pc,3).concat([[nC(32,32,6),cc]]),["M32 52v8"]);}
function nBar(c){return NA([["M14 10h36v44H14Z",c]],["M14 24.7h36M14 39.3h36M32 10v44"]);}
function nToast(c,smoke){return NA([["M14 28c-7-9 3-18 18-18s25 9 18 18v24H14Z",c]],["M19 31c-4-6 2-13 13-13s17 7 13 13v17H19Z"].concat(smoke?["M24 8c-3-3 3-5 0-8","M34 8c-3-3 3-5 0-8"]:[]));}
var NOTE_ART={
 "Strawberry":function(){return NA([["M32 20c10 0 16 6 14 15-2 10-9 19-14 21-5-2-12-11-14-21-2-9 4-15 14-15Z",NR],["M22 19c4-4 7-3 10 1 3-4 6-5 10-1-4 4-16 4-20 0Z",NG]],["M32 16v-6",nDots([[27,31],[37,31],[32,38],[26,42],[38,42],[32,47]])]);},
 "Blueberry":function(){return NA([[nC(23,40,11),"#4F6BD8"],[nC(42,38,10),"#4F6BD8"],[nC(33,21,9),"#4F6BD8"]],["M30 17l3 2 3-2","M20 37l3 2 3-2","M39 35l3 2 3-2"]);},
 "Raspberry":function(){var o=[];[[26,30],[38,30],[32,38],[22,41],[42,41],[32,48]].forEach(function(p){o.push([nC(p[0],p[1],6),"#E0457B"]);});return NA([["M23 22c4-5 14-5 18 0-4 4-14 4-18 0Z",NG]].concat(o),["M32 20v-8"]);},
 "Cherry":function(){return NA([[nC(21,45,9),NR],[nC(43,47,9),NR],["M37 12c6-5 13-3 15 1-6 4-11 3-15-1Z",NG]],["M21 36c2-12 8-20 16-24","M43 38c-2-10-3-18-6-26"]);},
 "Lemon":function(){return NA([["M10 32c0-9 10-16 22-16s22 7 22 16-10 16-22 16S10 41 10 32Z",NY]],["M6 32h4","M54 32h4","M20 28c3-3 8-4 12-4"]);},
 "Orange":function(){return nSlice(NOR);},
 "Grapefruit":function(){return nSlice(NCO);},
 "Lime":function(){return nSlice("#8CC63F");},
 "Peach":function(){return nStone("#F7A072");},
 "Apricot":function(){return nStone("#FFB347");},
 "Apple":function(){return NA([["M32 22c-6-6-22-4-22 12 0 12 8 22 15 22 3 0 5-2 7-2s4 2 7 2c7 0 15-10 15-22 0-16-16-18-22-12Z",NR],[LEAF,NG]],["M32 22c0-6 1-10 3-13"]);},
 "Pear":function(){return NA([["M32 14c5 0 7 6 7 11 0 6 11 9 11 21 0 8-8 12-18 12S14 54 14 46c0-12 11-15 11-21 0-5 2-11 7-11Z","#B5CC5A"],["M34 10c4-4 10-4 13-1-4 3-9 4-13 1Z",NG]],["M32 14v-6"]);},
 "Grape":function(){var o=[];[[25,24],[39,24],[32,33],[44,33],[20,33],[26,42],[38,42],[32,51]].forEach(function(p){o.push([nC(p[0],p[1],6),NPU]);});return NA(o,["M32 18c0-6 3-10 8-12"]);},
 "Mango":function(){return NA([["M14 38c0-16 14-26 28-24 10 2 12 12 8 22-4 12-16 20-26 18-6-1-10-8-10-16Z","#FFB020"],["M40 14c4-6 11-7 15-5-3 5-9 7-15 5Z",NG]],["M22 36c2-8 8-14 16-16"]);},
 "Pineapple":function(){return NA([["M24 26l2-16 5 10 3-14 3 14 5-10 2 16Z",NG],[nE(32,43,14,16),NY]],["M21 34l22 20M19 44l14 12M27 28l18 16M43 34L21 54M45 44L31 56M37 28L19 44"]);},
 "Passion fruit":function(){return NA([[nC(32,34,20),"#7A3E8E"],[nC(32,34,15),NY]],[nDots([[26,28],[34,26],[38,33],[28,36],[34,40],[25,42],[40,40]])]);},
 "Raisin":function(){return NA([[nE(22,36,10,8),"#6B3E5E"],[nE(42,30,10,8),"#6B3E5E"],[nE(36,47,10,8),"#6B3E5E"]],["M17 35c3-2 6 2 9 0","M37 29c3-2 6 2 9 0","M31 46c3-2 6 2 9 0"]);},
 "Prune":function(){return NA([[nE(32,36,16,19),"#5A2D4A"]],["M24 28c4 4 4 12 0 16","M34 22c4 6 4 18 0 26","M32 17v-6"]);},
 "Fig":function(){return NA([["M32 14c2 0 3 3 3 5 8 3 15 12 15 21a18 18 0 0 1-36 0c0-9 7-18 15-21 0-2 1-5 3-5Z","#86507A"]],["M32 14v-5",nDots([[27,38],[33,35],[38,40],[30,45],[36,47]])]);},
 "Jasmine":function(){return nFlower("#FFF8E0",NY,5,14,7);},
 "Rose":function(){return NA([[nC(32,26,15),"#E86D8A"],["M32 42c-7 0-11-4-11-8 6 0 11 3 11 8Z",NG]],["M32 26c4-2 4-8-1-8-6 0-8 8-2 12 7 4 13-2 11-9","M32 41v18"]);},
 "Chamomile":function(){return nFlower("#FFFFFF",NY,10,12,4);},
 "Lavender":function(){var o=[];[[32,12],[28,19],[36,24],[28,29],[36,34],[29,39]].forEach(function(p){o.push([nE(p[0],p[1],4,6),"#9B7FD0"]);});return NA(o,["M32 58V18","M32 48l-9-6","M32 44l9-6"]);},
 "Orange blossom":function(){return nFlower("#FFFFFF",NOR,5,13,7);},
 "Black tea":function(){return NA([["M12 28h34v10a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14Z","#C9853F"]],["M46 31h3a5 5 0 0 1 0 10h-4","M36 28l6-16h7v7h-7","M24 22c-2-3 2-5 0-8","M8 56h42"]);},
 "Hibiscus":function(){return NA(nPetals(5,14,8,NR,5).concat([[nC(32,32,5),NP]]),["M32 32l10-12","M42 20h.01"]);},
 "Caramel":function(){return NA([["M12 16h40v16c-4 0-4 8-8 8s-4-6-8-6-4 12-8 12-4-10-8-10-4 4-8 4Z","#D9893B"]],["M18 22h10"]);},
 "Honey":function(){return NA([["M32 12c8 12 14 20 14 28a14 14 0 0 1-28 0c0-8 6-16 14-28Z","#F0B32E"]],["M25 40a7 7 0 0 0 7 7"]);},
 "Brown sugar":function(){return NA([["M10 32h18v18H10Z","#C68B59"],["M32 28h20v20H32Z","#C68B59"],["M20 12h18v16H20Z","#E0A458"]]);},
 "Maple":function(){return NA([["M32 6l5 12 9-4-3 12 11 2-9 8 4 8-12-3-2 11h-6l-2-11-12 3 4-8-9-8 11-2-3-12 9 4Z","#D9632E"]],["M32 47v12"]);},
 "Vanilla":function(){var o=[];for(var k=0;k<5;k++){var an=k*72*Math.PI/180;o.push([nC(+(42+7*Math.sin(an)).toFixed(1),+(20-7*Math.cos(an)).toFixed(1),5),"#FFF1C9"]);}return NA([["M10 56C18 42 30 32 40 30c2 0 3 1 2 3C34 38 24 46 14 58c-2 1-4 0-4-2Z","#4A2A1C"]].concat(o).concat([[nC(42,20,3.5),NY]]),["M16 54C24 44 32 38 38 34"]);},
 "Molasses":function(){return NA([["M18 22h28v30a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6Z","#7A4A2A"],["M16 14h32v8H16Z",NY]],["M24 36h16"]);},
 "Toffee":function(){return NA([[nE(32,32,12,9),"#C9822F"],["M20 32l-12-9v18Z",NY],["M44 32l12-9v18Z",NY]]);},
 "Marshmallow":function(){return NA([["M12 32h20v18H12Z",NP],["M34 26h20v18H34Z","#FFFFFF"]],[nE(22,32,10,3),nE(44,26,10,3)]);},
 "Almond":function(){return NA([["M32 10c12 10 16 26 8 40-4 6-12 6-16 0-8-14-4-30 8-40Z","#C99267"]],["M30 22c-3 6-3 14 0 20","M36 26c1 4 1 8 0 12"]);},
 "Hazelnut":function(){return NA([[nC(32,38,16),"#A8693C"],["M16 30c4-10 28-10 32 0-4 4-28 4-32 0Z","#6E4426"]],["M32 22v-8"]);},
 "Peanut":function(){return NA([["M24 8c8 0 12 6 10 14-1 4 3 6 6 10 6 8 0 20-10 20s-16-8-12-16c2-4 0-8-2-12-4-8 0-16 8-16Z","#D9B27C"]],[nDots([[24,16],[28,22],[34,42],[28,46],[36,48]])]);},
 "Walnut":function(){return NA([[nC(32,34,19),"#B58450"]],["M32 15v38","M24 22c4 4-4 8 0 12s-4 8 0 12","M40 22c-4 4 4 8 0 12s4 8 0 12"]);},
 "Milk chocolate":function(){return nBar("#8B5A3C");},
 "Dark chocolate":function(){return NA([["M14 10h36v44H14Z","#4A2A1C"],["M12 38h40v18H12Z","#B9C3CC"]],["M14 24.7h36M32 10v28"]);},
 "Cocoa":function(){return NA([["M32 8c12 6 16 18 16 26s-6 22-16 22-16-14-16-22 4-20 16-26Z","#A0522D"]],["M32 9v46","M24 14c-4 8-4 30 0 38","M40 14c4 8 4 30 0 38"]);},
 "Cinnamon":function(){return NA([["M8 18h46v11H8Z","#B4693A"],["M12 34h46v11H12Z","#99572E"]],["M49 18c3 3 3 8 0 11","M53 34c3 3 3 8 0 11"]);},
 "Clove":function(){return NA([["M29 28h6l-1 28h-4Z","#7A4A2A"],[nC(32,20,7),"#A0673E"]],["M26 14l-4-4M38 14l4-4M32 13V7"]);},
 "Nutmeg":function(){return NA([[nE(32,34,16,19),NBR]],["M22 24c6 6 14 6 20 0","M18 36c8 6 20 6 28 0","M24 48c4 3 12 3 16 0"]);},
 "Cardamom":function(){return NA([["M12 46C16 28 32 14 52 12c-2 20-16 34-36 36-3 0-4-1-4-2Z","#A9C271"]],["M16 44C26 32 38 22 50 14","M22 30c4 4 6 8 6 12","M34 22c3 4 4 8 4 12"]);},
 "Black pepper":function(){var o=[];[[22,30],[38,26],[30,40],[44,42],[20,46]].forEach(function(p){o.push([nC(p[0],p[1],6),"#6B5446"]);});return NA(o);},
 "Anise":function(){return NA([["M32 8l5 15 15-5-9 13 13 9-16 1 2 16-10-12-10 12 2-16-16-1 13-9-9-13 15 5Z","#8A4A2B"]],[nC(32,32,3)]);},
 "Toast":function(){return nToast("#E0A458",false);},
 "Cereal / grain":function(){var o=[];[[22,24],[32,20],[42,24],[28,28],[38,28]].forEach(function(p){o.push([nC(p[0],p[1],4),NY]);});return NA([["M8 32h48c0 14-10 24-24 24S8 46 8 32Z",NB]].concat(o));},
 "Malt":function(){var o=[];for(var i=0;i<4;i++){o.push([nE(26,14+i*9,4,6),"#E8B84A","rotate(-30 26 "+(14+i*9)+")"]);o.push([nE(38,14+i*9,4,6),"#E8B84A","rotate(30 38 "+(14+i*9)+")"]);}return NA(o,["M32 8v52"]);},
 "Smoky":function(){return NA([["M14 48c-6 0-6-10 2-10 0-8 12-10 14-4 4-6 16-4 14 4 8 0 8 10 0 10Z","#B8B0A8"]],["M22 30c-4-4 4-8 0-12s4-8 0-12","M36 28c-4-4 4-8 0-12s4-8 0-12"]);},
 "Tobacco":function(){return NA([["M32 6c14 10 18 30 4 50-2 2-6 2-8 0C14 36 18 16 32 6Z","#A67C3D"]],["M32 8v50","M32 24l-8-6M32 34l8-6M32 44l-8-6"]);},
 "Burnt":function(){return nToast("#6B3A22",true);},
 "Fresh herbs":function(){return NA([["M32 22c-8-2-14-8-14-14 8 0 14 6 14 14Z","#7FAE74"],["M32 34c8-2 14-8 14-14-8 0-14 6-14 14Z","#7FAE74"],["M32 46c-8-2-14-8-14-14 8 0 14 6 14 14Z","#7FAE74"]],["M32 58C30 40 30 24 32 6"]);},
 "Grassy":function(){return NA([["M14 56c2-16 0-28-6-38 10 8 14 22 12 38Z",NG],["M28 56c-2-18 0-32 6-44-2 14-2 30 0 44Z","#8CC63F"],["M42 56c2-14 8-24 16-30-8 10-10 20-10 30Z",NG]],["M6 56h52"]);},
 "Green pepper":function(){return NA([["M20 22c-8 4-10 18-6 28 4 8 12 8 18 4 6 4 14 4 18-4 4-10 2-24-6-28-4-2-8 0-12 2-4-2-8-4-12-2Z","#5DAA4A"]],["M32 22c0-6 2-10 6-12","M32 26v26"]);},
 "Peapod":function(){return NA([["M8 42c10-14 30-22 48-24-6 16-26 30-44 28Z","#8CC63F"],[nC(22,38,4),"#B5DA6E"],[nC(32,33,4),"#B5DA6E"],[nC(42,28,4),"#B5DA6E"]],["M56 18l4-4"]);},
 "Olive":function(){return NA([[nE(24,40,9,13),"#7A8B3A","rotate(-15 24 40)"],[nE(44,38,8,12),"#5E6B2C","rotate(15 44 38)"],["M30 14c6-6 14-6 18-2-6 4-12 4-18 2Z",NG]],["M10 18c12-6 30-8 46-4","M24 27l2-10","M44 26l-2-10"]);},
 "Winey":function(){return NA([["M21 18h22c-1 9-5 14-11 14s-10-5-11-14Z","#8E2E4A"]],["M20 8h24c0 16-4 24-12 24S20 24 20 8Z","M32 32v20","M22 56h20"]);},
 "Whiskey":function(){return NA([["M16 32h32l-2 22H18Z","#D9893B"]],["M14 18h36l-4 36H18Z","M22 34h8v8h-8Z","M34 38h7v7h-7Z"]);},
 "Rum":function(){return NA([["M26 6h12v10c6 4 8 8 8 14v24a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V30c0-6 2-10 8-14Z","#B5651D"],["M22 34h20v12H22Z","#FFF1D6"]]);},
 "Overripe fruit":function(){return NA([["M12 16c4 22 22 32 42 26-4 8-14 12-24 10C16 50 6 34 8 18Z",NY]],["M10 16l2-4",nDots([[20,36],[28,44],[38,46],[16,28],[46,46]])]);},
 "Funky":function(){return NA([["M18 22h28v30a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6Z",NP],["M16 14h32v8H16Z",NT]],[nC(28,36,3),nC(37,44,4),nC(30,50,2),"M44 12c2-3 6-3 8 0"]);}
};
/* wheel label, picture for the family, panel title */
var FAM = [["Fruity", "Strawberry", "Fruity"], ["Floral", "Hibiscus", "Floral"], ["Sweet", "Honey", "Sweet"], ["Nutty", "Hazelnut", "Nutty and cocoa"], ["Spice", "Cinnamon", "Spice"], ["Roasted", "Toast", "Roasted"], ["Green", "Fresh herbs", "Green and vegetal"], ["Fermented", "Winey", "Fermented"]];
var STEPS = [["Smell it dry", "Sniff the fresh grounds. Note your first impression.", "lighty"], ["Smell it brewed", "Cup your hand over the drink and take short sniffs.", "peach"], ["Slurp loudly", "Spray it across your whole tongue. Loud is good!", "sky"], ["Taste as it cools", "Sip it hot, warm and cool. Sweetness and fruit show up later.", "mint"], ["Write it down", "Start broad (fruity? nutty?), then get specific.", "pink"]];
var CATS = [
  ["Aroma", "Smell the dry grounds first, then the brewed coffee. Cup your hand over the top and take 2 or 3 short sniffs.", "Does it smell like chocolate, fruit, flowers, nuts or toast?", ["Chocolate", "Caramel", "Berry", "Floral", "Toasty", "Earthy"], ["Faint or stale", "Pleasant, clear", "Intense, inviting"], "peach"],
  ["Acidity", "The lively, tangy sparkle, like biting into an apple. It’s a good thing when it’s clean, not sour. In your log it’s called Brightness.", "Is it bright like citrus, or soft and mellow?", ["Bright", "Crisp", "Juicy", "Green apple", "Mellow", "Low"], ["Flat or sour", "Pleasant", "Lively and clean"], "lighty"],
  ["Sweetness", "Good coffee tastes sweet even with no sugar. Notice it as the cup cools, right after you swallow.", "Does it remind you of caramel, honey or ripe fruit?", ["Caramel", "Honey", "Brown sugar", "Toffee", "Ripe fruit", "Subtle"], ["Harsh", "Some sweetness", "Rich, lingering"], "pink"],
  ["Body", "How the coffee feels: thin like tea, smooth like milk, or thick like syrup. Roll it around your mouth.", "Is it light, or round and creamy?", ["Tea-like", "Silky", "Smooth", "Juicy", "Creamy", "Syrupy"], ["Thin or gritty", "Fits the coffee", "Lovely texture"], "mint"],
  ["Flavor", "Smell and taste together. Start broad (fruity? chocolaty?), then use the wheel below to get specific.", "Which family on the wheel is closest?", ["Fruity", "Floral", "Sweet", "Nutty", "Spice", "Roasted"], ["Muddy or burnt", "Clean, enjoyable", "Clear, layered"], "sky"],
  ["Aftertaste", "Swallow and breathe out through your nose. Count how long the taste stays, and whether it’s nice.", "Is it long and sweet, or dry and bitter?", ["Long", "Short", "Clean", "Sweet", "Dry", "Bitter"], ["Harsh or gone", "Pleasant", "Long and lovely"], "violet"],
  ["Balance", "Step back. Do the sweetness, acidity and body work together, or does one shout over the rest?", "Is everything in harmony?", ["Balanced", "Complex", "Simple", "Sweet-forward", "Bitter-forward", "Muddled"], ["One takes over", "Mostly even", "In harmony"], "green"]
];
var ST = { f: 0, n: "Strawberry", c: 3 };
var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;").replace(/'/g, "’"); };
function art(n, z, at) { return NOTE_ART[n]().replace("<svg ", '<svg width="' + z + '" height="' + z + '" ' + (at || "")); }
function wedge(i, big) {
  var a0 = (i * 45 - 90) * Math.PI / 180, a1 = a0 + Math.PI / 4, m = a0 + Math.PI / 8, r0 = 46, r1 = big ? 171 : 146, z = big ? 46 : 34, fs = big ? 16 : 12.5;
  var q = function (r, a) { return (177 + r * Math.cos(a)).toFixed(1) + " " + (177 + r * Math.sin(a)).toFixed(1); }, rr = (r0 + r1) / 2 + 7, x = 177 + rr * Math.cos(m), y = 177 + rr * Math.sin(m), f = FAM[i];
  return '<g ' + (big ? 'class="fw-big" aria-hidden="true"' : 'class="fw-w" role="button" tabindex="0" data-act="fw" data-v="' + i + '" aria-label="' + f[2] + '" aria-pressed="' + (ST.f === i) + '"') + '><path d="M' + q(r0, a0) + "L" + q(r1, a0) + "A" + r1 + " " + r1 + " 0 0 1 " + q(r1, a1) + "L" + q(r0, a1) + "A" + r0 + " " + r0 + " 0 0 0 " + q(r0, a0) + 'Z" fill="var(--fw' + i + ')" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/><g class="fw-i">' + art(f[1], z, 'x="' + (x - z / 2).toFixed(1) + '" y="' + (y - z * .78).toFixed(1) + '"') + '</g><text x="' + x.toFixed(1) + '" y="' + (y + z * .22 + fs * .95).toFixed(1) + '" text-anchor="middle" class="' + (big ? "b" : "") + (i === 7 ? " l" : "") + '">' + f[0] + "</text></g>";
}
function flavor() { var t = WHEEL_TIPS[WHEEL[ST.f].n] || { n: {} }; return '<span class="fw-pop">' + art(ST.n, 54) + '</span><div><b>' + esc(ST.n) + "</b><span>" + esc(t.n[ST.n] || "") + "</span></div>"; }
function panel() {
  var w = WHEEL[ST.f], t = WHEEL_TIPS[w.n] || { t: [], n: {} };
  return '<section class="fw-p" style="background:var(--fp' + ST.f + ')"><div class="sechead"><h2>' + FAM[ST.f][2] + '</h2><span class="small"><b>' + w.o.length + ' flavors</b></span></div><div class="fw-d" id="fw-d" aria-live="polite">' + flavor() + '</div><div class="fw-g">' + w.o.map(function (o) { return '<button type="button" data-act="fw-n" data-v="' + esc(o) + '" aria-pressed="' + (o === ST.n) + '">' + art(o, 34) + "<span>" + esc(o === "Cereal / grain" ? "Cereal" : o) + "</span></button>"; }).join("") + "</div>" + (t.t.length ? '<p class="small" style="margin:0"><b>How to find it:</b> ' + esc(t.t[0]) + "</p>" : "") + "</section>";
}
function cat() { var c = CATS[ST.c]; return '<section class="fw-p" style="background:var(--' + c[5] + ')"><h2>' + c[0] + '</h2><p>' + c[1] + "</p><p><b>Ask yourself:</b> " + c[2] + '</p><div class="chips">' + c[3].map(function (x) { return '<span class="ptag">' + x + "</span>"; }).join("") + '</div><div class="fw-s">' + c[4].map(function (x, i) { return "<span><b>★ " + (i * 2 + 1) + "</b>" + x + "</span>"; }).join("") + "</div></section>"; }
BC.taste = {
  /* logo: the drawing in the middle; log: true when it was opened from a log in progress */
  html: function (logo, log) {
    return '<section class="sec"><h2>5 easy steps</h2><ol class="fw-st">' + STEPS.map(function (s, i) { return '<li style="background:var(--' + s[2] + ')"><i aria-hidden="true">' + (i + 1) + "</i><div><b>" + s[0] + "</b><span>" + s[1] + "</span></div></li>"; }).join("") + "</ol></section>" +
      '<section class="sec"><h2>7 things to notice</h2><div class="chips" role="group" aria-label="Things to notice">' + CATS.map(function (c, i) { return '<button type="button" class="chip fw-c" data-act="fw-c" data-v="' + i + '" aria-pressed="' + (ST.c === i) + '">' + c[0] + "</button>"; }).join("") + '</div><div id="fw-cat">' + cat() + "</div></section>" +
      '<section class="sec"><h2>Flavor wheel</h2><p style="margin:0">Tap a family, then tap a flavor.</p><svg class="fw" viewBox="0 0 354 354" role="group" aria-label="Flavor wheel with 8 families">' + FAM.map(function (f, i) { return wedge(i); }).join("") + '<g id="fw-big">' + wedge(ST.f, 1) + '</g><circle cx="177" cy="177" r="44" fill="var(--paper)"/>' + logo.replace("<svg ", '<svg x="143" y="143" width="68" height="68" ') + '</svg><div id="fw-p">' + panel() + "</div></section>" +
      '<section class="sec card" style="background:var(--crema)"><h2>Now try it with a real cup</h2><button type="button" class="btn d block" data-act="' + (log ? "go" : "fw-log") + '"' + (log ? ' data-to="' + log + '"' : "") + ">" + (log ? "Back to my log" : "Log a drink in Detailed") + "</button></section>";
  },
  tap: function (a, v) {
    var $ = function (s) { return document.querySelector(s); }, press = function (act) { document.querySelectorAll("[data-act=" + act + "]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === v)); }); };
    if (a === "fw") { ST.f = +v; ST.n = WHEEL[ST.f].o[0]; press(a); $("#fw-big").innerHTML = wedge(ST.f, 1); $("#fw-p").innerHTML = panel(); }
    else if (a === "fw-n") { ST.n = WHEEL[ST.f].o.filter(function (o) { return esc(o) === v || o === v; })[0]; press(a); $("#fw-d").innerHTML = flavor(); }
    else { ST.c = +v; press(a); $("#fw-cat").innerHTML = cat(); }
  }
};
})(window.BC);
