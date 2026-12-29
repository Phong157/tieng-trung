# na/co1.mp4: trái là màu, phải là độ trong. Đoạn nói 71..157 (trộn mép) x4, rồi đoạn chờ 206..239 và qua lại 221..239
import cv2,numpy as np,subprocess
X,Y,W,H=80,8,520,704;E=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17));kho={}
def rd(i):
    if i not in kho:
        a=cv2.imread(f'm/{i:03d}.png',-1)[Y:Y+H,X:X+W].astype(np.float32);al=a[...,3:]/255
        gan=cv2.GaussianBlur(cv2.dilate((al[...,0]>.02).astype(np.uint8),E).astype(np.float32),(0,0),2)[...,None]
        kho[i]=(a[...,:3]*gan+np.float32([70,60,55])*(1-gan),al)
    return kho[i]
def tron(i,j,k):
    (c,a),(d,b)=rd(i),rd(j);m=a*(1-k)+b*k;return ((c*a*(1-k)+d*b*k+.001*c)/(m+.001),m)
vong=[]
for i in range(71,158):
    k=(i-152)/7 # 153..157 trộn dần sang đoạn đầu (i-87)
    vong.append(tron(i,i-87,k) if k>0 else rd(i))
noi=vong*4
ql=list(range(222,240))+list(range(238,220,-1))
cho=[rd(i) for i in range(206,222)]
for _ in range(6):
    for n,i in enumerate(ql):
        j=ql[(n+1)%len(ql)];cho+= [rd(i),tron(i,j,.5)]
print('doan',len(noi)/24,16/24,(len(noi)+len(cho))/24)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{2*W}x{H}','-r','24','-i','-','-an','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-profile:v','main','-preset','slow','-crf','25','-g','24','-pix_fmt','yuv420p','-movflags','+faststart','co1.mp4'],stdin=subprocess.PIPE)
for c,a in noi+cho: p.stdin.write(np.hstack([c,np.repeat(a*255,3,2)]).clip(0,255).round().astype(np.uint8).tobytes())
p.stdin.close();p.wait()
