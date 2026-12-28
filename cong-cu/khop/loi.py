import json,subprocess,sys,numpy as np
from scipy.signal import fftconvolve
from multiprocessing import Pool
V={x['id']:x for x in json.load(open('/home/claude/tieng-trung/video.json'))};R=8000
def nghe(id):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'/home/claude/tieng-trung/v2/{id}.mp4','-ac','1','-ar',str(R),'-f','s16le','-'],stdout=subprocess.PIPE).stdout,np.int16).astype(np.float32)/32768
def lam(id):
    a=nghe(id);d=V[id];e=np.convolve(a*a,np.ones(R//12)/(R//12),'same')[R//24::R//12]**.5
    q=np.percentile(e[e>.01],90);env=''.join(str(int(min(9,9*(x/q)**.8))) if x>.02*1 else '0' for x in e)
    if 'steps' in d:return id,dict(env=env)
    C=[];cs=np.concatenate([[0],np.cumsum(a.astype(np.float64)**2)])
    for i,l in enumerate(d['lines']):
        t0,t1=l[4];b=a[int(t0*R):int(t1*R)];n=len(b)
        c=fftconvolve(a,b[::-1],'valid')/np.sqrt((cs[n:]-cs[:-n])*float((b.astype(np.float64)**2).sum())+1e-9)
        while True:
            k=int(c.argmax())
            if c[k]<.6:break
            C.append([round(k/R,2),round((k+n)/R,2),i,round(float(c[k]),2)]);c[max(0,k-n//2):k+n//2]=0
    C.sort();return id,dict(env=env,C=C)
if __name__=='__main__':
    with Pool(2) as p:O=dict(p.imap(lam,V))
    json.dump(O,open('loi.json','w'))
    for i in('d1','d6','h20','b9'):print(i,V[i]['parts'],len(V[i]['lines']),O[i]['C'])
    print({i:round(len(o['C'])/len(V[i]['lines']),1) for i,o in O.items() if 'C' in o})
