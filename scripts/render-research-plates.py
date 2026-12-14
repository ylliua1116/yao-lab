"""Original numerical landscapes. No photo, model call, or source illustration."""
from pathlib import Path
import numpy as np
from PIL import Image
W,H=1056,438
x=np.linspace(0,1,W)[None,:]; y=np.linspace(0,1,H)[:,None]
out=Path('assets/plates');out.mkdir(exist_ok=True,parents=True)
def clamp(t):return np.clip(t,0,1)
def color(h):return np.array(tuple(bytes.fromhex(h)))/255
def mix(a,b,t):return a+(b-a)*np.asarray(t)[...,None]
def noise(seed):
 r=np.random.default_rng(seed)
 a=np.zeros((H,W))
 for n,p in ((8,.42),(19,.23),(37,.14),(72,.095),(157,.06),(321,.04)):
  im=Image.fromarray(r.integers(0,256,(max(4,int(n*.56)),n),dtype=np.uint8))
  a+=p*np.asarray(im.resize((W,H),Image.Resampling.BICUBIC))/255
 return a
def stroke(im,dist,c,s,a):
 return mix(im,color(c),clamp(a*np.exp(-((dist/s)**2))))
def ridg(rng):
 z=np.linspace(0,1,W)
 j=0
 for k,a in ((7,.65),(15,.24),(33,.11),(79,.045),(160,.01)):
  j+=a*np.interp(z,np.linspace(0,1,k),rng.uniform(-1,1,k))
 return j
