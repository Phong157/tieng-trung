import json,subprocess,sys,numpy as np
from multiprocessing import Pool
V={x['id']:x for x in json.load(open('/home/claude/tieng-trung/video.json'))}
# thẻ hình theo kiểu khung (toạ độ 480x360)
def the(kh,trai):
    if kh==0:return (210,22,60)
    if kh in(1,2):return (336,43,104) if trai else (40,43,104)
    if kh==3:return (380,22,74)
    if kh==4:return (278,20,124) if trai else (78,20,124)
    return (290,16,98) if trai else (90,16,98)
def lam(id):
    d=V[id];P=json.load(open(f'pt/{id}.json'));F=P['F'];p4=d['parts'][4]
    L=[]
    for r in F:
        if 'mieng' not in r:L.append((None,)*6);continue
        bb=[m[1] for m in r['mieng']];c=r['c']
        do=2 if c[0]>150 and c[2]<80 else 1 if c[1]>95 and c[1]>c[2] else 0
        if r['k']=='tap':
            kh=5 if r['h'] in range(128,136) else 4;b=bb[0];x=(b[0]+b[2])/2 if b else None
        else:
            if r['rong']:kh=0;x=0
            else:
                b=bb[0];x=(b[0]+b[2])/2 if b else None
                kh=2 if 15<c[0]<40 and c[2]<112 and c[1]<80 else 1
        ao=r['ao'];who=None
        if kh and max(ao[0][0],ao[1][0])>300:
            a,b_=ao[0][0],ao[1][0]
            if a>2.2*b_:who=0
            elif b_>2.2*a:who=1
        L.append((r['k'],kh,x,who,do,r))
    # cắt đoạn: đổi kiểu khung, hoặc mặt nhảy chỗ
    seg=[];s=0
    def key(i):
        q=L[i]
        if q[0] is None:return None
        return (q[1],None if q[1]==0 else q[4],)
    pos=[None]*len(L);last=None
    for i,q in enumerate(L):
        if q[0] is None:last=None
        elif q[1]==0:last=0
        elif q[2] is not None:
            last=1 if q[2]<213 else 3 if q[2]>267 else 2
        pos[i]=last
    K=[None if key(i) is None else key(i)+(pos[i],) for i in range(len(L))]
    # lọc nhiễu ngắn dưới 4 khung
    i=0;run=[]
    while i<len(K):
        j=i
        while j<len(K) and K[j]==K[i]:j+=1
        run.append([K[i],i,j]);i=j
    out=[]
    for k,a,b in run:
        if out and b-a<4:out[-1][2]=b
        elif out and out[-1][0]==k:out[-1][2]=b
        else:out.append([k,a,b])
    S=[]
    for k,a,b in out:
        if k is None:continue
        kh,do,ps=k
        w=[L[i][3] for i in range(a,b) if L[i][3] is not None];who=None
        if len(w)>(b-a)*.2:who=int(np.mean(w)>.5)
        S.append(dict(a=a,b=b,kh=kh,do=do or 0,ps=ps,who=who))
    # vai của người học: người đứng lệch trong phần 4
    q=[s['ps'] for s in S if s['a']/12>p4 and s['kh']==1 and s['ps'] in(1,3)]
    hoc=1 if id in('d6','b8','b16') else 0
    for s in S:
        t=s['a']/12
        if s['kh']==0:s['who']=0;continue
        ben={1:0,3:1}.get(s['ps'])
        if t>p4 and (s['kh']>=4 or s['ps']==2 or ben is None):w=1-hoc
        elif t<=p4 or s['kh']==1:w=ben if ben is not None else s['who'] if s['who'] is not None else 1-hoc
        else:w=1-hoc
        if s['who'] is not None and s['who']!=w:s['lech']=1
        s['who']=w
        if s['kh']==1 and (s['ps']==2):s['kh']=3
    # thẻ hình: đọc lại khung và xem viền ô có trắng không
    W,H=480,360;p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-i',f'/home/claude/tieng-trung/v2/{id}.mp4','-vf',f'scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    at={}
    for s in S:
        for f in range(s['a'],s['b']):at[f]=s
    f=-1
    while True:
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3:break
        f+=1;s=at.get(f)
        if not s:continue
        x,y,w=the(s['kh'],s['ps']!=3);a=np.frombuffer(b,np.uint8).reshape(H,W,3)[y:y+w,x:x+w].min(2);e=w//6;o=3
        r=np.concatenate([a[o,e:-e],a[-o,e:-e],a[e:-e,o],a[e:-e,-o]]);ok=(r>244).mean()>.93
        if ok:s.setdefault('t0',f);s['t1']=f;s['n']=s.get('n',0)+1
    # miệng
    M=[0]*len(F);N=[]
    for s in S:
        for f in range(s['a'],s['b']):
            r=F[f]
            if 'mieng' not in r:continue
            v=[(m[0]/max(1,(m[1][2]-m[1][0]))**2*1000 if m[1] else 0) for m in r['mieng']]
            i=int(len(v)>1 and v[1]>v[0]);M[f]=v[i]
            if s['kh']==0 and v[i]>3:s.setdefault('noi',[]).append((f,i))
    q=np.percentile([m for m in M if m>3] or [1],92);Ms=''.join(str(min(9,round(9*m/q))) if m>1.5 else '0' for m in M)
    R=[]
    for s in S:
        c=-1
        if s.get('n',0)>=max(3,(s['b']-s['a'])*.25):c=s['t0']-s['a']
        e=[s['a'],s['b'],s['kh'],s['who'],s['do'],c]
        if s['kh']==0:
            n=s.get('noi',[]);z=[]
            for f,i in n:
                if z and z[-1][2]==i and f-z[-1][1]<10:z[-1][1]=f
                else:z.append([f,f,i])
            e.append([x for y in z if y[1]-y[0]>=2 for x in y])
        R.append(e)
    return id,dict(S=R,M=Ms,hoc=hoc),sum(1 for s in S if s.get('lech')),[ (round(s['a']/12,1),s['kh'],s['ps']) for s in S if s.get('lech')][:4],sum(1 for r in R if r[5]>=0),len(R)
if __name__=='__main__':
    ids=sys.argv[1:] or [i for i in V if 'parts' in V[i]];O=json.load(open('tl.json')) if sys.argv[1:] else {}
    with Pool(4) as p:
        for id,o,l,ex,c,n in p.imap(lam,ids):O[id]=o;print(id,'đoạn',n,'thẻ',c,'lệch',l,ex,'hoc',o['hoc'],flush=True)
    json.dump(O,open('tl.json','w'),separators=(',',':'))
