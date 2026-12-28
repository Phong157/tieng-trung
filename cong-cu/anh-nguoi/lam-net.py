import sys,time,numpy as np,onnxruntime as ort
from PIL import Image
s=ort.InferenceSession('x4.onnx');a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype('f4')/255
H,W=a.shape[:2];O=np.zeros((H*4,W*4,3),'f4');t=time.time();B=128;P=12
for y in range(0,H,B):
    for x in range(0,W,B):
        y0,x0,y1,x1=max(0,y-P),max(0,x-P),min(H,y+B+P),min(W,x+B+P);r=s.run(None,{s.get_inputs()[0].name:a[y0:y1,x0:x1].transpose(2,0,1)[None]})[0][0].transpose(1,2,0)
        e,f=min(H,y+B),min(W,x+B);O[y*4:e*4,x*4:f*4]=r[(y-y0)*4:(e-y0)*4,(x-x0)*4:(f-x0)*4]
print(O.min(),O.max(),time.time()-t);Image.fromarray((O.clip(0,1)*255).round().astype('u1')).save(sys.argv[2])
