import json,re,os,itertools
from collections import Counter
V={x['id']:x for x in json.load(open('/home/claude/tieng-trung/video.json'))};T=json.load(open('tl.json'));N=json.load(open('loi.json'));F=12
B=dict(re.findall(r'(\w+)=(\w+)','d1=cafe d2=nhahang d3=trasua d4=cho d5=sieuthi d6=taxi d7=pho d8=khachsan d9=vanphong d10=nhathuoc d11=dienthoai d12=cua d13=ga d14=congvien b5=hop b6=nhamay b7=dienthoai b8=vanphong b9=hop b10=hop b11=nhamay b12=hop b13=hop b14=dienthoai b15=vanphong b16=nhamay b17=congtruong b18=dienthoai b19=dienthoai b20=tructuyen h1=cafe h2=phongkhach h3=vanphong h4=lophoc h5=pho h6=congvien h7=phongkhach h8=phongkhach h9=cho h10=dienthoai h11=vanphong h12=cafe h13=phongkhach h14=congvien h15=phongkhach h16=hop h17=phongkhach h18=ga h19=cafe h20=congvien h21=lophoc h22=ga'))
P={}
for v,l in dict(le='d1 h1 h19 h22 d11 b7 h10',phucVu='d2',banTra='d3',chuSap='d4 h9',thuNgan='d5',bac='d7 h20',leTan='d8 b10 b19 h15',dongNghiep='d9 b8 h3',bacSi='d10',giaoHang='d12',banVe='d13 h18',baCu='d14',thay='b5 b9 b12 b13 b14 b20 h11 h16',tho='b6',quanDoc='b11 b15 b18',ban='h2 h5 h8 h14',co='h4 h21',banNu='h6 h12',me='h7 h13 h17').items():
    for i in l.split():P[i]=['minh',v]
P['d6']=['taiXe','minh'];P['b8']=['dongNghiep','minh'];P['b16']=['thoTrang','minhMu'];P['b17']=['minhMu','tho']
HOC={'d6':1,'b8':1,'b16':1}
def runs(env,a,b):
    o=[]
    for f in range(int(a*F),int(b*F)):
        if env[f]!='0':
            if o and f-o[-1][1]<=2:o[-1][1]=f+1
            else:o.append([f,f+1])
    return [r for r in o if r[1]-r[0]>1]
def ghep(R,D):
    # chia các tiếng liền nhau thành len(D) câu, độ dài tỉ lệ với câu mẫu; được bỏ đoạn dẫn ở đầu
    best=(1e9,None);n=len(D);m=len(R)
    for s in [x/100 for x in range(45,135,3)]:
        INF=1e9;dp=[[INF]*(m+1) for _ in range(n+1)];pr={}
        for j in range(m+1):dp[0][j]=0
        for i in range(1,n+1):
            for j in range(i,m+1):
                for k in range(i-1,j):
                    if dp[i-1][k]>=INF:continue
                    if i>1 and False:continue
                    L=R[j-1][1]-R[k][0];gap=max([R[q+1][0]-R[q][1] for q in range(k,j-1)] or [0])
                    c=dp[i-1][k]+(L-s*D[i-1])**2+(gap*2)**2*.5
                    if c<dp[i][j]:dp[i][j]=c;pr[i,j]=k
        j=m
        if dp[n][m]<best[0]:
            o=[]
            for i in range(n,0,-1):k=pr[i,j];o.append((R[k][0],R[j-1][1]));j=k
            best=(dp[n][m],o[::-1],s)
    return best
O={};os.makedirs('/home/claude/tieng-trung/cv',exist_ok=True);tr=[]
for id,d in V.items():
    e=N[id]
    if 'steps' in d:k=dict(n=['co'],M=e['env'])
    else:
        t=T[id];S=[x[:6]+(x[6] if len(x)>6 else []) for x in t['S']];p=d['parts'];C=[]
        for a,b,i,q in sorted(e['C'],key=lambda x:-x[3]):
            if q>=.7 and all(b<=x[0]+.1 or a>=x[1]-.1 for x in C):C.append((a,b,i))
        R=runs(e['env'],p[2],p[3]);g=ghep(R,[(l[4][1]-l[4][0])*F for l in d['lines']])
        if g[1]:C+=[(a/F,b/F,i) for i,(a,b) in enumerate(g[1])]
        # chữ A, B ứng với bên nào
        vt=Counter()
        for a,b,i in C:
            for s in S:
                if s[2]==0:
                    for x,y,z in zip(*[iter(s[6:])]*3):
                        n=min(y,b*F)-max(x,a*F)
                        if n>0:vt[z if d['lines'][i][0]=='A' else 1-z]+=n
        A=HOC.get(id,0) if False else (0 if vt[0]>=vt[1] else 1)
        ben=lambda i:A if d['lines'][i][0]=='A' else 1-A
        doi=0
        for s in S:
            if s[2]==0:continue
            c=Counter()
            for a,b,i in C:
                n=min(s[1],b*F)-max(s[0],a*F)
                if n>6:c[ben(i)]+=n
            if c and s[2]==1:
                w=c.most_common(1)[0][0]
                if w!=s[3]:doi+=1;tr.append((id,round(s[0]/F,1),s[2],s[3],w))
        k=dict(b=B[id],n=P[id],S=S,M=t['M'],C=sorted([round(a,2),round(b,2),i,ben(i)] for a,b,i in C))
        if os.path.exists(f'set/{B[id]}-t.png'):k['t']=1
        if B[id]=='dienthoai':k['dt']=1
        if id=='d6':k['lai']=1
        print(id,'đoạn',len(S),'phiếu',dict(vt),'A bên',A,'hoc',t['hoc'],'lỗi ghép',round(g[0]),g[2] if g[1] else '','khác',doi)
    json.dump(k,open(f'/home/claude/tieng-trung/cv/{id}.json','w'),separators=(',',':'),ensure_ascii=False)
print(tr[:40])
