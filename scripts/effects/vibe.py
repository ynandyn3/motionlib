"""Build private reference previews from the reviewed Vibe Motion README. Never run upstream code."""
from pathlib import Path
from hashlib import sha256
import re, subprocess, json, os

PIN = 'f558ec411484b7b20893dff0a1d4408dd386044c'
BASE = 'https://github.com/vibe-motion/skills/tree/' + PIN + '/'
CACHE = Path('.cache/motionface')
REPO = CACHE / 'skills'
EXTERNAL = {
    '3dbc047456374640bd00a078e22a5008.gif': '69657aac3f674f48bfe46ec930e8dcca1b5d7ea1489a700d4e63e0a9fdfd5134',
    '916118e2be5c4b33a8c16f35a3b12200.gif': 'cea965c5be470d6af8b67e742346dfb748871ec90146930934b50b860d16498c',
    '96d88ab6cb9a4e1ca76abd73db08d888.gif': 'bbe7bc92574359d43a377766148b3254aaeecf5b85142ca2cd751a3a1de66655',
    'boids.gif': '7989f0c1c36f776e52abcece452bf83cd1309e5f08a068d13027707ec925ea2a'
}
def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def inputs():
    assert subprocess.check_output(['git','-C',REPO,'rev-parse','HEAD'],text=True).strip()==PIN
    subprocess.run(['git','-C',REPO,'diff','--exit-code','HEAD'],check=True)
    readme=(REPO/'README.md').read_text()
    demos={}
    for section in readme.split('\n### ')[1:]:
        name=section.splitlines()[0].strip()
        for link in re.findall(r'(?:src="|\]\()([^"\s)]+\.gif)',section):
            key=name
            if name=='brand-launch-video-star':
                key=Path(link).stem
            if name=='鱼群模拟':
                key='threejs-boids'
            if link.startswith('https://'):
                src=CACHE/('boids.gif' if key=='threejs-boids' else Path(link).name)
                if not src.exists():
                    subprocess.run(['curl','-fLsS','--max-time','60',link,'-o',src],check=True)
                assert digest(src)==EXTERNAL[src.name]
            else:
                src=REPO/link
                link='https://github.com/vibe-motion/skills/blob/'+PIN+'/'+link
            assert key not in demos
            demos[key]=(src,link)
    assert len(demos)==18
    return demos

def probe(path):
    return json.loads(subprocess.check_output([os.environ['FFPROBE'],'-v','error','-select_streams','v:0',
        '-show_entries','stream=width,height,duration,nb_frames','-of','json',path]))['streams'][0]

def encode(dest):
    ff=next(Path('node_modules/.pnpm').glob('@remotion+compositor-darwin-arm64@4.0.549/node_modules/@remotion/compositor-darwin-arm64/ffmpeg'))
    dest.mkdir(exist_ok=True)
    results={}
    for key,(src,link) in inputs().items():
        target=dest/(key+'.mp4')
        if not target.exists() or target.stat().st_mtime < src.stat().st_mtime:
            tmp=target.with_suffix('.part.mp4')
            subprocess.run([ff,'-loglevel','error','-y','-i',src,'-an','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2',
                '-fps_mode','vfr','-pix_fmt','yuv420p','-c:v','libx264','-crf','18','-g','15','-movflags','+faststart',tmp],
                env=dict(os.environ,DYLD_LIBRARY_PATH=str(ff.parent.resolve())),check=True)
            tmp.replace(target)
        a,b=probe(src),probe(target)
        assert int(a['nb_frames'])==int(b['nb_frames'])>1 and abs(float(a['duration'])-float(b['duration']))<0.055,(key,a,b)
        results[key]=dict(video='vibe-motion/'+target.name,width=b['width'],height=b['height'],cycle=round(float(b['duration']),3),
            original=link,originalSha256=digest(src))
    return results

def entries(dest):
    videos=encode(dest)
    notes=json.loads(Path('scripts/effects/vibe-zh.json').read_text())
    assert set(notes)==set(videos)|{'disney-animation-rule-skill'}
    assert {p.parent.name for p in REPO.glob('*/SKILL.md')}=={
        key if key in ('disney-animation-rule-skill',) or (REPO/key).is_dir() else 'brand-launch-video-star'
        for key in notes if key!='threejs-boids'}
    for key,(name,title,group,category,tags,brief,action,credit) in notes.items():
        skill=key if (REPO/key).is_dir() else 'brand-launch-video-star'
        url='https://github.com/vibe-motion/threejs-boids' if key=='threejs-boids' else BASE+skill
        preview=videos.get(key,dict(principles=True,width=800,height=450,cycle=3))
        prompt=f'参考「{name}」制作一段约 {preview["cycle"]:g} 秒的可编辑 Remotion 动效。{action}\n把素材、文案、画幅和时长作为参数，使用帧号驱动时序。先核对并复用兼容的运动源码，保留原有运动细节，输出可播放审稿。\n实现参考 {url}'
        yield dict(id='vm-'+key,source='vibe',name=name,title=title,group=group,category=category,
            tags=tags.split()+['Motion Face','MotionFace','vibe-motion',skill if key!='threejs-boids' else key],
            summary=brief,prompt=prompt,promptOrigin='本地编写',url=url,credit=credit,preview=preview)

if __name__=='__main__':
    print(len(encode(Path('library/effects/vibe-motion'))))
