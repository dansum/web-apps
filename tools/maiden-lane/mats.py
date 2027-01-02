# name: linear albedo, roughness, metal, texture, metres-per-tile scale, normal map, strength
TX='/home/claude/dl/tex/'; MI='/home/claude/dl/mhimg/'; W='/home/claude/work/tex/'
M=dict(
 floor=dict(c=(.17,.085,.04),r=.42,t=TX+'wood_floor_worn_diff.jpg',tint=(.50,.40,.34),s=.62,n=TX+'wood_floor_worn_nor_gl.jpg',ns=.8,rm=TX+'wood_floor_worn_rough.jpg',lm=1),
 ceiling=dict(c=(.66,.62,.54),r=.95,lm=1,n=TX+'beige_wall_001_nor_gl.jpg',s=.7,ns=.5),
 wall=dict(c=(.13,.20,.17),r=.8,lm=1,n=TX+'beige_wall_001_nor_gl.jpg',s=.9,ns=.7),
 rug=dict(c=(.12,.04,.035),r=.97,t=W+'rug.png',lm=1,n=TX+'rough_linen_nor_gl.jpg',ns=1.2,nrep=14), rugedge=dict(c=(.05,.04,.04),r=.95),
 tabletop=dict(c=(.16,.045,.018),r=.16,t=TX+'rosewood_veneer1_diff.jpg',tint=(.62,.50,.45),s=1.1,lm=1,refl=1),
 trim=dict(c=(.50,.50,.42),r=.48), curtain=dict(c=(.14,.02,.014),r=.75,t=W+'curtain.png',n=TX+'velour_velvet_nor_gl.jpg',sheen=1), tassel=dict(c=(.35,.20,.06),r=.6),
 pane=dict(c=(.02,.02,.02),r=.03,glass=.10), street=dict(c=(.2,.2,.25),r=1,t=W+'street.png',emit=1),
 doorw=dict(c=(.10,.034,.014),r=.38,t=TX+'dark_wood_diff.jpg',tint=(.55,.5,.5),s=1,rot=1), mahog=dict(c=(.11,.032,.013),r=.30,t=TX+'dark_wood_diff.jpg',tint=(.50,.42,.40),s=.8), venr=dict(c=(.15,.05,.02),r=.26,t=TX+'rosewood_veneer1_diff.jpg',tint=(.75,.65,.6),s=.7),
 ebony=dict(c=(.012,.010,.009),r=.3), marble=dict(c=(.50,.47,.42),r=.22,t=TX+'marble_01_diff.jpg',s=1.4,tint=(1.1,1.1,1.15)), brick=dict(c=(.07,.04,.032),r=.95,t=TX+'brick_wall_10_diff.jpg',tint=(.7,.6,.55),s=1.1,n=TX+'brick_wall_10_nor_gl.jpg',ns=1),
 iron=dict(c=(.02,.02,.02),r=.6,m=.6), bark=dict(c=(.06,.04,.028),r=.95,t=TX+'old_wood_floor_diff.jpg',s=.3,n=TX+'old_wood_floor_nor_gl.jpg',ns=1.5), woodend=dict(c=(.30,.19,.10),r=.9),
 brass=dict(c=(.80,.53,.21),r=.26,m=1), gilt=dict(c=(.78,.52,.20),r=.36,m=1), silver=dict(c=(.88,.85,.80),r=.15,m=1), mirror=dict(c=(.72,.74,.72),r=.05,m=1),
 wax=dict(c=(.86,.78,.60),r=.45,glow=1), wick=dict(c=(.02,.015,.01),r=1), seat=dict(c=(.022,.045,.065),r=.7,t=W+'seat.png',sheen=1,n=TX+'rough_linen_nor_gl.jpg',ns=.5),
 china=dict(c=(.74,.73,.68),r=.12), orange=dict(c=(.72,.22,.02),r=.38,n=TX+'beige_wall_001_nor_gl.jpg',ns=1.0,s=1), cherry=dict(c=(.22,.006,.010),r=.12), strawb=dict(c=(.45,.018,.012),r=.3,n=TX+'rough_linen_nor_gl.jpg',ns=1.5,s=.01), leaf=dict(c=(.035,.09,.02),r=.45),
 glass=dict(c=(.9,.9,.9),r=.02,glass=.10), wine=dict(c=(.10,.004,.008),r=.05), bottle=dict(c=(.010,.022,.010),r=.08),
 map=dict(c=(.58,.47,.30),r=.55,t=W+'map.png'), tmap=dict(c=(.58,.47,.30),r=.8,t=W+'tmap.png'), paper=dict(c=(.68,.60,.45),r=.85,t=W+'paper.png'), paper2=dict(c=(.68,.60,.45),r=.85,t=W+'paper2.png'), dial=dict(c=(.6,.52,.38),r=.35,t=W+'dial.png'),
 quill=dict(c=(.7,.65,.5),r=.4), feather=dict(c=(.72,.70,.66),r=.8), napkin=dict(c=(.72,.70,.64),r=.95,n=TX+'rough_linen_nor_gl.jpg',ns=1,s=.1),
)
CH=dict(
 hamilton=dict(coat=(.016,.030,.075),waistcoat=(.60,.49,.31),breeches=(.52,.42,.27),skin='young_lightskinned_male_diffuse',eye='blue_eye'),
 jefferson=dict(coat=(.105,.062,.036),waistcoat=(.27,.022,.020),breeches=(.075,.048,.032),skin='middleage_lightskinned_male_diffuse',eye='grey_eye'),
 madison=dict(coat=(.011,.011,.013),waistcoat=(.016,.016,.018),breeches=(.012,.012,.014),skin='young_lightskinned_male_diffuse2',eye='blue_eye'))
WN=TX+'poly_wool_herringbone_nor_gl.jpg'; LN=TX+'rough_linen_nor_gl.jpg'
def cm(n,mt):
    c=CH[n]
    if mt=='skin': return dict(c=(.55,.33,.23),r=.46,t=MI+c['skin']+'.png',skin=1)
    if mt in('coat','breeches'): return dict(c=c[mt],r=.82,n=WN,ns=1.0,sheen=.6)
    if mt=='waistcoat': return dict(c=c[mt],r=.55 if n!='madison' else .6,n=LN,ns=.6,sheen=.5)
    return dict(brow=dict(c=(.10,.06,.04),r=.9,t=MI+'eyebrow001.png',alpha=1),lash=dict(c=(.02,.015,.01),r=.9,t=MI+'eyelashes01.png',alpha=1),teeth=dict(c=(.55,.50,.40),r=.25,t=MI+'teeth.png'),tongue=dict(c=(.40,.12,.10),r=.35),eye=dict(c=(.5,.5,.5),r=.05,t=MI+c['eye']+'.png',alpha=1),
      hair=dict(c=(.3,.25,.2),r=.5,t=W+f'hair_{n}.png',alpha=1),haircap=dict(c=(.25,.2,.16),r=.55,t=W+f'strand_{n}.png'),ribbon=dict(c=(.008,.008,.009),r=.35),linen=dict(c=(.72,.70,.64),r=.92,n=LN,ns=.8),lace=dict(c=(.74,.72,.67),r=.92,n=LN,ns=.8),stocking=dict(c=(.66,.63,.57),r=.7,n=LN,ns=.5),
      shoe=dict(c=(.010,.009,.009),r=.24),brass=M['brass'],silver=M['silver'],jet=dict(c=(.008,.008,.009),r=.2))[mt]
