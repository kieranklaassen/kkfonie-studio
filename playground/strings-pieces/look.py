import sys, json, glob, os, subprocess, numpy as np
# What a render measures: python3 look.py p01 [stems]
R=48000; id=sys.argv[1]; T=os.path.abspath('../../tmp/strings-pieces/'+id)
bars=json.loads(subprocess.run(['node','-e',f"import('./{id}.mjs').then(({{default:P}})=>{{const o=[];for(let b=1;b<=P.LAST;b++)o.push(P.when(P.beat(Math.min(b,P.LAST-1e-6))));console.log(JSON.stringify([o,P.scenes.map(s=>[s.bar,s.name])]))}})"],capture_output=True,text=True).stdout)
B,S=bars; S=dict((a,b) for a,b in S)
def rd(f): b=open(f,'rb').read(); return np.frombuffer(b[44:],'<f4').reshape(-1,2)
db=lambda x:10*np.log10((x**2).mean()+1e-12)
M=rd(f'{T}/{id}.wav'); st={os.path.basename(f)[:-4]:rd(f) for f in sorted(glob.glob(T+'/stems/*.wav'))}
E=[(20,120),(120,250),(250,500),(500,1000),(1000,2000),(2000,4000),(4000,8000),(8000,16000)]
print('bar  time   mix peak | low 120 250 500 1k 2k 4k 8k | w |',' '.join(k.rjust(4) for k in st))
prev=None
for i in range(len(B)-1):
    a,b=int(B[i]*R),int(B[i+1]*R); m=M[a:b]; x=m.mean(1); X=np.abs(np.fft.rfft(x))**2; F=np.fft.rfftfreq(len(x),1/R)
    e=np.array([10*np.log10(X[(F>=p)&(F<q)].sum()+1e-9) for p,q in E]); e-=10*np.log10(X.sum()+1e-9)
    l=db(m); j='' if prev is None or abs(l-prev)<6 else '  <-- %+.0f'%(l-prev); prev=l
    print(f'{i+1:3d} {B[i]:6.1f} {l:5.1f} {20*np.log10(np.abs(m).max()+1e-9):5.1f} |',' '.join('%3.0f'%v for v in e),'| %3.0f |'%(db(m[:,0]-m[:,1])-db(m[:,0]+m[:,1])),' '.join('%4.0f'%db(s[a:b]) if db(s[a:b])>-85 else '   .' for s in st.values()),S.get(i+1,''),j)
