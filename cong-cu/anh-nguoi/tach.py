import numpy as np,cv2,sys
from pymatting import estimate_alpha_cf,estimate_foreground_ml
for n in sys.argv[1:]:
    a=cv2.imread(f'/tmp/t/{n}.png').astype(np.float32);H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);x=X/W-.5;y=Y/H-.5
    sure=np.zeros((H,W),bool);sure[:90]=1;sure[:,:90]=1;sure[:,770:]=1;sure[960:1110,700:]=0
    A=np.stack([np.ones_like(x),x,y,x*x,y*y,x*y,x**3,y**3,x*x*y,x*y*y],-1)
    for it in range(4):
        idx=np.flatnonzero(sure)[::37];C=np.linalg.lstsq(A.reshape(-1,10)[idx],a.reshape(-1,3)[idx],rcond=None)[0];bg=(A@C)
        d=np.abs(a-bg).max(2);sure=d<9+2*it;sure=cv2.erode(sure.astype(np.uint8),np.ones((5,5)))>0
    d=np.sqrt(((a-bg)**2).sum(2));m=(d>26).astype(np.uint8)
    k,l,s,_=cv2.connectedComponentsWithStats(m);i=1+s[1:,4].argmax();m=(l==i).astype(np.uint8)
    h=cv2.floodFill(cv2.copyMakeBorder(m,1,0,1,1,0).copy(),None,(0,0),1)[1];h=h[1:,1:-1];lo=(1-h);lo[:600]=0;m=m|lo;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3)))
    fg=cv2.erode(m,cv2.getStructuringElement(2,(7,7)));un=cv2.dilate(m,cv2.getStructuringElement(2,(9,9)))
    # vùng tóc: dải chưa rõ rộng hơn
    toc=np.zeros((H,W),np.uint8);toc[85:760 if n=='77' else 500,170:680]=1;f2=cv2.erode(m,cv2.getStructuringElement(2,(7,7)));u2=cv2.dilate(m,cv2.getStructuringElement(2,(35,35)))
    fg=np.where(toc,f2,fg);un=np.where(toc,u2,un);tri=np.where(fg>0,1.,np.where(un>0,.5,0.))
    im=a[...,::-1].astype(np.float64)/255;al=estimate_alpha_cf(im,tri);al=np.clip((al-.04)/.92,0,1);F=estimate_foreground_ml(im,al)
    tl=(F.max(2)<.62)&(toc>0)&~((X>335)&(X<(505 if n=='78' else 530))&(Y>165)&(Y<440))
    xam=F.mean(2,keepdims=True)*np.array([1.03,.98,.99]);w=(cv2.GaussianBlur(tl.astype(np.float32),(0,0),1.2)*np.clip((F[...,1]-.5*(F[...,0]+F[...,2]))*40+.2,0,1))[...,None];F=F*(1-w)+xam*w*.62
    al=np.where((toc>0)&(np.abs(a-bg).max(2)<12),al*.25,al);k_=np.clip((al-.07)/.9,0,1);al=np.where(toc>0,k_**1.15,al)
    o=np.dstack([F[...,::-1]*255,al*255]).clip(0,255).astype(np.uint8);cv2.imwrite(f'/home/claude/anh/{n}.png',o)
    b=np.array([170,205,230.])*np.ones((H,W,3));b[:,W//2:]=[90,60,40];c=o[...,:3]*al[...,None]+b*(1-al[...,None]);cv2.imwrite(f'/tmp/t/{n}c.png',c)
