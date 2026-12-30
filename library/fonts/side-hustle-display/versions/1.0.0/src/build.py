"""Build the two rows of angular cover lettering. Only needs fonttools==4.59.0."""
from pathlib import Path
from math import hypot
from fontTools.fontBuilder import FontBuilder
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.ttGlyphPen import TTGlyphPen

fb = FontBuilder(960, isTTF=True)
glyphs, widths, cmap = {}, {}, {}
def start(ch, x, advance, lower=False):
    global pen, solid, origin, name, scale, baseline
    name = 'uni%04X' % ord(ch) if ch else '.notdef'
    if ch:
        cmap[ord(ch)] = name
    origin = x
    scale, baseline = (6,378) if lower else (8,198)
    widths[name] = advance * scale
    pen = TTGlyphPen(None)
    solid = TTGlyphPen(None)

def xy(p):
    return (round((p[0] - origin)*scale), round((baseline-p[1])*scale))

def end():
    glyphs[name] = pen.glyph()
    if name not in ('.notdef', 'uni0020'):
        glyphs[name+'.solid'] = solid.glyph()
        widths[name+'.solid'] = widths[name]

def shape(coords, radius=0.65, hole=False):
    pts = list(zip(coords[::2], coords[1::2]))
    area = sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(pts,pts[1:]+pts[:1]))
    if (area < 0) != hole:
        pts.reverse()
    for i,p in enumerate(pts):
        def toward(q):
            a,b = q[0]-p[0], q[1]-p[1]
            k = min(0.43, radius / hypot(a,b))
            return xy((p[0]+k*a, p[1]+k*b))
        for path in ([pen] if hole else [pen,solid]):
            (path.lineTo if i else path.moveTo)(toward(pts[i-1]))
            path.qCurveTo(xy(p),toward(pts[(i+1)%len(pts)]))
    pen.closePath()
    if not hole:
        solid.closePath()

def oval(p, segments, hole=False):
    for path in ([pen] if hole else [pen,solid]):
        path.moveTo(xy(p))
        for c,q in segments:
            path.qCurveTo(xy(c), xy(q))
        path.closePath()

# Two reference sizes share a common em and baseline. Each outline is local to its glyph.
def window(x,y,w,h,slant=0):
    shape([x,y,x+w,y-slant,x+w+.4,y+h-slant,x+.4,y+h],.3,True)

start('',0,80)
shape([6,95,74,95,74,188,6,188])
window(15,104,50,75)
end()
start(' ',0,32)
end()
start('A',7,94)
shape([11,192,49,100,75,98,97,161,98,187,75,194,69,172,50,175,42,199],1)
shape([54,151,61,129,66,150],.3,True)
end()
start('I',101,49)
shape([100,107,146,104,146,125,136,126,137,168,148,167,149,189,
       105,196,103,171,112,170,111,128,101,129])
end()
start('副',150,105)
shape([154,94,209,88,209,106,155,111])
shape([158,115,206,110,207,135,160,141])
window(175,123,14,6,1)
shape([152,146,209,139,213,141,215,191,157,199])
for x,y in [(169,158),(190,156),(171,174),(191,172)]:
    window(x,y,7,7,1)
shape([215,105,228,104,228,161,216,162])
shape([233,90,251,89,251,187,225,196,220,172,233,170])
end()
start('业',255,92)
shape([256,122,270,117,279,137,277,104,297,103,298,165,304,164,
       303,94,324,94,323,135,335,114,351,123,333,154,323,148,323,163,
       345,162,345,188,258,193,257,168,279,166,279,151,266,157])
end()
start('，',347,32)
oval((351,181), [((351,169),(362,170)), ((373,171),(372,183)),
                 ((371,196),(352,205)), ((347,202),(348,201)),
                 ((354,195),(356,190)), ((350,188),(351,181))])
end()
start('有',379,89)
shape([381,106,406,103,413,86,434,91,430,101,466,98,466,118,
       420,121,416,129,459,124,464,127,464,196,435,200,432,185,442,183,
       442,177,419,179,417,198,396,196,398,157,390,167,379,155,397,123,
       382,124])
window(419,143,22,6,2)
window(419,159,22,7,2)
end()
start('嘴',468,102)
shape([468,110,494,108,496,111,498,175,470,179])
window(481,128,6,29,1)
shape([497,95,506,94,510,115,513,114,511,86,525,85,525,93,532,91,
       533,103,525,104,526,111,533,109,535,121,500,133])
shape([533,83,547,82,548,92,561,89,562,102,548,104,549,111,556,110,
       558,106,562,106,568,118,566,123,541,127,535,124],1.6)
shape([500,147,517,129,531,127,529,132,549,130,552,135,549,142,562,141,
       565,144,566,199,543,200,543,187,550,187,550,181,542,181,542,195,
       529,195,529,183,519,184,517,198,498,196,503,177,505,157])
