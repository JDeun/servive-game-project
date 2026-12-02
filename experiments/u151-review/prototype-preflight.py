"""Bounded U151 preflight of the frozen prototype; no human UX claims.

Run from any working directory, using an explicitly chosen browser executable:
    python prototype-preflight.py --browser /path/to/chromium --node node --output /tmp/u151-preflight.json
The script derives the repository from its own location and serves port 4184.
It refuses to run the browser checks if frozen prototype source pins differ.
"""
import argparse,datetime,hashlib,importlib.metadata,json,os,pathlib,platform,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2]
BASELINE_COMMIT='95f91853d1405fc02c80320226ed494f8931a314'
SOURCE_PINS={'prototype/server.mjs': 'de3982d97d0a60a8b8be66ccee2c45137bd9bf46', 'prototype/index.html': 'f7c5dfb38ee500ec04365df52ca39a5d6b546ab6', 'prototype/style.css': '98ca1dd545dc9afb26a54a3aa5430ee0e30c77b1', 'prototype/app.mjs': 'e4f23ba5813730e234dbc4b07a04ae12df92eda6', 'prototype/model.mjs': '99c3f194c388cc5e1f7c4ffff0a268936cadb1ee'}
PORT=4184
URL=f'http://127.0.0.1:{PORT}/'
def arguments():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--node',default='node',help='Node executable path or command from PATH (default: node)')
 parser.add_argument('--browser',required=True,help='Explicit local Chromium or Chromium Headless Shell executable path')
 parser.add_argument('--output',default=str(pathlib.Path(__file__).resolve().with_name('prototype-preflight-results.json')),help='Result JSON path; server log and screenshots are written beside it')
 return parser.parse_args()
def source_pin_validation():
 files={}
 for relative,expected in SOURCE_PINS.items():
  try:
   actual=subprocess.check_output(['git','hash-object','--',relative],cwd=ROOT,text=True,stderr=subprocess.DEVNULL).strip()
  except subprocess.CalledProcessError:
   actual=None
  files[relative]={'expectedBlob':expected,'actualBlob':actual,'matches':actual==expected}
 return {'baselineCommit':BASELINE_COMMIT,'method':'Current source Git blobs compared with fixed baseline pins','allMatch':all(f['matches'] for f in files.values()),'files':files}
def sha(b):return hashlib.sha256(b).hexdigest()
def active(page):
 return page.evaluate("""()=>{const e=document.activeElement,s=getComputedStyle(e);return {tag:e.tagName,text:e.tagName==='BODY'?'':e.textContent.trim(),ariaLabel:e.getAttribute('aria-label'),role:e.getAttribute('role'),focusVisible:e.matches(':focus-visible'),outlineStyle:s.outlineStyle,outlineWidth:s.outlineWidth}}""")
def storage_digest(page):
 entries=page.evaluate("()=>Object.entries(localStorage).filter(([k])=>k.startsWith('servive-prototype-v1:')).sort(([a],[b])=>a.localeCompare(b))")
 return {'entries':len(entries),'sha256':sha(json.dumps(entries,ensure_ascii=False,separators=(',',':')).encode())}
def overflow(page):
 return page.evaluate("()=>({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,noHorizontalOverflow:document.documentElement.scrollWidth<=innerWidth})")