for i in range(8):
 n=noise(763+i); r=np.random.default_rng(960+i); f=n-.48
 if i==2:
  # Layered emission in a turbulent rising plume. Filaments carry hotter colours.
  im=mix(color('071b17'),color('392c24'),clamp(.30-y*.15+n*.3))
  power=np.zeros((H,W)); filament=np.zeros((H,W))
  for j in range(36):
   bx=r.uniform(.24,.76); ttl=r.uniform(.27,.91); h=(.94-y)/ttl; age=clamp(h); phase=r.uniform(0,6.28)
   center=bx+age*(.12*np.sin(phase+age*2)+.08*f)+age*.1
   width=(.024+r.uniform(.008,.038))*(1-.88*age)
   warp=(x-center + .021*f*np.sin(h*4+phase))/width
   a=np.exp(-warp**2)*clamp(1-h)**.6*(h>0)*(.42+1.18*n)
   power+=a*.75; filament+=a*np.exp(-np.sin(warp*9+h*13+phase)**2*5)*.29
  p=clamp(power/4);im=mix(im,color('8e4b36'),clamp(power*.27));im=mix(im,color('df945b'),p**1.4);im=mix(im,color('f3d79f'),clamp(filament)**1.5*.88)
  for j in range(110):
   u=r.uniform(.19,.81);v=r.uniform(.13,.96)
   im=stroke(im,np.sqrt(((x-u)*2.4)**2+(y-v)**2),'ffdf9d',r.uniform(.0009,.0038),r.uniform(.13,.72))
 elif i==7:
  # Synthetic relief plate: numerically shaded height field, contour spacing from elevation.
  v=np.zeros((H,W))
  for j in range(13):
   u=r.uniform(-.16,1.16);w=r.uniform(-.15,1.15)
   v+=r.uniform(-.23,.63)*np.exp(-((x-u)/r.uniform(.13,.35))**2-((y-w)/r.uniform(.17,.7))**2)
  v+=f*.46;dy,dx=np.gradient(v); norm=np.sqrt(1+W**2*dx**2+H**2*dy**2)
  light=clamp((.75-W*dx*.42-H*dy*.44)/norm)
  im=mix(color('142e29'),color('87a18a'),clamp(.16+light*.77));im=mix(im,color('0d2724'),clamp(.41-v)*.52)
  c=(v*26)%1;im=mix(im,color('d2b489'),clamp((.08-np.minimum(c,1-c))/.08)*.38)
  for k in range(1,8): im=stroke(im,y-(.12*k+.023*np.sin(x*7+k)),'c4d2a8',.00115,.21)
 else:
  horizon=[.61,.52,.8,.68,.69,.43,.71,.8][i]
  skies=['122b32','1a393a','','1b2b35','19363a','224348','263c3b']
  lum=clamp(.13+.72*y+(n-.49)*(.33 if i==0 else .8))
  im=mix(color(skies[i]),color('7a9583' if i not in [0,3] else '667c7e'),lum**1.7)
  sunx=[.73,.25,0,.35,.78,.78,.7][i]
  d=np.sqrt(((x-sunx)*2.4)**2+(y-.30)**2)
  if i in [0,1,6]:
   im=mix(im,color('dfad64'),np.exp(-(d/.28)**2)*.17)
   im=mix(im,color('eacc97' if i!=1 else 'c1d2af'),clamp((.082-d)*160)*(1+(n-.55)*.49)*.84)
   if i==0:
    for j in range(85):
     a=r.uniform(.06,.94);b=r.uniform(.06,.63)
     im=stroke(im,np.sqrt(((x-a)*2.4)**2+(y-b)**2),'f7dfaa',r.uniform(.001,.003),r.uniform(.09,.58))
  if i==3:
   cloud=clamp((.65-y)*1.3+(n-.46)*3.6)
   im=mix(im,color('142728'),cloud*.85)
  for j in range(5 if i==6 else 4):
   sharp=[.09,.12,.17,.19,.25][j] if i==6 else [.045,.071,.105,.17][j]
   profile=horizon+j*.073+ridg(r)*sharp
   if i==6:profile=profile- (.27+j*.016)*np.maximum(0,1-abs(x-(.64-.055*j))*(2.5+j*.32))
   if i in [1,5]:profile=horizon-.027+j*.028+ridg(r)*sharp*.49
   d2=y-profile
   tex=clamp(.51+f*1.35+.1*np.sin(x*221+y*137+n*24))
   mountain=mix(color('112e29' if j%2 else '1d3a34'),color('648071'),tex*(.64-j*.085))
   im=mix(im,mountain,clamp(d2*H*.92)*(.73+.06*j))
   if i in [4,6]:
    im=stroke(im,d2-.0017,'c0c6ad',.003,.24-j*.027)
  if i in [1,5]:
   flow=y-horizon
   surface=(flow>0)*clamp(flow*48)
   shimmer=np.sin(y*(300 if i==1 else 136)+x*16+n*15+np.sin(x*13)*3)
   influence=np.exp(-((x-(sunx+.025*np.sin(y*19)))/(.043+.15*clamp(flow)))**2)
   mat=mix(color('112d2c'),color('709692'),clamp(.38+f*.9+.32*shimmer)**1.31)
   mat=mix(mat,color('dab47b'),influence*clamp(shimmer)**1.4*(.64 if i==1 else .16))
   im=mix(im,mat,surface*.89)
   if i==5:
    for j in range(24):
     h0=r.uniform(.52,.99); wave=h0+.045*np.sin(x*10+h0*21)+f*.019
     im=stroke(im,y-wave,'becec0',.0015,.21+.16*np.sin(j)**2)
  if i==4:
   for j in range(39):
    k=r.uniform(.15,.87); u=r.uniform(0,1); dist=y-(k-.19*x+.042*np.sin(9*x+3*k)+f*.018)
    im=stroke(im,dist,'bdd0af',r.uniform(.00085,.004),np.exp(-((x-u)/r.uniform(.14,.48))**2)*r.uniform(.11,.42))
  if i==3:
   pts=[(.64,.19),(.597,.294),(.615,.308),(.565,.414),(.583,.43),(.532,.576),(.541,.605),(.518,.75)]
   branches=[pts,pts[3:4]+[(.49,.48),(.44,.472),(.402,.538)],pts[4:5]+[(.64,.504),(.672,.505),(.721,.584)],pts[1:2]+[(.556,.31),(.52,.35)]]
   for j,branch in reversed(list(enumerate(branches))):
    for (a,b),(c,d0) in zip(branch,branch[1:]):
     X=2.41*(x-a);Y=y-b; dx=2.41*(c-a);dy=d0-b
     q=clamp((X*dx+Y*dy)/(dx*dx+dy*dy));dd=np.sqrt((X-q*dx)**2+(Y-q*dy)**2)
     im=stroke(im,dd,'f5c980',.023,.23)
     im=stroke(im,dd,'f5e4ba',.0033 if not j else .0015,.9 if not j else .64)
 vignette=1-.26*((x-.5)**2/.25)-.11*((y-.46)**2/.31)
 grain=r.normal(0,.008,(H,W))[...,None]
 pixels=np.uint8(clamp(im*vignette[...,None]+grain)*255)
 Image.fromarray(pixels).save(out/f'plate-{i}.webp',quality=91,method=6)
