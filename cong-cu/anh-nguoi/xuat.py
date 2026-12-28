import cv2
from PIL import Image
for n,o in(('77','co1'),('78','co2')):
    a=cv2.cvtColor(cv2.imread(f'/home/claude/anh/{n}.png',-1),cv2.COLOR_BGRA2RGBA);m=cv2.imread(f'/home/claude/anh/{n}-ao.png',0)
    Image.fromarray(a).save(f'/home/claude/tieng-trung/na/{o}.webp',quality=92,alpha_quality=100,method=6);Image.fromarray(m).save(f'/home/claude/tieng-trung/na/{o}-ao.webp',quality=90)
