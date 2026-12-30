"""Build the reference catalog from reviewed Motion Prompt code and the public Atlas API."""
from pathlib import Path
import json,subprocess,hashlib,shutil
import vibe
load=lambda p:json.loads(p.read_text())
out=Path('library/effects')
mp=Path('.cache/motion-prompt')
atlas=Path('.cache/atlas')
sha=subprocess.check_output(['git','-C',str(mp),'rev-parse','HEAD'],text=True).strip()
assert sha=='258f5f35016d1e2104aac9201f24df7a521cbe52','Review new upstream code before updating the commit pin'
subprocess.run(['git','-C',str(mp),'diff','--exit-code','HEAD','--','packs','assets/runtime.js','api/v1/catalog.json'],check=True)
mpout=out/'motion-prompt'
mpout.mkdir(parents=True,exist_ok=True)
for file in ('LICENSE','THIRD-PARTY-NOTICES.md','assets/runtime.js'):
    shutil.copyfile(mp/file,mpout/Path(file).name)
data=load(mp/'api/v1/catalog.json')
packs={p['pack']:p for p in data['packs']}
for name,pack in packs.items():
    source=mp/'packs'/name
    target=mpout/name
    target.mkdir(exist_ok=True)
    shutil.copyfile(source/'pack.js',target/'pack.js')
    if (source/'img').is_dir():
        for file in (source/'img').glob('*.webp'):
            (target/'img').mkdir(exist_ok=True)
            shutil.copyfile(file,target/'img'/file.name)
effects=[]
for m in data['elements']:
    pack=packs[m['pack']]
    zh='zh-Hans'
    cat=next(c for c in pack['categories'] if c['slug']==m['category'])
    effects.append(dict(id='mp-'+m['id'],name=m['name'][zh],title=m['name']['en'],source='motion',group=pack['title'][zh],category=cat[zh],tags=m['tags'],
        summary=m['meaning'][zh],prompt=m['ask'][zh],english=m['ask']['en'],spec=m['spec']['en'],url=data['site']+'#'+m['id'],
        preview=dict(pack=m['pack'],index=int(m['no'])-1,width=m['width'],height=m['height'],cycle=m['cycle'])))
assert len(effects)==data['count']==264
translations=load(Path('scripts/effects/atlas-zh.json'))
chapters=['边缘与特征','蒙版与控制','颜色与量化','印刷与抖动','视频与故障','空间与光学','滤镜与运动','AI 工作流']
for i in load(atlas/'index.json'):
    slug=i['slug']
    a=load(atlas/(slug+'.json'))
    assert a['canonicalSlug']==slug and a['article']==i['article']
    zh,recipe=translations[slug]
    chapter=i['chapter']
    effects.append(dict(id='atlas-'+slug,name=zh,title=i['title'],source='atlas',group='数字技术' if chapter else '历史效果',category=chapters[chapter-1] if chapter else i['decade'],tags=[i['era'],i['kind'],slug],
        url='https://atlas.letz.ai'+i['article'],prompt=a['prompt'],preview=dict(recipe=recipe,width=480,height=270,cycle=5)))
assert len(effects)==len(set(e['id'] for e in effects))==768
vmout=out/'vibe-motion'
vm=list(vibe.entries(vmout))
effects.extend(vm)
assert len(effects)==len(set(e['id'] for e in effects))==787
assert all(e['prompt'].strip() for e in effects)
result=''.join(json.dumps(e,ensure_ascii=False,separators=(',',':'))+'\n' for e in effects)
(out/'catalog.json').write_text('[\n'+',\n'.join(result.split('\n')[:-1])+'\n]\n')
meta=dict(version='1.1.0',vibeCommit=vibe.PIN,motionCommit=sha,motionVersion=data['version'],atlasAPI='https://atlas.letz.ai/api/public/atlas',atlasSchema=load(atlas/'manifest.json')['schemaVersion'],sizes={'motion':264,'atlas':504,'vibe':len(vm)})
meta['sha256']={str(p.relative_to(out)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted([out/'catalog.json',*mpout.rglob('*'),*vmout.glob('*.mp4')]) if p.is_file() and not p.name.startswith('.')}
(out/'manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
