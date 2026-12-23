// Bộ nhân vật hoạt hình, tạo từ src/video/nguoi.js
(()=>{const module={};
const S1='#f2c5a0',S2='#e0a67e',S3='#c98a62';
const C={
 M:{hair:'#23201f',style:'short',top:'#2f7fb8',cl:'polo',col:'#fff'},
 MH:{hair:'#23201f',style:'short',top:'#2f7fb8',cl:'vest',hat:'helmet',hatc:'#f5c518'},
 LI:{f:1,hair:'#3a2622',style:'long',top:'#e58a7b',cl:'tee',col:'#fbe9e4'},
 WAIT:{f:1,hair:'#2a1f1d',style:'bun',top:'#c8321f',cl:'apron',apron:'#7a1c10',col:'#f7e3c4'},
 SHOP:{hair:'#2b2320',style:'short2',top:'#f4efe6',cl:'apron',apron:'#5b8f6d',hat:'cap',hatc:'#5b8f6d'},
 BOSS:{f:1,hair:'#3b2a25',style:'curly',top:'#8c4a8f',cl:'tee',col:'#efd9f0',age:1},
 CASH:{f:1,hair:'#2a2422',style:'bob',top:'#2e8b7a',cl:'polo',col:'#dff3ee'},
 DRIVER:{hair:'#4a4644',style:'side',top:'#e9e6df',cl:'shirt',col:'#fff',age:1},
 UNCLE:{hair:'#c9cbcf',style:'old',top:'#7d8b99',cl:'polo',col:'#a9b5c0',glass:1,age:1,brow:'#9da1a8'},
 RECEP:{f:1,hair:'#221b1a',style:'bun',top:'#1f3657',cl:'suit',shirt:'#fff',scarf:'#c8321f'},
 COL:{hair:'#2c2522',style:'side',top:'#dfe9f2',cl:'shirt',col:'#fff',glass:1},
 DOC:{f:1,hair:'#33241f',style:'pony',top:'#ffffff',cl:'coat',shirt:'#8fc3d8',glass:1},
 COUR:{hair:'#231e1c',style:'short',top:'#e9a21b',cl:'polo',col:'#22344a',hat:'cap',hatc:'#22344a'},
 TICKET:{f:1,hair:'#231c1a',style:'bob',top:'#27518a',cl:'suit',shirt:'#fff',scarf:'#e9a21b',hat:'beret',hatc:'#27518a'},
 AUNT:{f:1,hair:'#a9a5a3',style:'curly',top:'#3f8f8b',cl:'tee',col:'#cfe9e6',age:1},
 WANG:{hair:'#2a2523',style:'side',top:'#33404f',cl:'suit',shirt:'#fff',tie:'#c8321f'},
 LG:{hair:'#3b3633',style:'side',top:'#6d7f8e',cl:'polo',col:'#dfe5ea',glass:1,age:1},
 WORK:{hair:'#2a2523',style:'short',top:'#4b6a86',cl:'vest',hat:'helmet',hatc:'#f5c518'},
 FORE:{hair:'#4a4644',style:'side',top:'#6d7f8e',cl:'vest',hat:'helmet',hatc:'#ffffff',age:1},
 BAN:{hair:'#2b2320',style:'short2',top:'#5b8f6d',cl:'tee',col:'#dcefe2'},
 HOC:{f:1,hair:'#4a2d22',style:'pony',top:'#f3b23c',cl:'tee',col:'#fff3d6'},
 ME:{f:1,hair:'#6a5a55',style:'bun',top:'#8f6aa8',cl:'apron',apron:'#f3d9c4',col:'#e7d9ef',age:1},
 GV:{f:1,hair:'#2a1f1d',style:'long',top:'#17466b',cl:'suit',shirt:'#fff'},
 // Ngao du: người gặp trên đường
 HDV:{f:1,hair:'#231c1a',style:'pony',top:'#d8443a',cl:'polo',col:'#fff',hat:'cap',hatc:'#f2c14e'},
 ONG:{hair:'#d3d5d8',style:'old',top:'#5f7d6a',cl:'vest2',vest:'#b9a47c',col:'#3f5849',glass:1,age:1,brow:'#a9adb3'},
 BAO:{f:1,hair:'#3a2b27',style:'bun',top:'#e59a4a',cl:'apron',apron:'#fdf6ea',col:'#fff1dc',age:1},
 XICHLO:{hair:'#3f3a38',style:'short',top:'#b9372c',cl:'vest2',vest:'#3a4654',col:'#f4efe6',age:1,hat:'cap',hatc:'#3a4654'},
 THUPHAP:{hair:'#8f9196',style:'side',top:'#e8e2d4',cl:'tang',col:'#b7a988',glass:1,age:1,brow:'#7b7d82'},
 THUYEN:{hair:'#2c2724',style:'short',top:'#3f6f8f',cl:'polo',col:'#dbe8ef',hat:'straw',hatc:'#e2c078',age:1},
 ANNA:{f:1,hair:'#d9a441',style:'long',top:'#4d8a7a',cl:'tee',col:'#e4f2ee',brow:'#b7832c'},
 VANPHONG:{f:1,hair:'#1f1a1a',style:'bob',top:'#e9ddd2',cl:'suit',shirt:'#fff',scarf:'#5a7fb0'},
 CHAYBO:{hair:'#4a4644',style:'short',top:'#ef7f2d',cl:'tee',col:'#fff0e0',age:1},
 TRA:{f:1,hair:'#1f1817',style:'bun',top:'#9fc7b4',cl:'tang',col:'#4f8a74'},
 LAMVUON:{hair:'#b9bbbf',style:'old',top:'#4f6b8a',cl:'tang',col:'#33485f',hat:'straw',hatc:'#dcbb76',age:1,brow:'#94979d'},
 ODU:{f:1,hair:'#201817',style:'long',top:'#f4f6f8',cl:'tang',col:'#8fb0c9'},
 XEDAP:{hair:'#2a2422',style:'short2',top:'#3d9a6b',cl:'polo',col:'#fff'},
 NHATRO:{f:1,hair:'#2d211e',style:'curly',top:'#34507a',cl:'apron',apron:'#e9eef5',col:'#dfe7f1'},
 NHUOM:{f:1,hair:'#b5b2b1',style:'bun',top:'#2f4f8f',cl:'tang',col:'#dfe8f6',age:1},
 THUYETMINH:{hair:'#2c2522',style:'side',top:'#6a5a48',cl:'suit',shirt:'#f6efe2',tie:'#8b3a2b',glass:1},
 DAUBEP:{hair:'#2f2a28',style:'short',top:'#f7f7f5',cl:'apron',apron:'#b5372b',col:'#eee',hat:'chef',hatc:'#ffffff',age:1},
 GAUTRUC:{f:1,hair:'#33241f',style:'pony',top:'#6fa25a',cl:'vest2',vest:'#4a7340',col:'#eaf3e4',hat:'cap',hatc:'#4a7340'},
 ONGTRA:{hair:'#c9cbcf',style:'old',top:'#8a4a3c',cl:'tang',col:'#e3c48f',age:1,brow:'#9da1a8'},
 NHIEPANH:{f:1,hair:'#4a2f26',style:'bob',top:'#d9b23c',cl:'vest2',vest:'#5c6470',col:'#fff3cf'},
 TAYTANG:{hair:'#1f1a18',style:'short',top:'#7a2f2a',cl:'tang',col:'#e8a92f',hat:'felt',hatc:'#6b4a30'},
 CASI:{hair:'#2b2320',style:'side',top:'#39434f',cl:'tee',col:'#c9d2db',hat:'felt',hatc:'#2f3843'},
 NAPTAY:{f:1,hair:'#a9a5a3',style:'bun',top:'#2c4f86',cl:'vest2',vest:'#a8322c',col:'#f0e2c8',hat:'nap',hatc:'#27406b',age:1}
};
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const P=(c,f,fill)=>{c.beginPath();f(c);c.closePath();c.fillStyle=fill;c.fill()};
const el=(c,x,y,a,b,fill,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fillStyle=fill;c.fill()};
const ln=(c,pts,w,col)=>{c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.stroke()};

function hairBack(c,L,d){const h=L.hair,k=shade(h,-.25);
  if(L.style==='long')P(c,c=>{c.moveTo(-58,-20);c.bezierCurveTo(-66,60,-72,110,-58,150);c.bezierCurveTo(-20,162,20,162,58,150);c.bezierCurveTo(72,110,66,60,58,-20)},k);
  if(L.style==='bob')P(c,c=>{c.moveTo(-60,-20);c.bezierCurveTo(-70,30,-66,62,-52,74);c.lineTo(52,74);c.bezierCurveTo(66,62,70,30,60,-20)},k);
  if(L.style==='pony'){P(c,c=>{c.moveTo(-d*40,-50);c.bezierCurveTo(-d*110,-40,-d*96,40,-d*84,86);c.bezierCurveTo(-d*66,60,-d*62,20,-d*44,0)},k)}
  if(L.style==='bun')el(c,-d*14,-74,27,24,k);
  if(L.style==='curly')for(const[x,y,r]of[[-52,-24,24],[-58,6,22],[-50,32,20],[52,-24,24],[58,6,22],[50,32,20]])el(c,x,y,r,r,k)}
function hairFront(c,L,d){const h=L.hair,hi=shade(h,.13),o=d*7;
  const cap=(low)=>P(c,c=>{c.moveTo(-55,low);c.bezierCurveTo(-62,-40,-44,-76,0,-76);c.bezierCurveTo(44,-76,62,-40,55,low);c.bezierCurveTo(52,-14,48,-24,42,-30);c.bezierCurveTo(20+o,-40,-20+o,-40,-42,-30);c.bezierCurveTo(-48,-24,-52,-14,-55,low)},h);
  if(L.style==='short'||L.style==='short2'){cap(-4);P(c,c=>{c.moveTo(-46,-26);c.bezierCurveTo(-30,-66,10,-74,30,-66);c.bezierCurveTo(52,-58,54,-40,47,-24);c.bezierCurveTo(36,-34,26,-30,14+o,-24);c.bezierCurveTo(10+o,-32,4+o,-34,-6+o,-26);c.bezierCurveTo(-12+o,-34,-20+o,-34,-26+o,-24);c.bezierCurveTo(-34,-32,-40,-32,-46,-26)},h);P(c,c=>{c.moveTo(-22,-60);c.bezierCurveTo(-4,-72,18,-72,32,-60);c.bezierCurveTo(14,-64,-4,-62,-22,-60)},hi)}
  if(L.style==='side'){cap(-6);P(c,c=>{c.moveTo(-44,-24);c.bezierCurveTo(-46,-50,-30,-62,-18+o,-58);c.bezierCurveTo(10,-46,34,-40,48,-22);c.bezierCurveTo(56,-46,44,-74,6,-78);c.bezierCurveTo(-34,-80,-58,-54,-50,-20)},h);P(c,c=>{c.moveTo(-14,-64);c.bezierCurveTo(8,-72,30,-64,42,-48);c.bezierCurveTo(22,-58,4,-58,-14,-64)},hi)}
  if(L.style==='old'){P(c,c=>{c.moveTo(-55,2);c.bezierCurveTo(-64,-30,-54,-50,-40,-58);c.bezierCurveTo(-44,-36,-46,-20,-48,0)},h);P(c,c=>{c.moveTo(55,2);c.bezierCurveTo(64,-30,54,-50,40,-58);c.bezierCurveTo(44,-36,46,-20,48,0)},h);P(c,c=>{c.moveTo(-40,-56);c.bezierCurveTo(-20,-76,20,-76,40,-56);c.bezierCurveTo(16,-62,-14,-62,-40,-56)},h)}
  if(['long','bob','bun','pony'].includes(L.style)){cap(L.style==='bun'||L.style==='pony'?-8:16);P(c,c=>{c.moveTo(-50,-8);c.bezierCurveTo(-46,-44,-20,-58,4+o,-56);c.bezierCurveTo(0+o,-40,-24,-26,-50,-8)},h);P(c,c=>{c.moveTo(51,-6);c.bezierCurveTo(48,-40,28,-56,-2+o,-58);c.bezierCurveTo(4+o,-40,28,-28,51,-6)},h);P(c,c=>{c.moveTo(-30,-58);c.bezierCurveTo(-10,-72,20,-70,36,-54);c.bezierCurveTo(16,-62,-8,-62,-30,-58)},hi);
    if(L.style==='long'||L.style==='bob'){const y=L.style==='bob'?60:96;P(c,c=>{c.moveTo(-54,-20);c.bezierCurveTo(-66,20,-64,y-20,-56,y);c.bezierCurveTo(-44,y-20,-46,20,-47,-10)},h);P(c,c=>{c.moveTo(54,-20);c.bezierCurveTo(66,20,64,y-20,56,y);c.bezierCurveTo(44,y-20,46,20,47,-10)},h)}}
  if(L.style==='curly'){for(const[x,y,r]of[[-46,-34,20],[-30,-54,22],[-6,-62,23],[20,-60,22],[40,-44,21],[-36+o,-34,13],[-16+o,-38,13],[6+o,-39,13],[26+o,-36,13]])el(c,x,y,r,r,h);el(c,-8,-68,12,7,hi)}}
function hat(c,L,d){if(!L.hat)return;const h=L.hatc,k=shade(h,-.18);
  if(L.hat==='cap'){P(c,c=>{c.moveTo(-58,-26);c.bezierCurveTo(-62,-102,62,-102,58,-26);c.bezierCurveTo(20,-38,-20,-38,-56,-28)},h);P(c,c=>{c.moveTo(-34+d*22,-34);c.bezierCurveTo(-20+d*50,-22,20+d*50,-22,40+d*22,-34);c.bezierCurveTo(24+d*22,-44,-20+d*22,-44,-34+d*22,-34)},k);el(c,0,-82,6,4,k)}
  if(L.hat==='helmet'){P(c,c=>{c.moveTo(-62,-24);c.bezierCurveTo(-64,-96,64,-96,62,-24);c.bezierCurveTo(24,-36,-24,-36,-62,-24)},h);P(c,c=>{c.moveTo(-68,-22);c.bezierCurveTo(-30,-42,30,-42,68,-22);c.bezierCurveTo(66,-14,60,-14,54,-18);c.bezierCurveTo(20,-30,-20,-30,-54,-18);c.bezierCurveTo(-60,-14,-66,-14,-68,-22)},k);P(c,c=>{c.moveTo(-9,-80);c.lineTo(9,-80);c.lineTo(11,-38);c.lineTo(-11,-38)},shade(h,.25))}
  if(L.hat==='straw'){el(c,0,-34,98,21,k);el(c,0,-38,96,19,h);P(c,c=>{c.moveTo(-50,-40);c.bezierCurveTo(-42,-96,42,-96,50,-40);c.quadraticCurveTo(0,-24,-50,-40)},shade(h,.12));c.beginPath();c.moveTo(-49,-46);c.quadraticCurveTo(0,-30,49,-46);c.lineWidth=8;c.strokeStyle='#8a5a34';c.stroke();for(let i=-3;i<4;i++){c.beginPath();c.moveTo(i*24,-38+Math.abs(i));c.lineTo(i*29,-22-Math.abs(i)*2);c.lineWidth=1.6;c.strokeStyle=k;c.stroke()}}
  if(L.hat==='chef'){for(const[x,y,q]of[[-34,-92,30],[34,-92,30],[0,-104,36]])el(c,x,y,q,q*.86,h);P(c,c=>{c.moveTo(-54,-28);c.lineTo(-50,-84);c.lineTo(50,-84);c.lineTo(54,-28);c.quadraticCurveTo(0,-42,-54,-28)},shade('#e9edf0',0));for(const x of[-28,0,28])ln(c,[[x,-48],[x*.94,-80]],2,'#cfd6db')}
  if(L.hat==='felt'){el(c,0,-34,82,17,k);P(c,c=>{c.moveTo(-50,-38);c.bezierCurveTo(-50,-98,-18,-92,0,-86);c.bezierCurveTo(18,-92,50,-98,50,-38);c.quadraticCurveTo(0,-24,-50,-38)},h);c.beginPath();c.moveTo(-50,-46);c.quadraticCurveTo(0,-30,50,-46);c.lineWidth=9;c.strokeStyle='#d9a441';c.stroke()}
  if(L.hat==='nap'){P(c,c=>{c.moveTo(-60,-22);c.bezierCurveTo(-66,-92,66,-92,60,-22);c.bezierCurveTo(24,-40,-24,-40,-60,-22)},h);c.beginPath();c.moveTo(-59,-28);c.quadraticCurveTo(0,-50,59,-28);c.lineWidth=7;c.strokeStyle='#f0e2c8';c.stroke()}
  if(L.hat==='beret'){P(c,c=>{c.moveTo(-52,-42);c.bezierCurveTo(-56,-88,60,-92,56,-44);c.bezierCurveTo(20,-54,-20,-52,-52,-42)},h);el(c,20,-62,7,6,'#e9a21b')}}

function mouth(c,x,y,o,sm,f){ // o 0..1
  if(o<.08){c.beginPath();c.moveTo(x-13,y-sm*2);c.quadraticCurveTo(x,y+4+sm*6,x+13,y-sm*2);c.lineWidth=3.6;c.lineCap='round';c.strokeStyle=f?'#b5453f':'#8a4636';c.stroke();return}
  const w=13+(1-o)*3,h=5+o*13;c.save();c.beginPath();c.moveTo(x-w,y-2);c.quadraticCurveTo(x,y-6,x+w,y-2);c.quadraticCurveTo(x+w*.8,y+h,x,y+h);c.quadraticCurveTo(x-w*.8,y+h,x-w,y-2);c.closePath();c.fillStyle='#7a2320';c.fill();c.clip();c.fillStyle='#fff';c.fillRect(x-w,y-7,2*w,6+o*2);el(c,x,y+h+1,w*.7,h*.45,'#dd6a66');c.restore()}
function neckOf(c){P(c,c=>{c.moveTo(-21,36);c.lineTo(21,36);c.lineTo(24,102);c.lineTo(-24,102)},S1);P(c,c=>{c.moveTo(-21,44);c.quadraticCurveTo(0,84,22,48);c.lineTo(22,66);c.quadraticCurveTo(4,92,-22,68)},S2)}
function head(c,L,o){const d=o.dir||0,fx=d*13;
  c.save();c.translate(0,40);c.rotate((o.tilt||0));c.translate(0,-40+(o.nod||0));
  el(c,-53+(d>0?4:0),6,10,14,S2);el(c,53+(d<0?-4:0),6,10,14,S2);
  P(c,c=>{c.moveTo(-52,-20);c.bezierCurveTo(-54,-86,54,-86,52,-20);c.bezierCurveTo(54,20,46,42,26,56);c.bezierCurveTo(12,65,-12,65,-26,56);c.bezierCurveTo(-46,42,-54,20,-52,-20)},S1);
  c.save();c.globalAlpha=.32;el(c,-28+fx,26,12,8,'#ee8a78');el(c,28+fx,26,12,8,'#ee8a78');c.restore();
  if(L.age){c.save();c.globalAlpha=.55;ln(c,[[-24+fx,31],[-27+fx,40]],2.2,S3);ln(c,[[24+fx,31],[27+fx,40]],2.2,S3);c.restore()}
  // mắt
  const b=o.blink?.12:1,gx=(o.gaze??d)*3;for(const s of[-1,1]){const x=s*22+fx*1.05;if(b<1)ln(c,[[x-8,5],[x,7],[x+8,5]],3.4,'#2a1d1a');else{el(c,x,4,9.6,10.6,'#fff');el(c,x+gx,5,6.9,8.4,'#2a1d1a');el(c,x+gx+2.4,1.6,2.3,2.6,'#fff');c.beginPath();c.moveTo(x-11,0);c.quadraticCurveTo(x,-10,x+11,0);c.lineWidth=L.f?4.2:3.4;c.lineCap='round';c.strokeStyle='#2a1d1a';c.stroke();if(L.f)ln(c,[[x+s*10,0],[x+s*14.5,-4]],3,'#2a1d1a')}
    const by=-17-(o.brow||0)*6;c.beginPath();c.moveTo(x-12,by+(s<0?3:1)-(o.worry||0)*(s<0?-3:3));c.quadraticCurveTo(x,by-5,x+12,by+(s<0?1:3)-(o.worry||0)*(s<0?3:-3));c.lineWidth=L.f?3.6:5;c.strokeStyle=L.brow||shade(L.hair,.05);c.stroke()}
  c.beginPath();c.moveTo(fx*1.35-1,12);c.quadraticCurveTo(fx*1.35+(d>=0?8:-8),22,fx*1.35-2,24);c.lineWidth=3;c.strokeStyle=S3;c.lineCap='round';c.stroke();
  mouth(c,fx*1.15,38,o.mouth||0,o.smile??1,L.f);
  hairFront(c,L,d);
  if(L.glass){c.lineWidth=3.2;c.strokeStyle='#2f3a45';for(const s of[-1,1]){c.beginPath();c.roundRect(s*22+fx*1.05-15,-9,30,26,9);c.stroke()}ln(c,[[-7+fx,2],[7+fx,2]],3,'#2f3a45');ln(c,[[-37+fx,2],[-51,0]],3,'#2f3a45');ln(c,[[37+fx,2],[51,0]],3,'#2f3a45')}
  hat(c,L,d);c.restore()}
function hand(c,x,y,a,k){c.save();c.translate(x,y);c.rotate(a);
  if(k==='open'){for(const[i,l]of[[-12,27],[-4,32],[4,31],[12,25]])ln(c,[[i,-6],[i*1.25,-l]],8.6,S1);ln(c,[[13,4],[25,-8]],9,S1);el(c,0,2,17,17,S1)}
  else if(k==='point'){ln(c,[[-3,-8],[-3,-36]],9,S1);el(c,0,0,16,16,S1);ln(c,[[-9,-6],[10,-6]],2,S2)}
  else if(k==='thumb'){ln(c,[[-2,-8],[-4,-32]],11,S1);el(c,0,0,18,17,S1);for(const y of[-5,2,9])ln(c,[[2,y],[13,y]],2,S2)}
  else{el(c,0,0,17,18,S1);ln(c,[[11,-5],[16,-15]],9,S1);ln(c,[[-7,-11],[-7,-2]],2,S2);ln(c,[[0,-12],[0,-3]],2,S2)}c.restore()}
function arm(c,L,sd,to,hk,ha,bend){const w=L.f?.88:1,sx=sd*94*w,sy=146,U=100,F=96;let dx=to[0]-sx,dy=to[1]-sy,D=Math.min(U+F-2,Math.hypot(dx,dy)||1);const t=Math.atan2(dy,dx),a=Math.acos((U*U+D*D-F*F)/(2*U*D)),s=bend??(sd>0?-1:1),ex=sx+Math.cos(t-a*-s)*U,ey=sy+Math.sin(t-a*-s)*U,hx=sx+Math.cos(t)*D,hy=sy+Math.sin(t)*D;
  const lng=['shirt','suit','coat','apron','vest','tang','vest2'].includes(L.cl),col=shade(L.top==='#ffffff'?'#eef2f5':L.top,-.07);
  if(!lng)ln(c,[[sx,sy],[ex,ey],[hx,hy]],27,S1);
  ln(c,lng?[[sx,sy],[ex,ey],[ex+(hx-ex)*.82,ey+(hy-ey)*.82]]:[[sx,sy],[sx+(ex-sx)*.62,sy+(ey-sy)*.62]],L.f?36:41,col);
  hand(c,hx,hy,ha??Math.atan2(hy-ey,hx-ex)+Math.PI/2,hk)}
function body(c,L,o){const w=L.f?.88:1,t=L.top;c.save();c.scale(w,1);
  P(c,c=>{c.moveTo(-30,86);c.bezierCurveTo(-60,104,-96,104,-112,140);c.bezierCurveTo(-120,220,-112,330,-108,440);c.lineTo(108,440);c.bezierCurveTo(112,330,120,220,112,140);c.bezierCurveTo(96,104,60,104,30,86);c.bezierCurveTo(14,100,-14,100,-30,86)},t);
  c.save();c.globalAlpha=.09;P(c,c=>{c.moveTo(60,102);c.bezierCurveTo(98,108,114,130,114,160);c.lineTo(108,440);c.lineTo(66,440);c.bezierCurveTo(84,300,80,180,60,102)},'#000');c.restore();
  const neck=(q)=>P(c,c=>{c.moveTo(-29,87);c.quadraticCurveTo(0,q,29,87);c.quadraticCurveTo(0,97,-29,87)},S1);
  const collar=k=>{P(c,c=>{c.moveTo(-31,82);c.lineTo(-2,112);c.lineTo(-24,126);c.lineTo(-44,96)},k);P(c,c=>{c.moveTo(31,82);c.lineTo(2,112);c.lineTo(24,126);c.lineTo(44,96)},k)};
  if(L.cl==='tee'){neck(126);c.beginPath();c.moveTo(-31,87);c.quadraticCurveTo(0,130,31,87);c.lineWidth=6;c.strokeStyle=L.col;c.stroke()}
  if(L.cl==='tang'){neck(112);const k=L.col;P(c,c=>{c.moveTo(-31,84);c.quadraticCurveTo(-34,70,-24,66);c.quadraticCurveTo(-14,92,0,98);c.quadraticCurveTo(14,92,24,66);c.quadraticCurveTo(34,70,31,84);c.quadraticCurveTo(14,108,0,112);c.quadraticCurveTo(-14,108,-31,84)},k);ln(c,[[0,110],[0,440]],3,shade(t,-.22));for(let y=132;y<430;y+=52){ln(c,[[-17,y],[17,y]],6,k);el(c,0,y,6,6,k)}}
  if(L.cl==='vest2'){neck(118);collar(L.col);for(const s of[-1,1])P(c,c=>{c.moveTo(s*42,96);c.lineTo(s*88,108);c.bezierCurveTo(s*90,180,s*102,220,s*108,250);c.lineTo(s*108,440);c.lineTo(s*14,440);c.lineTo(s*14,210)},L.vest);for(const s of[-1,1]){c.beginPath();c.roundRect(s*60-24,286,48,44,6);c.lineWidth=3;c.strokeStyle=shade(L.vest,-.2);c.stroke();ln(c,[[s*60-24,300],[s*60+24,300]],3,shade(L.vest,-.2))}}
  if(L.cl==='polo'||L.cl==='shirt'){neck(118);P(c,c=>{c.moveTo(-9,106);c.lineTo(9,106);c.lineTo(9,L.cl==='shirt'?440:176);c.lineTo(-9,L.cl==='shirt'?440:176)},shade(t,L.cl==='shirt'?-.05:.12));for(let y=132;y<(L.cl==='shirt'?430:176);y+=36)el(c,0,y,3.2,3.2,shade(t,-.3));collar(L.col)}
  if(L.cl==='suit'||L.cl==='coat'){P(c,c=>{c.moveTo(-31,86);c.lineTo(0,236);c.lineTo(31,86);c.quadraticCurveTo(0,104,-31,86)},L.shirt);neck(108);if(L.tie){P(c,c=>{c.moveTo(-8,102);c.lineTo(8,102);c.lineTo(6,118);c.lineTo(12,200);c.lineTo(0,220);c.lineTo(-12,200);c.lineTo(-6,118)},L.tie)}if(L.scarf){P(c,c=>{c.moveTo(-26,88);c.quadraticCurveTo(0,116,26,88);c.lineTo(18,112);c.quadraticCurveTo(0,124,-18,112)},L.scarf);P(c,c=>{c.moveTo(-2,112);c.lineTo(20,146);c.lineTo(2,150);c.lineTo(-8,118)},shade(L.scarf,-.15))}else if(!L.tie)collar(L.shirt);
    const k=shade(t==='#ffffff'?'#e9eef2':t,t==='#ffffff'?0:.12);for(const s of[-1,1])P(c,c=>{c.moveTo(s*31,84);c.lineTo(s*56,100);c.lineTo(s*50,142);c.lineTo(s*62,152);c.lineTo(s*2,240);c.lineTo(s*30,120)},k);ln(c,[[0,240],[0,440]],2.4,shade(t==='#ffffff'?'#cfd8df':t,-.3));if(L.cl==='coat'){c.beginPath();c.moveTo(-40,110);c.bezierCurveTo(-46,190,-10,200,-8,170);c.moveTo(40,110);c.bezierCurveTo(46,170,30,196,24,206);c.lineWidth=5;c.strokeStyle='#46525e';c.stroke();el(c,24,212,9,9,'#8794a0')}}
  if(L.cl==='apron'){neck(118);collar(shade(t,.2));P(c,c=>{c.moveTo(-50,168);c.lineTo(50,168);c.bezierCurveTo(54,210,84,226,92,250);c.lineTo(92,440);c.lineTo(-92,440);c.lineTo(-92,250);c.bezierCurveTo(-84,226,-54,210,-50,168)},L.apron);ln(c,[[-46,170],[-40,104]],8,L.apron);ln(c,[[46,170],[40,104]],8,L.apron);c.beginPath();c.roundRect(-34,262,68,50,8);c.lineWidth=3;c.strokeStyle=shade(L.apron,.25);c.stroke()}
  if(L.cl==='vest'){neck(118);collar(shade(t,.2));for(const s of[-1,1])P(c,c=>{c.moveTo(s*40,96);c.lineTo(s*88,108);c.bezierCurveTo(s*90,180,s*100,220,s*106,250);c.lineTo(s*106,440);c.lineTo(s*6,440);c.lineTo(s*6,190)},'#f07d1a');for(const y of[250,312])for(const s of[-1,1])P(c,c=>{c.moveTo(s*6,y);c.lineTo(s*107,y);c.lineTo(s*107,y+20);c.lineTo(s*6,y+20)},'#f4f1d0');for(const s of[-1,1])ln(c,[[s*62,108],[s*66,246]],16,'#f4f1d0')}
  c.restore()}
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
// cử chỉ: vị trí hai bàn tay (tay phía người kia = sd*dir)
function pose(L,o){const d=(o.dir||0)>=0?1:-1,t=o.t||0,r=[d*112,352],l=[-d*112,352],w=Math.sin(t*3.1)*7,g=o.arm||'rest',k=o.k??1;let A={n:r,nk:'fist',f:l,fk:'fist'};
  if(g==='talk')A.n=[d*(150+w*.8),250+Math.cos(t*2.3)*8],A.nk='open',A.na=d*1.0,A.nb=d;
  if(g==='wave')A.n=[d*158,66],A.nk='open',A.na=Math.sin(t*9)*.32+d*.1,A.nb=d;
  if(g==='point')A.n=[d*205,190+w*.4],A.nk='point',A.na=d*1.4,A.nb=d;
  if(g==='self')A.n=[d*14,236+w*.4],A.nk='open',A.na=-d*1.2;
  if(g==='offer')A.n=[d*178,236+w*.5],A.nk='fist',A.na=d*1.2,A.nb=d;
  if(g==='phone')A.f=[-d*62,22],A.fk='fist',A.fa=-d*.2;
  if(g==='think')A.n=[d*20,80],A.nk='fist',A.na=-d*.5;
  if(g==='up')A.n=[d*150,112+w*.5],A.nk='point',A.na=0,A.nb=d;
  if(g==='good')A.n=[d*150,150+w*.4],A.nk='thumb',A.na=0,A.nb=d;
  if(g==='wheel')A.n=[d*70,300+w*.3],A.f=[-d*40,300-w*.3];
  A.n=mix(r,A.n,k);A.f=mix(l,A.f,k);return[A,d]}
function person(c,id,o){const L=C[id];c.save();c.translate(o.x,o.y);c.scale(o.s,o.s);const br=Math.sin((o.t||0)*1.7+(o.x||0))*1.8;const[A,d]=pose(L,o);
  c.save();c.translate(0,br);
  c.save();c.translate((o.dir||0)*3,0);hairBack(c,L,o.dir||1);neckOf(c);c.restore();
  if(o.arm!=='phone')arm(c,L,-d,A.f,A.fk,A.fa);
  body(c,L,o);c.restore();c.save();c.translate((o.dir||0)*3,br*1.3);head(c,L,o);c.restore();c.save();c.translate(0,br);
  if(o.arm==='phone'){P(c,c=>{c.roundRect(-d*62-9,-24,18,58,6)},'#20262d');arm(c,L,-d,A.f,A.fk,A.fa,d>0?-1:1)}
  if(o.hold){const[i,z]=o.hold;c.save();c.translate(A.n[0]+(d*z*.1),A.n[1]-z*.62);c.drawImage(i,-z/2,-z/2,z,z);c.restore()}
  if(o.prop){c.save();c.translate(...A.n);o.prop(c,d);c.restore()}
  arm(c,L,d,A.n,A.nk,A.na,A.nb);c.restore();c.restore()}
module.exports={person,C,P,el,ln,shade};

window.NV=module.exports})();