shape([520,146,523,142,534,141,531,145],.3,True)
for x in (520,542):
    for y in (156,169):
        window(x,y-(x-520)/11,8,4,0.5)
end()
start('用',570,87)
shape([576,100,645,94,650,98,657,187,632,194,629,174,637,172,636,161,
       626,162,627,187,608,188,607,166,593,167,590,195,569,191,574,151],1.1)
for x,y in [(595,118),(622,115),(594,141),(624,137)]:
    window(x,y,11,9,1)
end()
start('行',657,106)
shape([656,116,675,87,692,98,668,127])
shape([656,146,685,119,694,131,686,143,689,195,670,198,670,159,664,165])
shape([698,98,747,93,748,112,699,117])
shape([696,126,756,119,758,144,740,145,745,190,706,201,701,172,717,171,
       716,146,697,148])
end()

start('0',7,112,True)
oval((72,229), [((119,227),(118,292)), ((116,374),(59,373)),
                ((10,372),(12,303)), ((14,234),(72,229))])
oval((68,268), [((48,269),(47,306)), ((47,333),(61,332)),
                ((80,331),(82,295)), ((83,269),(68,268))],True)
end()
# Reconstruct the partially covered lower diagonal of 成.
start('成',119,135,True)
shape([116,356,126,296,129,250,183,250,180,229,205,227,209,250,223,250,
       211,239,224,226,244,239,235,250,248,251,247,275,216,276,220,292,
       230,279,248,291,228,318,235,329,245,321,258,348,231,369,214,344,
       191,374,171,354,182,347,157,349,155,328,165,327,165,312,154,313,
       146,361],.95)
shape([156,290,157,279,191,278,201,316,187,335,186,289],.5,True)
end()
start('本',254,137,True)
shape([257,254,301,251,300,224,329,225,329,250,371,247,373,276,341,278,
       390,315,367,347,345,323,346,346,330,348,330,372,300,374,301,350,
       282,351,283,330,276,341,248,318,288,280,259,281],.7)
shape([287,323,302,300,302,322],.3,True)
shape([329,299,343,319,329,320],.3,True)
end()
start('净',434,143,True)
shape([433,253,459,238,478,262,502,225,524,229,520,237,560,237,560,251,
       550,264,572,262,573,286,581,286,582,305,573,306,574,334,544,337,
       546,369,499,376,495,349,515,347,515,340,488,342,487,323,514,321,
       513,314,484,317,481,298,512,295,511,287,484,290,481,270,457,287],1.1)
shape([503,268,510,258,528,258,523,266],.35,True)
window(539,282,11,9,1)
window(541,310,9,8,1)
shape([428,351,455,297,480,307,466,364],1)
end()
start('赚',577,166,True)
shape([586,322,588,237,641,234,644,237,640,320,626,320,626,258,605,260,602,321])
shape([608,269,624,269,624,315,622,318,644,337,626,361,615,340,597,376,
       573,362,601,322,607,306])
shape([647,246,663,246,654,232,674,225,685,241,682,245,692,244,706,224,
       729,232,720,244,738,244,738,263,709,263,709,269,731,269,733,272,
       733,288,743,288,742,306,732,306,732,325,717,326,742,345,727,369,
       709,351,710,373,689,374,688,328,682,328,682,375,663,376,662,353,
       647,376,630,363,657,329,645,329,645,313,661,312,661,306,643,306,
       643,290,661,290,661,284,649,285,649,270,661,270,661,265,648,265])
for x,y in [(681,264),(681,284),(681,305),(708,284),(708,305)]:
    window(x,y,7,6)
end()
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n:(widths[n],getattr(g,'xMin',0)) for n,g in glyphs.items()})
fb.setupHorizontalHeader(ascent=920,descent=-80)
fb.setupNameTable(dict(familyName='Side Hustle Display',styleName='Black',
    uniqueFontIdentifier='SideHustleDisplay-Black-1.0',fullName='Side Hustle Display Black',
    psName='SideHustleDisplay-Black',version='Version 1.000'))
fb.setupOS2(sTypoAscender=920,sTypoDescender=-80,sTypoLineGap=0,
            usWinAscent=920,usWinDescent=80,usWeightClass=900)
fb.setupPost()
fb.setupMaxp()
# The backing layer keeps all counters black even over transparent imagery.
rules = ' '.join('sub %s by %s.solid;' % (n,n) for n in cmap.values() if n+'.solid' in glyphs)
addOpenTypeFeaturesFromString(fb.font, 'feature ss01 { '+rules+' } ss01;')
fb.font.recalcTimestamp = False
fb.font['head'].created = fb.font['head'].modified = 3800000000
fb.save(Path(__file__).resolve().parents[1]/'files'/'side-hustle-display.ttf')