def main():
 args=arguments()
 OUT=pathlib.Path(args.output).expanduser().resolve()
 OUT.parent.mkdir(parents=True,exist_ok=True)
 BASE=OUT.parent
 NODE=args.node
 BROWSER=str(pathlib.Path(args.browser).expanduser().resolve())
 report={'study':'U151-existing-prototype-preflight','baselineCommit':BASELINE_COMMIT,'repositoryHead':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip(),'originalSourcePins':dict(SOURCE_PINS),'recordedUtc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'scope':'bounded automated browser preflight, not a human playtest, actual touch-device test or accessibility certification','humanParticipants':0,'environment':{'python':platform.python_version(),'pythonPlaywright':importlib.metadata.version('playwright'),'node':subprocess.check_output([str(NODE),'--version'],text=True).strip(),'platform':platform.platform(),'browserExecutable':BROWSER},'serverCommand':[str(NODE),'prototype/server.mjs'],'serverEnvironment':{'PORT':str(PORT)},'viewports':[],'findings':[],'repositoryChanged':False}
 log=OUT.with_name(OUT.stem+'-server.log')
 server=None
 try:
  report['sourcePinValidation']=source_pin_validation()
  if not report['sourcePinValidation']['allMatch']:raise RuntimeError('Frozen prototype source pins differ from the fixed baseline; browser preflight was not run')
  if not BROWSER or not pathlib.Path(BROWSER).is_file():raise RuntimeError('--browser must name an existing verified local Chromium executable')
  report['environment']['browserSha256']=sha(pathlib.Path(BROWSER).read_bytes())
  with log.open('w') as logs:
   server=subprocess.Popen([str(NODE),'prototype/server.mjs'],cwd=ROOT,env={**os.environ,'PORT':str(PORT)},stdout=logs,stderr=logs)
   ready=False
   for _ in range(60):
    if server.poll() is not None:raise RuntimeError('Original prototype server exited: '+log.read_text())
    try:
     with urllib.request.urlopen(URL,timeout=1) as r:ready=r.status==200
    except Exception:pass
    if ready:break
    time.sleep(.1)
   if not ready:raise RuntimeError('Original prototype server did not start')
   with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path=BROWSER,args=['--no-sandbox'])
    report['environment']['browserVersion']=browser.version
    for width,height in [(1280,900),(390,844)]:
     ctx=browser.new_context(viewport={'width':width,'height':height},locale='ko-KR')
     page=ctx.new_page();page.set_default_timeout(12000)
     errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
     run={'viewport':{'width':width,'height':height},'checks':[],'measurements':{},'findings':[]}
     def check(name,passed,details=None):
      row={'name':name,'passed':bool(passed)}
      if details is not None:row['details']=details
      run['checks'].append(row)
     page.goto(URL,wait_until='networkidle')
     page.get_by_role('button',name='예시 가방 불러오기',exact=True).wait_for()
     semantics=page.evaluate("""()=>({title:document.title,language:document.documentElement.lang,mainCount:document.querySelectorAll('main').length,h1:[...document.querySelectorAll('h1')].map(e=>e.textContent),unlabelledEnabledButtons:[...document.querySelectorAll('button:not([disabled])')].filter(e=>!e.textContent.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).length})""")
     run['measurements']['documentSemantics']=semantics
     check('document has Korean title/language, one main and one nonempty h1',bool(semantics['title']) and semantics['language']=='ko' and semantics['mainCount']==1 and len(semantics['h1'])==1 and bool(semantics['h1'][0]),semantics)
     check('enabled controls have visible text or an explicit label',semantics['unlabelledEnabledButtons']==0)
     stages={'preparation':overflow(page)}
     focus=[]
     for _ in range(4):page.keyboard.press('Tab');focus.append(active(page))
     run['measurements']['initialKeyboardTabSequence']=focus
     check('initial keyboard focus reaches named enabled buttons with visible focus outline',all(f['tag']=='BUTTON' and (f['text'] or f['ariaLabel']) and f['focusVisible'] and f['outlineWidth']!='0px' for f in focus),focus)
     page.get_by_role('button',name='예시 가방 불러오기',exact=True).click()
     page.get_by_role('button',name='이 구성으로 시작',exact=True).click()
     page.get_by_text('집 · D1 18:00',exact=True).wait_for()
     stages['started']=overflow(page)
     before=page.locator('.status h2').inner_text();before_save=storage_digest(page)
     map_button=page.get_by_role('button',name='지도',exact=True);map_button.focus();focus_before=active(page);page.keyboard.press('Enter')
     page.get_by_role('img',name='알려진 장소와 연결의 개념 지도',exact=True).wait_for()
     focus_after=active(page);page.keyboard.press('Tab');focus_next=active(page)
     run['measurements']['mapActivationFocus']={'before':focus_before,'after':focus_after,'nextTab':focus_next}
     check('keyboard Enter opens map with accessible image name',page.get_by_role('img',name='알려진 장소와 연결의 개념 지도',exact=True).count()==1)
     if focus_after['tag']=='BODY':
      run['findings'].append({'id':'F01','priorityCandidate':'P1','observed':'Keyboard activation of 지도 rebuilds the DOM and focus falls to BODY; next Tab goes to 장소·행동.','evidence':run['measurements']['mapActivationFocus'],'interpretation':'Focus continuity risk for keyboard tasks; no screen-reader or human effect measured. Product unchanged.'})
     stages['map']=overflow(page)
     nav=page.locator('nav').evaluate("""n=>({ariaLabel:n.getAttribute('aria-label'),buttons:[...n.querySelectorAll('button')].map(b=>({text:b.textContent,activeClass:b.classList.contains('active'),ariaCurrent:b.getAttribute('aria-current'),ariaPressed:b.getAttribute('aria-pressed'),ariaSelected:b.getAttribute('aria-selected')}))})""")
     run['measurements']['navigationSemantics']=nav
     current=[b for b in nav['buttons'] if b['activeClass']]
     if current and all(b['ariaCurrent'] is None and b['ariaPressed'] is None and b['ariaSelected'] is None for b in current):
      run['findings'].append({'id':'F02','priorityCandidate':'review','observed':'Selected navigation panel is represented by CSS active class; active button has no aria-current/pressed/selected marker.','evidence':current,'interpretation':'Programmatic selection cue candidate for later UX/accessibility review; no assistive-technology test or compliance finding.'})
     page.get_by_role('button',name='정보',exact=True).click()
     page.get_by_text('역 앞 집결 예정',exact=False).first.wait_for()
     stages['information']=overflow(page)
     after=page.locator('.status h2').inner_text();after_save=storage_digest(page)
     check('map and information navigation preserve visible game clock',before==after,{'before':before,'after':after})
     check('map and information navigation preserve committed storage bytes',before_save==after_save,{'before':before_save,'after':after_save})
     page.screenshot(path=str(BASE/f'u151-prototype-information-{width}.png'),full_page=True)
     page.get_by_role('button',name='장소·행동',exact=True).click()
     page.get_by_role('button',name='관리실 방향으로 이동',exact=False).click()
     page.get_by_text('관리실 · D1 18:15',exact=True).wait_for()
     committed_clock=page.locator('.status h2').inner_text();committed_meta=page.locator('.status .meta').inner_text();committed_save=storage_digest(page)
     check('original move command commits expected visible location and time',committed_clock=='관리실 · D1 18:15',{'status':committed_clock,'meta':committed_meta})
     page.reload(wait_until='networkidle')
     page.get_by_role('button',name='저장된 회차 이어하기',exact=True).click()
     page.get_by_text('관리실 · D1 18:15',exact=True).wait_for()
     restored_clock=page.locator('.status h2').inner_text();restored_meta=page.locator('.status .meta').inner_text();restored_save=storage_digest(page)
     stages['restored']=overflow(page)
     check('reload and explicit continue restore committed public state',restored_clock==committed_clock and restored_meta==committed_meta,{'before':{'status':committed_clock,'meta':committed_meta},'after':{'status':restored_clock,'meta':restored_meta}})
     check('reload preserves exact committed save bytes',restored_save==committed_save,{'before':committed_save,'after':restored_save})
     check('no horizontal overflow at all visited task stages',all(v['noHorizontalOverflow'] for v in stages.values()),stages)
     check('no uncaught page errors',not errors,errors)
     run['measurements']['overflowStages']=stages
     run['summary']={'checksPassed':sum(x['passed'] for x in run['checks']),'checksTotal':len(run['checks']),'findings':len(run['findings'])}
     report['viewports'].append(run);ctx.close()
    browser.close()
  allchecks=[c for v in report['viewports'] for c in v['checks']]
  report['findings']=[dict(f,viewport=v['viewport']) for v in report['viewports'] for f in v['findings']]
  report['summary']={'viewports':len(report['viewports']),'passed':sum(c['passed'] for c in allchecks),'total':len(allchecks),'distinctFindings':sorted({f['id'] for v in report['viewports'] for f in v['findings']}),'humanParticipants':0}
  report['status']='completed_with_findings' if report['summary']['distinctFindings'] else 'completed'
 except Exception as e:
  report['status']='blocked_or_incomplete';report['error']=str(e)
 finally:
  if server and server.poll() is None:
   server.terminate()
   try:server.wait(timeout=4)
   except subprocess.TimeoutExpired:server.kill();server.wait()
  report['trackedRepositoryDiff']=subprocess.check_output(['git','diff','--name-only'],cwd=ROOT,text=True).splitlines()
  report['repositoryChanged']=bool(report['trackedRepositoryDiff'])
  OUT.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
  print(json.dumps({'status':report['status'],'summary':report.get('summary'),'error':report.get('error'),'report':str(OUT)},ensure_ascii=False))
if __name__=='__main__':main()

