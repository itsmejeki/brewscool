/* Copies the news list out of the old Brew's Cool page into learn/news.json.
   Usage: node tools/update-news.js path/to/brewscool-index.html [story-id=picture ...]
   Stories already in news.json keep the picture they have. Name a picture for each new story, for example  x64review=grinder
   Pictures: brazil india atlas elnino trophy award roastwin auction export scale nose farmer climate grinder deal membrane chartdown irrigate grad
   classmachine neo evoca aroma storefront mic brain cupping heart ren holiday recall lefty mahjong */
var fs = require("fs"), path = require("path"), vm = require("vm");
var s = fs.readFileSync(process.argv[2], "utf8");
var u = s.match(/NEWS_UPDATED\s*=\s*'([^']+)'/), a = s.search(/const NEWS\s*=\s*\[/);
if (!u || a < 0) throw new Error("News list not found");
/* the array ends at the first line that starts with ]; */
var from = s.indexOf("[", a), end = s.indexOf("\n];", from);
if (end < 0) throw new Error("End of news list not found");
var items = vm.runInNewContext("(" + s.slice(from, end + 2) + ")", {}, { timeout: 2000 });
if (!Array.isArray(items) || items.length < 5) throw new Error("News list looks wrong");
items.forEach(function (n) { ["id","cat","art","date","title","src","url","body"].forEach(function (k) { if (!n[k]) throw new Error("Story missing " + k + ": " + n.title); }); if (!/^https:\/\//.test(n.url)) throw new Error("Bad link: " + n.title); });
var file = path.join(__dirname, "../learn/news.json"), old = {}, pick = {};
var ART = fs.readFileSync(__filename, "utf8").match(/Pictures: ([\s\S]*?)\*\//)[1].trim().split(/\s+/);
try { JSON.parse(fs.readFileSync(file, "utf8")).items.forEach(function (n) { old[n.id] = n.art; }); } catch (e) {}
process.argv.slice(3).forEach(function (x) { var q = x.split("="); if (ART.indexOf(q[1]) < 0) throw new Error("No picture called " + q[1] + ". Pick one of: " + ART.join(", ")); if (!items.some(function (n) { return n.id === q[0]; })) throw new Error("No story with id " + q[0]); pick[q[0]] = q[1]; });
items.forEach(function (n) { n.art = pick[n.id] || old[n.id] || n.art; });
fs.writeFileSync(file, JSON.stringify({ updated: u[1], items: items }, null, 1) + "\n");
console.log("news.json:", u[1], items.length + " stories, newest: " + items[0].title);
console.log(items.map(function (n) { return n.id + "=" + n.art; }).join("  "));
