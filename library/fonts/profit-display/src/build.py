"""Build the five hand-drawn title glyphs. Only needs fonttools==4.59.0."""
from pathlib import Path
from math import hypot
from fontTools.fontBuilder import FontBuilder
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.ttGlyphPen import TTGlyphPen

fb = FontBuilder(1075, isTTF=True)
glyphs, widths, cmap = {}, {}, {}
def start(ch, x, advance):
    global pen, solid, origin, name
    name = 'uni%04X' % ord(ch) if ch else '.notdef'
    if ch:
        cmap[ord(ch)] = name
    origin = x
    widths[name] = advance * 5
    pen = TTGlyphPen(None)
    solid = TTGlyphPen(None)

def xy(p):
    return (round((p[0] - origin)*5), round((510-p[1])*5))

def end():
    glyphs[name] = pen.glyph()
    if name not in ('.notdef', 'uni0020'):
        glyphs[name+'.solid'] = solid.glyph()
        widths[name+'.solid'] = widths[name]

def shape(coords, radius=4, hole=False):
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

start('',0,135)
shape([15,340,120,340,120,504,15,504])
shape([29,354,106,354,106,490,29,490],hole=True)
end()
start(' ',0,45)
end()
start('0',35,140)
oval((120,331), [((180,332),(177,421)),((173,523),(104,523)),
                 ((39,521),(44,426)),((50,330),(120,331))])
oval((114,374), [((93,373),(89,425)),((85,472),(106,473)),
                 ((130,474),(132,421)),((136,375),(114,374))],True)
end()
# The obscured lower stroke is continued as a broad rising diagonal.
start('成',175,182)
shape([175,494,188,441,194,349,276,348,275,327,308,327,309,348,
       326,348,312,331,335,320,348,341,340,347,352,347,349,378,
       311,379,316,422,332,384,349,398,323,444,329,461,340,448,
       357,477,337,501,325,509,312,503,301,482,276,515,
       249,495,275,471,290,444,282,380,230,382,229,400,270,399,
       268,457,264,479,254,488,226,487,226,458,239,458,240,429,
       226,429,220,475,211,507],5)
end()
start('本',357,198)
shape([367,348,423,347,423,323,462,323,462,347,520,346,518,383,
       478,384,503,415,540,448,514,491,486,457,486,489,463,489,
       462,518,423,519,423,489,398,489,398,459,378,488,350,450,
       385,412,408,383,366,385],5)
shape([405,450,424,419,423,450],1,True)
shape([461,418,480,448,461,448],1,True)
end()
start('净',600,205)
shape([612,357,652,334,672,363,707,324,741,330,735,340,785,338,
       791,351,770,377,799,377,797,406,809,406,807,435,795,435,
       794,472,749,474,748,505,742,516,731,521,687,520,683,485,
       709,484,709,474,670,475,669,449,709,447,709,438,667,440,
       647,514,601,501,635,413,669,425,670,411,709,410,709,402,
       674,403,674,380,640,403],5)
shape([707,377,718,365,735,365,725,376],1,True)
shape([746,401,762,400,762,408,746,409],1,True)
shape([746,436,761,435,761,444,746,445],1,True)
end()
start('赚',805,218)
shape([816,453,818,334,890,332,889,448,868,449,869,365,841,366,837,452],5)
shape([845,373,866,372,862,454,868,447,891,472,870,502,855,481,832,525,
       804,501,827,472,841,443],4)
shape([893,347,907,346,900,329,933,324,941,345,952,345,961,322,
       994,324,986,344,1008,343,1006,368,973,369,973,378,1004,378,
       1003,404,1015,404,1013,426,1002,426,1001,452,983,453,
       1013,479,995,514,971,486,970,520,946,520,946,456,939,457,
       937,520,913,520,913,494,892,523,874,500,907,459,894,460,
       894,439,914,439,914,432,891,433,891,410,914,409,914,401,
       894,402,894,382,915,381,915,372,893,373],4)
for x in (940,972):
    for y in ((370,400,427) if x==940 else (400,427)):
        shape([x,y,x+8,y-0.5,x+8,y+8,x,y+9],1,True)
end()
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n:(widths[n],getattr(g,'xMin',0)) for n,g in glyphs.items()})
fb.setupHorizontalHeader(ascent=990,descent=-85)
fb.setupNameTable(dict(familyName='Profit Display',styleName='Black',
    uniqueFontIdentifier='ProfitDisplay-Black-1.0',fullName='Profit Display Black',
    psName='ProfitDisplay-Black',version='Version 1.000'))
fb.setupOS2(sTypoAscender=990,sTypoDescender=-85,sTypoLineGap=0,
            usWinAscent=990,usWinDescent=85,usWeightClass=900)
fb.setupPost()
fb.setupMaxp()
# The backing layer keeps all counters black even over transparent imagery.
rules = ' '.join('sub %s by %s.solid;' % (n,n) for n in cmap.values() if n+'.solid' in glyphs)
addOpenTypeFeaturesFromString(fb.font, 'feature ss01 { '+rules+' } ss01;')
fb.font.recalcTimestamp = False
fb.font['head'].created = fb.font['head'].modified = 3800000000
fb.save(Path(__file__).resolve().parents[1]/'files'/'profit-display.ttf')
