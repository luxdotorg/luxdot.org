"""Generate responsive display derivatives via ImageMagick; preserve original archival files.
Run manually when originals change. No artwork is synthesized or replaced."""
from pathlib import Path
import subprocess,re,json,sys
ROOT=Path(__file__).resolve().parents[1]
P={
'assets/images/urania-goltzius.jpg':['urania-nassau.html'],
'assets/images/memory/edith-stein-student.jpg':['edith-stein.html'],
'assets/druze-hikma-manuscript.jpg':['druze-hikma.html'],
'assets/al-hakim-mosque-cairo.jpg':['druze-hikma.html'],
'assets/reiderland-map-1842.jpg':['reiderland-live.html'],
'assets/images/memory/santanna-monument.jpg':['stazzema-memory.html']}
def width(p):return int(subprocess.check_output(['magick','identify','-ping','-format','%w',str(p)],stderr=subprocess.DEVNULL).decode())
out=[]
for src,pages in P.items():
 original=ROOT/src;dest=ROOT/'assets/perf'/ (original.stem+'-display.webp')
 if '--check' not in sys.argv:
  subprocess.run(['magick',str(original),'-auto-orient','-resize','1400x1400>','-strip','-quality','85',str(dest)],check=True,stderr=subprocess.DEVNULL)
 assert dest.exists()
 ow,dw=width(original),width(dest)
 assert dw<=ow
 for name in pages:
  p=ROOT/name;s=p.read_text();count=0
  def patch(m):
   global count
   tag=m.group(0)
   if not re.search(r'\bsrc=["\']/?'+re.escape(src)+r'["\']',tag):return tag
   count+=1
   setstr='/'+dest.relative_to(ROOT).as_posix()+' '+str(dw)+'w'
   if ow>dw:setstr+=', /'+src+' '+str(ow)+'w'
   if 'data-lx-perf-image' not in tag:
    if 'srcset=' in tag:return tag
    extra=' data-lx-perf-image="1" srcset="'+setstr+'" sizes="(max-width: 760px) 100vw, 1100px"'
    if 'decoding=' not in tag:extra+=' decoding="async"'
    end='/>' if tag.endswith('/>') else '>'
    tag=tag[:-len(end)].rstrip()+extra+end
   return tag
  result=re.sub(r'<img\b[^>]*>',patch,s,flags=re.I)
  assert count,(name,src)
  if '--check' in sys.argv:assert result==s,(name,src)
  else:p.write_text(result)
 out.append({'original':src,'display':dest.relative_to(ROOT).as_posix(),'original_bytes':original.stat().st_size,'display_bytes':dest.stat().st_size,'original_width':ow,'display_width':dw})
meta={'images':out,'original_bytes':sum(x['original_bytes'] for x in out),'display_bytes':sum(x['display_bytes'] for x in out)}
p=ROOT/'data/performance-images.json';v=json.dumps(meta,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert p.read_text()==v
else:p.write_text(v)
print(meta['original_bytes'],'original bytes;',meta['display_bytes'],'display derivative bytes')
