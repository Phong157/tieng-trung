import sys,json,subprocess,numpy as np
from scipy import ndimage as nd
V={x['id']:x for x in json.load(open('/home/claude/tieng-trung/video.json'))}
W,H=480,360
BA=[(13,76,127),(22,69,105),(9,122,107),(198,49,30),(22,111,62),(137,90,17)]
TU=(231,240,246)
BAND={'thoai':(14,76,128),'giang':(23,68,106)}
def run(id):
    d=V[id];p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-i',f'/home/claude/tieng-trung/v2/{id}.mp4','-vf',f'scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,bufsize=W*H*30)
    out=[];w0=None;f=-1;parts=d.get('parts')
    col=None;prev=None
    while True:
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3:break
        f+=1;a=np.frombuffer(b,np.uint8).reshape(H,W,3);t=f/12
        if f==40:
            w0=a.astype(np.int16).copy()
            def dom(x):
                q=w0[190:206,x-32:x+32].reshape(-1,3)//10;u,c=np.unique(q,axis=0,return_counts=True);return u[c.argmax()]*10+5
            col=[dom(136),dom(345)]
        # chiều cao cảnh: hàng đầu tiên có dải màu đều ở cả hai mép
        lm=a[:,2].astype(np.int16);h=100
        for y in (133,167,262):
            q=a[y:y+8,[1,2,3,474,477]].astype(np.int16)
            if any(np.abs(q-np.array(z)).max()<14 for z in BA):h={133:131,167:165,262:260}[y];break
        c=lm[min(h+4,H-1)].tolist();trang=bool(a[H-8:H-2,2].min()>235)
        r=dict(f=f,h=h,c=c,tr=trang)
        S=a[:max(h,60)].astype(np.int16)
        top=S[[4,4,20,60],[3,476,3,476]]
        if trang and np.abs(top-np.array(TU)).max()<6: r['k']='tu'
        elif trang:r['k']='tap'
        elif h>240 and not ((S[...,2]-S[...,0])>55).mean()>.9:r['k']='canh'
        else:r['k']='the'
        if r['k'] in('tap','canh') and col is not None:
            # thẻ hình trắng vuông
            wm=(S.min(2)>=251);lab,n=nd.label(wm);best=None
            if n:
                fil=nd.find_objects(lab)
                for i,s in enumerate(fil):
                    hh=s[0].stop-s[0].start;ww=s[1].stop-s[1].start
                    if ww>=10 and .88<ww/hh<1.14 and ww<140:
                        reg=lab[s]==i+1
                        e=max(3,ww//7)
                        if reg[0,e:-e].mean()>.9 and reg[-1,e:-e].mean()>.9 and reg[e:-e,0].mean()>.9 and reg[e:-e,-1].mean()>.9 and not reg[0,0] and (best is None or ww>best[2]):best=[s[1].start,s[0].start,ww,hh]
            r['the']=best
            cnt=[]
            for q in col:
                mk=np.abs(S-q).max(2)<16
                cnt.append((int(mk.sum()),float(np.flatnonzero(mk.any(0)).mean()) if 0 else float((mk.sum(0)*np.arange(W)).sum()/max(1,mk.sum()))))
            r['ao']=cnt
            X_=[4,12,24,40,56,424,440,456,468,476];r['rong']=bool(w0 is not None and r['k']=='canh' and np.abs(S[40:250:6][:,X_]-w0[40:250:6][:,X_]).max(2).mean()<8)
            sk=(np.abs(S-np.array([240,194,158])).max(2)<20)
            mo=(S[...,0]>75)&(S[...,0]<150)&(S[...,1]<62)&(S[...,2]<58)&(S[...,0]-S[...,1]>45)
            res=[]
            for x0,x1 in(((0,240),(240,480)) if r['rong'] else ((0,480),)):
                l,n=nd.label(sk[:,x0:x1]);v=0;bb=None
                if n:
                    sz=nd.sum(sk[:,x0:x1],l,range(1,n+1));i=int(np.argmax(sz));s=nd.find_objects(l)[i];bb=[s[1].start+x0,s[0].start,s[1].stop+x0,s[0].stop]
                    y0=bb[1]+int((bb[3]-bb[1])*.3);v=int(mo[y0:bb[3],bb[0]+4:bb[2]-4].sum())
                res.append([v,bb])
            r['mieng']=res
        out.append(r)
    json.dump(dict(col=[list(map(int,c)) for c in col],F=out),open(f'pt/{id}.json','w'),separators=(',',':'))
    return id,len(out)
import os;os.makedirs('pt',exist_ok=True)
for i in sys.argv[1:]:print(run(i),flush=True)
