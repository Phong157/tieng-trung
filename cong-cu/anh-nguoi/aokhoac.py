import cv2,numpy as np
VUNG={'77':([(326,430),(510,430),(484,540),(446,690),(402,850),(366,945),(342,935),(326,800),(318,640)],[(214,1000),(262,955),(335,975),(452,955),(494,1030),(480,1062),(425,1100),(436,1152),(300,1152),(255,1080),(214,1040)]),
 '78':([(360,430),(512,425),(476,545),(430,655),(386,830),(342,950),(336,1152),(288,1152),(292,950),(278,850),(280,700),(312,610),(338,535),(352,480)],[(176,985),(212,932),(290,950),(330,960),(420,940),(456,1020),(430,1055),(335,1090),(300,1072),(265,1095),(200,1060)])}
for n in('77','78'):
    a=cv2.imread(f'/home/claude/anh/{n}.png',-1);H,W=a.shape[:2];al=a[...,3];lab=cv2.cvtColor(cv2.bilateralFilter(a[...,:3],7,22,4),cv2.COLOR_BGR2LAB).astype(np.float32);L,A,B=lab[...,0],lab[...,1]-128,lab[...,2]-128
    A2,B2=cv2.GaussianBlur(A,(0,0),1.6),cv2.GaussianBlur(B,(0,0),1.6);Y,X=np.mgrid[0:H,0:W]
    z=np.zeros((H,W),np.uint8)
    for p in VUNG[n]:cv2.fillPoly(z,[np.array(p)],1)
    hong=((A2-B2>.6)&(A2>4.6)).astype(np.uint8)
    # trong vùng cổ, áo trong, tay: chỉ giữ mảng hồng lớn
    t=(hong&z);k,l,s,_=cv2.connectedComponentsWithStats(cv2.morphologyEx((hong&(z|cv2.dilate(z,np.ones((15,15))))),cv2.MORPH_OPEN,np.ones((3,3))))
    lon=np.isin(l,[i for i in range(1,k) if s[i,4]>(3000 if s[i,1]>940 else 400)]);t=(lon&(z>0)).astype(np.uint8)
    m=np.where(z>0,t,(al>0)).astype(np.uint8);m[:425]=0;m[(Y<446)&(X<502)]=0;m[(Y<470)&(X<350)]=0
    # da và tóc phía trên vai
    if n=='78':m[(Y<490)&(X>512)&(L<70)]=0
    if n=='78':
        ve=np.interp(np.arange(H),[450,460,526,620],[373,371,346,319])[:,None];d_=(Y>450)&(Y<620)&(X<400);m[d_&(X>ve)]=0;m[d_&(X<=ve)&(X>ve-14)]=1
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3)));mf=cv2.GaussianBlur(m.astype(np.float32),(0,0),.9)
    toc=(Y<745)&((X<372)|((Y<520)&(X>498)));mf=np.where(toc&~((n=='78')&(Y>450)&(X>300)&(X<400)),mf*np.clip((L-52)/50,0,1),mf)
    cv2.imwrite(f'/home/claude/anh/{n}-ao.png',(mf*255).astype(np.uint8))
