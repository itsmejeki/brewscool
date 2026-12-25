from playwright.sync_api import sync_playwright
import json,re
with sync_playwright() as p:
    g=p.chromium.launch().new_page();g.goto('http://localhost:8790/learn/index.html?app=1#home');g.wait_for_timeout(2500)
    L=g.evaluate('''()=>DT_TOPICS.flatMap(t=>topic(t).items.filter(i=>dtEligible(t,i.id)).map(i=>[i.id,t,dtName(i),i.g,art(i.art,t,i.id)]))''')
    own=set(re.findall(r'id="([^"]+)"',''.join(x[4] for x in L)));need=sorted(set(re.findall(r'url\(#([^)]+)\)',''.join(x[4] for x in L)))-own)
    D=g.evaluate("a=>a.map(i=>{const e=document.getElementById(i);return e?e.outerHTML:'MISSING '+i})",need);print(need,[d[:40] for d in D if d.startswith('MISSING')],len(''.join(D)))
    for x in L:x[4]=re.sub(r'(\d+\.\d{2})\d+',r'\1',x[4]).replace(' role="img"','').replace(' xmlns="http://www.w3.org/2000/svg"','')
    open('/home/claude/bcapp/next/js/guide.js','w').write('/* the drinks people can put on their Want to try list: id, lesson page, name, group, drawing. Made from the lessons, with the same names */\n(function (BC) {\n  "use strict";\n  BC.GUIDE_DEFS = '+json.dumps(''.join(D),ensure_ascii=False)+';\n  BC.GUIDE = [\n'+',\n'.join('    '+json.dumps(x,ensure_ascii=False) for x in L)+'\n  ];\n})(window.BC);\n')
