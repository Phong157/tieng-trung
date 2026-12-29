import cv2,numpy as np,json
F=[cv2.imread(f's/{i:03d}.png') for i in range(1,241)]
# on dinh: khop than (ao vest+vay) ve khung tham chieu 204 (8.5s)
R=203
def mask(g):
    h=cv2.cvtColor(g,cv2.COLOR_BGR2HSV);b,gg,r=[g[...,k].astype(int) for k in range(3)]
    m=((h[...,2]<110)&(b>r+4)).astype(np.uint8)*255
    return m
def aff(a,b):  # b->a
    ga,gb=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in(a,b)]
    p=cv2.goodFeaturesToTrack(gb,300,.003,6,mask=cv2.erode(mask(b),np.ones((5,5))))
    q,s,_=cv2.calcOpticalFlowPyrLK(gb,ga,p,None,winSize=(25,25),maxLevel=4)
    k=s[:,0]==1
    M,i=cv2.estimateAffinePartial2D(p[k],q[k],ransacReprojThreshold=1.5)
    return np.vstack([M,[0,0,1]]),int(i.sum())
T={R:np.eye(3)}
for i in range(R+1,240): M,n=aff(F[i-1],F[i]);T[i]=T[i-1]@M
for i in range(R-1,-1,-1): M,n=aff(F[i+1],F[i]);T[i]=T[i+1]@M
for i in range(0,240,8):
    m=T[i];s=np.hypot(m[0,0],m[1,0]);print(i,round(s,3),round(np.degrees(np.arctan2(m[1,0],m[0,0])),1),m[0,2].round(),m[1,2].round())
np.save('T.npy',np.array([T[i] for i in range(240)]))
