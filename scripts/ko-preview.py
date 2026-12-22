# Run from the project root with Python 3, BeautifulSoup and lxml.
# Only for offline editorial review of public snapshots. No scripts from the site are executed.
import json,re,argparse
from urllib.request import urlopen
parser=argparse.ArgumentParser()
parser.add_argument('directory',help='Local preview cache and output directory')
args=parser.parse_args()
from bs4 import BeautifulSoup as B,Comment
from pathlib import Path
m=json.load(open('lib/ko-ui-copy.json'));t=json.load(open('lib/ko-titles.json'))
routes=['/','/experiences/','/journal/','/faq/','/contact/'];ids=['home','experiences','journal','faq','contact']
routes+=list(t)[1:33]+['/about/','/support/','/trade/']
ids=[k.strip('/') or 'home' for k in routes]
origin='https://kamehame-japan.com'
folder=Path(args.directory)
folder.mkdir(parents=True,exist_ok=True)
def snapshot(route):
 dest=folder/('home.html' if route=='/' else route.strip('/')+'.html')
 if not dest.exists():
  with urlopen(origin+('/en'+route if route!='/' else '/'),timeout=45) as resp:
   dest.write_bytes(resp.read())
 return B(dest.read_text(),'lxml')
style=folder/'current.css'
if not style.exists():
 href=snapshot('/').select_one('link[rel=stylesheet]')['href']
 assert re.fullmatch(r'/assets/[-a-zA-Z0-9_]+\.css',href)
 with urlopen(origin+href,timeout=45) as resp:
  style.write_bytes(resp.read())
css=style.read_text().replace('url(/','url('+origin+'/')
out='''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><title>KAMEHAME JAPAN · 한국어 검토용</title><style>'''+css+'''
html:lang(ko) body{word-break:keep-all;overflow-wrap:anywhere;font-family:"Apple SD Gothic Neo","Noto Sans CJK KR",system-ui,sans-serif}
html:lang(ko) main :is(h1,h2,h3,.hl){letter-spacing:-.035em;line-height:1.22}
html:lang(ko) main .hero h1{font-size:clamp(38px,6.1vw,94px)}
html:lang(ko) main .hero .hl{white-space:normal}
html:lang(ko) main .site-header{position:absolute;top:0}
html:lang(ko) .ko-screen:not(#view-home) main .site-header{position:relative;top:auto}
html:lang(ko) main .hero h1 .hl{font-weight:750}
.ko-screen{position:relative;padding-bottom:70px}
.ko-screen[hidden],main [hidden]{display:none!important}
.ko-review{position:fixed;inset:auto 0 0;background:#181a20;color:white;z-index:9999;font:13px/1.4 system-ui;text-align:center;padding:4px 0 env(safe-area-inset-bottom,4px)}
.ko-review div{display:flex;justify-content:center}
.ko-review button{color:white;border:0;padding:9px 2.5vw;cursor:pointer;font-weight:700}
.ko-review button[aria-pressed=true]{color:#ffd29d;border-bottom:3px solid #f17930}
.ko-review small{color:#ddd;font-size:10px}
.ko-screen a:not([data-target]){cursor:default}
.ko-screen .site-header .menu-button,.ko-screen .lc-arrow,.ko-screen .consent-reopen{display:none!important}
html:lang(ko) main .lc-track{overflow:auto;scroll-snap-type:x mandatory}
html:lang(ko) main .lc-slide{scroll-snap-align:start}
@media(max-width:600px){.ko-review button{padding:9px 2vw;font-size:12px}html:lang(ko) main .hero h1{font-size:clamp(32px,9.7vw,53px)}html:lang(ko) main h1{font-size:32px}html:lang(ko) main .hero-lede{font-size:15px}}
</style><body>'''
for i,path in enumerate(routes):
 b=snapshot(path).main
 b['lang']='ko'
 if i>4:
  for e in b.select('img'):
   e['loading']='lazy'
 for e in b.select('[id]'):
  e['id']=ids[i]+'-'+e['id']
 for el in b.select('script,iframe,style,noscript,template,link,meta'):el.decompose()
 for el in b.find_all(string=True):
  if isinstance(el,Comment) or el.find_parent('svg'):continue
  s=el.strip()
  if s in m:el.replace_with(str(el).replace(s,m[s]))
  elif re.search('[a-zA-Z]',s):raise ValueError('New English text on '+path+': '+s[:55])
 for el in b.find_all(True):
  for a in ['alt','placeholder','aria-label','title']:
   if el.has_attr(a) and el[a] in m:el[a]=m[el[a]]
  for a in list(el.attrs):
   if a.startswith('on') or a in ['action','formaction','srcset','target']:del el[a]
  if el.has_attr('src') and el['src'].startswith('/'):el['src']=origin+el['src']
  if el.name=='a':
   href=el.attrs.pop('href','').removeprefix('/en')
   if href in routes:el['data-target']=ids[routes.index(href)];el['href']='#'+el['data-target']
  if el.name=='button':el['type']='button'
  if el.find_parent('form') and el.name in ['input','button','textarea','select']:el['disabled']=''
 if path=='/journal/':
  for x in b.select('[class*="_tabs_"],[class*="_topics_"],[class*="_status_"]'):x.decompose()
 out+='<div class="ko-screen" id="view-'+ids[i]+'"'+(' hidden' if i else '')+'>'+str(b)+'</div>'
out+='<div class="ko-review"><select aria-label="페이지 선택" id="switch" style="color:#fff;background:#181a20;max-width:40%;font-size:12px">'+''.join('<option value="'+n+'">'+t[k]+'</option>' for n,k in zip(ids,routes))+'</select> <small>確認用・送信不可・要通信</small><div>'+''.join('<button data-target="'+a+'">'+z+'</button>' for a,z in zip(ids,['홈','체험 목록','여행 가이드','FAQ','문의하기']))+'''</div></div>
<script>
function change(){
 const id=Array.from(document.querySelectorAll('#switch option'),n=>n.value).includes(location.hash.slice(1))?location.hash.slice(1):'home'
 document.getElementById('switch').value=id; for(const n of document.querySelectorAll('.ko-screen'))n.hidden=n.id!=='view-'+id
 for(const n of document.querySelectorAll('.ko-review button'))n.setAttribute('aria-pressed',n.dataset.target===id)
 window.scrollTo({top:0,behavior:'instant'})
}
document.querySelectorAll('[data-target]').forEach(a=>a.onclick=e=>{e.preventDefault();location.hash=a.dataset.target;change()})
document.getElementById('switch').onchange=e=>{location.hash=e.target.value};window.onhashchange=change;change()
document.querySelectorAll('form').forEach(f=>f.onsubmit=e=>e.preventDefault())
const search=document.querySelector('#view-journal input')
const tags=Array.from(document.querySelectorAll('#view-journal [class*="_filters_"] button'))
const cards=Array.from(document.querySelectorAll('#view-journal a[class*="_card_"]'))
let tag=''
function filter(){
 const q=search.value.replaceAll(' ','').toLowerCase()
 cards.forEach(a=>a.hidden=!(a.textContent+' '+a.title).replaceAll(' ','').toLowerCase().includes(q)||!!tag&&!a.querySelector('small').textContent.startsWith(tag))
 document.querySelector('#view-journal [role=status] span').textContent='글 '+cards.filter(a=>!a.hidden).length+'개'
}
tags.forEach((a,i)=>a.onclick=()=>{tag=i?a.textContent:'';tags.forEach(b=>b.setAttribute('aria-pressed',b===a));filter()})
search.oninput=filter
</script></body></html>'''
(folder/'preview.html').write_text(out)
