/* Copies the news list out of the old Brew's Cool page into learn/news.json.
   Usage: node tools/update-news.js path/to/brewscool-index.html */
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
fs.writeFileSync(path.join(__dirname, "../learn/news.json"), JSON.stringify({ updated: u[1], items: items }, null, 1) + "\n");
console.log("news.json:", u[1], items.length + " stories, newest: " + items[0].title);
