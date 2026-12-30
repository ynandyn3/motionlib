"""Read only the public Atlas agent endpoints. Keep response caches outside the web build."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json,subprocess,time,re
root = Path('.cache/atlas')
root.mkdir(parents=True,exist_ok=True)
def get(key, route):
    assert route.startswith('/api/public/atlas') and re.fullmatch('[a-z0-9-]+',key)
    path=root/(key+'.json')
    if path.exists(): return json.loads(path.read_text())
    for i in range(4):
        response=subprocess.run(['curl','-fsSL','--max-time','35','https://atlas.letz.ai'+route],capture_output=True)
        if response.returncode==0:
            try: data=json.loads(response.stdout)
            except ValueError: pass
            else:
                path.write_bytes(response.stdout)
                return data
        time.sleep(2**i)
    raise RuntimeError(route+' '+str(response.stderr))
def detail(entry):
    d=get(entry['slug'],entry['resource'])
    assert d['canonicalSlug']==entry['slug'] and d.get('prompt'),entry['slug']
    time.sleep(.16)
if __name__=='__main__':
    meta=get('manifest','/api/public/atlas')
    items=[]
    route=meta['catalog']+'?limit=100'
    while route:
        data=get('list'+str(len(items)),route)
        assert data['offset']==len(items)
        items+=data['effects']
        route=data['next']
    assert len(items)==len({d['slug'] for d in items})==meta['total']
    (root/'index.json').write_text(json.dumps(items,ensure_ascii=False))
    print(len(items),'catalog entries',flush=True)
    with ThreadPoolExecutor(5) as pool:
        pending=[pool.submit(detail,d) for d in items]
        for i,f in enumerate(pending,1):
            if i%50==0:print(i,flush=True)
            if f.exception():print(f.exception(),flush=True)
    assert all(not f.exception() for f in pending)
