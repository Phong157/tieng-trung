# tách cô giáo (ảnh AI, nền gần trắng, đã phóng 4 lần) khỏi nền: python tachmoi.py -> na/co1..4.webp
from PIL import Image
import cv2,numpy as np,sys
from pymatting import estimate_foreground_ml
El=lambda r:cv2.getStructuringElement(2,(r,r));gb=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
xem=[];dau=[]
for n in(1,2,3,4):
    a=cv2.imread(f'/tmp/t/x{n}.png').astype(np.float32);H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);x=X/W-.5;y=Y/H-.5
    A=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y,x**3,y**3,x*x*y,x*y*y],-1);sure=(a.min(2)>205)&(a[...,0]>a[...,2]-2)
    for it in range(5):
        idx=np.flatnonzero(sure)[::41];C=np.linalg.lstsq(A.reshape(-1,10)[idx],a.reshape(-1,3)[idx],rcond=None)[0];bg=A@C;sure=cv2.erode((np.abs(a-bg).max(2)<6+it).astype(np.uint8),np.ones((5,5)))>0
    f=lambda z:cv2.cvtColor(np.clip(z/255,0,1).astype(np.float32),cv2.COLOR_BGR2LAB);la=f(a);D=la-f(bg);d=np.sqrt((D[...,0]**2)+(D[...,1]*1.6)**2+(D[...,2]*1.6)**2);d=gb(d,1)
    m=(d>7).astype(np.uint8)
    if n!=3: # bỏ máy tính bảng lơ lửng sau hông: chỉ giữ phần thân bên trái đường viền áo, váy
        vien={1:[(1120,952),(1170,958),(1290,981),(1325,983),(1343,972),(1480,973)],2:[(1120,950),(1160,956),(1200,961),(1285,974),(1296,975),(1400,984),(1480,989)],4:[(1120,945),(1160,949),(1250,964),(1320,971),(1420,975),(1480,977)]}[n]
        e=np.interp(np.arange(H),[p[0] for p in vien],[p[1] for p in vien])[:,None];m[(Y>1130)&(Y<1445)&(X>e)&(X<1090)]=0
    k,l,s,_=cv2.connectedComponentsWithStats(m);m=(l==1+s[1:,4].argmax()).astype(np.uint8)
    k,l,s,_=cv2.connectedComponentsWithStats(1-m);m=np.where(np.isin(l,[i for i in range(1,k) if s[i,4]<2500]),1,m).astype(np.uint8)
    al=gb(cv2.erode(m,El(5)),1.3)
    # tóc sẫm trên nền sáng: độ che tính thẳng từ độ sáng
    I=a@[.114,.587,.299];B=bg@[.114,.587,.299];key=np.clip((B-I-9)/(B-105),0,1);trong=gb(cv2.erode(m*(1-((X>805)&(Y>395)&(Y<508)&(X>(858-(Y-395)*.75))&(B-I<150))).astype(np.uint8),El(15)),2);key=np.maximum(key*(cv2.dilate(m,El(9))>0),trong)
    v=np.zeros((H,W),np.float32)
    for p in([(480,20),(900,20),(900,330),(858,330),(848,250),(700,60),(560,250),(600,330),(645,430),(618,500),(500,520)],[(815,400),(885,390),(885,498),(812,508),(790,470)]):cv2.fillPoly(v,[np.array(p)],1)
    if n==3:v[130:310,480:572]=0
    v=gb(v,3);al=al*(1-v)+key*v
    F=estimate_foreground_ml(a[...,::-1].astype(np.float64)/255,al.astype(np.float64));K=(a-(1-al[...,None])*bg)/np.maximum(al[...,None],.08);K=np.clip(K[...,::-1]/255,0,1);F=F*(1-v[...,None])+np.minimum(K,.55)*v[...,None]
    F=np.where(trong[...,None]>.985,a[...,::-1]/255,F)
    o=np.dstack([F*255,al*255]).clip(0,255).round().astype(np.uint8);Image.fromarray(o[:1760]).save(f'/home/claude/tieng-trung/na/co{n}.webp',quality=88,alpha_quality=95,method=5)
    b=np.where(X[...,None]<700,np.array([245,238,222]),np.array([31,91,71]))/255;t=(F*al[...,None]+b*(1-al[...,None]))[...,::-1]*255;t=t.clip(0,255).astype(np.uint8);xem.append(cv2.resize(t[:1750],None,fx=.31,fy=.31,interpolation=3));dau.append(t[20:560,470:930])
cv2.imwrite('/tmp/t/tm.png',np.hstack(xem));cv2.imwrite('/tmp/t/tmh.png',np.hstack(dau))
