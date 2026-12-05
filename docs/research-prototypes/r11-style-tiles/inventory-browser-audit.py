"""R11 VD02 exact-document browser test. No network or game authority."""
import argparse, hashlib, json
from pathlib import Path
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser(); p.add_argument('--html',type=Path,default=Path(__file__).with_name('inventory.html'));p.add_argument('--chromium',default='/usr/bin/chromium');p.add_argument('--out',type=Path,required=True);p.add_argument('--previews',type=Path);args=p.parse_args()
if args.out.exists(): raise SystemExit('Refusing to overwrite audit result')
raw=args.html.read_bytes();html=raw.decode('utf-8');checks=[];layouts=[];errors=[]
def check(name,ok,**data):
    checks.append(dict(id=name,pass_=bool(ok),**data))
def projection(page): return page.evaluate('''()=>{const s=vd02.snapshot();return {selected:s.selected,draft:s.draft,items:s.items,shelf:s.shelf,mass:vd02.mass(s.items)/1000,clock:s.clock,receipts:s.receipts,focus:s.focus}}''')
def world(v):return {k:v[k] for k in ['items','shelf','mass','clock','receipts']}
def choose(page,id):page.locator(f'[data-item="{id}"]').click()
def cell(page,x,y):page.locator(f'[data-key="cell-{x}-{y}"]').click()
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=args.chromium,headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900});page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(html,wait_until='load');base=projection(page)
    check('initial_fixture',base['mass']==2.34 and base['clock']=='08:40' and len(base['items'])==6 and base['shelf']==['tin'] and sum(i.get('reserved',False) for i in base['items'])==1)
    if args.previews:args.previews.mkdir(parents=True,exist_ok=True)
    for style in 'abc':
        page.locator(f'#styles [data-style="{style}"]').click();page.locator('#reset').click()
        check(style+'-same-initial',projection(page)==base and page.locator('#grid .cell').count()==24 and page.locator('#grid .object').count()==6)
        if args.previews:page.screenshot(path=str(args.previews/f'{style}-initial.png'),full_page=True)
        cell(page,5,2);v=projection(page);check(style+'-draft',world(v)==world(base) and v['draft']['valid'] and page.locator('.preview').count()==1)
        next_style={'a':'b','b':'c','c':'a'}[style];page.locator(f'#styles [data-style="{next_style}"]').click();check(style+'-style-state-invariance',projection(page)==v and page.locator('#styles button[aria-pressed="true"]').count()==1);page.locator(f'#styles [data-style="{style}"]').click()
        if args.previews:page.screenshot(path=str(args.previews/f'{style}-draft.png'),full_page=True)
        page.locator('#cancel').click();v=projection(page);check(style+'-cancel',world(v)==world(base) and v['draft'] is None and page.locator('.preview').count()==0)
        page.locator('#reset').click();cell(page,5,2);choose(page,'tin');check(style+'-selection-keeps-draft',projection(page)['draft']['id']=='water' and projection(page)['selected']=='tin');page.locator('#confirm').click();v=projection(page);check(style+'-confirm-move',v['draft'] is None and next(i for i in v['items'] if i['id']=='water')['x']==5 and next(i for i in v['items'] if i['id']=='water')['y']==2 and v['mass']==2.34 and v['clock']==base['clock'] and len(v['receipts'])==1 and v['shelf']==['tin'])
        page.locator('#reset').click();cell(page,1,0);v=projection(page);check(style+'-collision',world(v)==world(base) and not v['draft']['valid'] and page.locator('#confirm').is_disabled())
        page.locator('#reset').click();cell(page,5,3);v=projection(page);check(style+'-boundary',world(v)==world(base) and not v['draft']['valid'] and page.locator('#confirm').is_disabled())
        page.locator('#reset').click();choose(page,'spare');cell(page,5,3);v=projection(page);check(style+'-reserved',world(v)==world(base) and v['draft'] is None and '자유 대상이 아닙니다' in page.locator('#message').inner_text() and '예약' in page.locator('#detail').inner_text())
        page.locator('#reset').click();choose(page,'tin');cell(page,5,3);before=projection(page);page.locator('#confirm').click();v=projection(page);check(style+'-source-transfer',world(before)==world(base) and v['shelf']==[] and v['mass']==2.42 and len(v['items'])==7 and len(v['receipts'])==1 and v['clock']==base['clock'])
        page.locator('#reset').click();page.locator('[data-key="item-tin"]').focus();page.keyboard.press('Tab');entry=page.evaluate('document.activeElement.dataset.key');page.keyboard.press('End');page.keyboard.press('ArrowDown');page.keyboard.press('ArrowDown');target=page.evaluate('document.activeElement.dataset.key');page.keyboard.press('Enter');v=projection(page);page.keyboard.press('Tab');exit=page.evaluate('document.activeElement.id');check(style+'-keyboard',entry=='cell-0-0' and target=='cell-5-2' and v['draft']['valid'] and exit=='confirm' and world(v)==world(base),entry=entry,target=target,exit=exit)
        page.locator('#reset').click()
        for width,height in [(1440,900),(820,900),(390,844),(320,640)]:
            for zoom in [1,1.25]:
                page.set_viewport_size({'width':width,'height':height});page.evaluate('(z)=>document.documentElement.style.fontSize=(z*100)+"%"',zoom)
                rec=page.evaluate('''()=>{const d=document.documentElement,grid=document.querySelector('#grid'),wrap=document.querySelector('.grid-wrap'),buttons=[...document.querySelectorAll('button')],objs=[...document.querySelectorAll('.object')];return {documentWidth:d.scrollWidth,viewport:d.clientWidth,gridWidth:grid.scrollWidth,gridWrapperWidth:wrap.clientWidth,minCellWidth:Math.min(...[...grid.querySelectorAll('.cell')].map(n=>n.getBoundingClientRect().width)),minCellHeight:Math.min(...[...grid.querySelectorAll('.cell')].map(n=>n.getBoundingClientRect().height)),objectOverflow:objs.filter(n=>n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1).length,buttonOverflow:buttons.filter(n=>n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1).length,gridTop:Math.round(grid.getBoundingClientRect().top+scrollY)}}''')
                rec.update(style=style,width=width,height=height,textScale=zoom);layouts.append(rec)
                check(f'{style}-layout-{width}-{zoom}',rec['documentWidth']<=rec['viewport']+1 and rec['minCellWidth']>=44 and rec['minCellHeight']>=44 and rec['objectOverflow']==0 and rec['buttonOverflow']==0)
                if args.previews and width==320 and zoom==1.25:page.screenshot(path=str(args.previews/f'{style}-320-enlarged.png'),full_page=True)
        page.set_viewport_size({'width':1440,'height':900});page.evaluate('document.documentElement.style.fontSize="100%"');page.evaluate('scrollTo(0,0)')
    check('no-pageerrors',not errors,errors=errors)
    version=browser.version;browser.close()
result={'scope':'exact authored HTML loaded using Playwright set_content; file:// and loopback navigation blocked by browser policy; URL-order navigation not verified; not product or human test','htmlGitBlob':hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest(),'htmlSha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'browser':version,'checks':checks,'layouts':layouts,'passed':sum(c['pass_'] for c in checks),'total':len(checks),'humanParticipants':0}
args.out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:result[k] for k in ['htmlGitBlob','htmlSha256','bytes','browser','passed','total']},ensure_ascii=False));print('FAILURES:',[x for x in checks if not x['pass_']]);print('layout extrema:',{k:[min(x[k] for x in layouts),max(x[k] for x in layouts)] for k in ['gridTop','minCellWidth','minCellHeight','objectOverflow','buttonOverflow']});print('320 grid', [x for x in layouts if x['width']==320])
