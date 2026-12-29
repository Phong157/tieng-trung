import cv2,numpy as np,sys
from scipy.ndimage import gaussian_filter1d as G,binary_fill_holes
from pymatting import estimate_alpha_cf,estimate_foreground_ml
from multiprocessing import get_context
T=np.load('T.npy')
s=np.hypot(T[:,0,0],T[:,1,0]);C=np.array([410.,430.])
pos=np.array([(np.linalg.inv(t)@[*C,1])[:2] for t in T])   # tam than trong khung i
s=G(s,8,mode='nearest');pos=G(pos,14,axis=0,mode='nearest')
X0,W,H=200,720,720
def lam(i):
    g=cv2.imread(f's/{i+1:03d}.png');A=np.float32([[s[i],0,C[0]-s[i]*pos[i,0]-X0],[0,s[i],C[1]-s[i]*pos[i,1]]])
    w=cv2.warpAffine(g,A,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    L=cv2.cvtColor(w.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
    yy,xx=np.mgrid[0:H,0:W]/720.-.5
    P=np.stack([xx**a*yy**b for a in range(5) for b in range(5-a)],-1)
    k=(L[...,0]>78)&(np.abs(L[...,1])<6)&(np.abs(L[...,2]+1)<6)
    for r in range(5):
        kk=k.copy();kk[::1,::1]&=(np.add.outer(np.arange(H),np.arange(W))%7==0)
        co=np.linalg.lstsq(P[kk],L[kk],rcond=None)[0];B=P@co;D=np.linalg.norm(L-B,axis=-1);k=D<[8,5,4,3,3][r]
    ab=np.linalg.norm((L-B)[...,1:],axis=-1);sang=(L[...,0]>B[...,0]-9)&(ab<7);m=((D>9)&~sang).astype(np.uint8)
    n,lb,st,_=cv2.connectedComponentsWithStats(m);
    if n>1:m=(lb==1+st[1:,4].argmax()).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3)))
    lo=(binary_fill_holes(m)&(m==0)).astype(np.uint8)
    n,lb,st,_=cv2.connectedComponentsWithStats(lo,connectivity=4)
    for j in range(1,n):
        q=lb==j
        cx=st[j,0]+st[j,2]/2
        if st[j,4]<25 or 222<cx<335 or not np.mean(sang[q])>.6:m[q]=1
    E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r,r))
    fg=cv2.erode(m,E(9),borderValue=1);f2=cv2.erode(m,E(17),borderValue=1);fg[:245]=np.where((L[:245,:,0]>60)&(f2[:245]==0),0,fg[:245]);bg=cv2.dilate(m,E(11))
    tri=np.full((H,W),.5);tri[bg==0]=0;tri[fg==1]=1;xa=cv2.dilate(cv2.erode((sang&(m==0)).astype(np.uint8),E(3)),E(2));tri[(xa==1)&(fg==0)]=0
    I=w[...,::-1]/255.
    a=estimate_alpha_cf(I,tri);F=estimate_foreground_ml(I,a)
    cv2.imwrite(f'm/{i:03d}.png',np.dstack([(F[...,::-1]*255).clip(0,255),a*255]).round().astype(np.uint8))
if __name__=='__main__':
    ids=[int(x) for x in sys.argv[1:]] or range(66,240)
    with get_context("spawn").Pool(4) as p:p.map(lam,ids,chunksize=2)
