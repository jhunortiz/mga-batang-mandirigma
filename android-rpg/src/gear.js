// Dresses a hero: takes the drawn body for the worn armor and paints the exact weapon, helmet, gloves and boots onto every pose.
const RAMP={ // dark, middle, light
 cloth:[[52,36,26],[158,122,84],[226,198,156]],
 0:[[34,17,8],[124,74,38],[204,146,88]],
 1:[[20,24,32],[104,114,130],[230,238,248]],
 2:[[44,24,8],[190,136,44],[255,240,178]],
 3:[[74,14,0],[236,112,18],[255,246,190]]};
const cache={};
export const pic=s=>cache[s]||(cache[s]=new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(Error('missing '+s));i.src=s}));
export const js=s=>cache[s]||(cache[s]=fetch(s).then(r=>r.json()));
const px=(img,w,h,q=1,soft=false)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=soft;x.drawImage(img,0,0,img.width*q,img.height,0,0,w,h);return x.getImageData(0,0,w,h)};
const ramp=(p,v)=>{const [a,b,c]=p,k=v<.5?v*2:v*2-1,q=v<.5?a:b,r=v<.5?b:c;return[q[0]+(r[0]-q[0])*k,q[1]+(r[1]-q[1])*k,q[2]+(r[2]-q[2])*k]};
const lut=p=>Array.from({length:256},(_,i)=>ramp(p,i/255));
const hexRamp=h=>{const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16));return[c.map(v=>v*.22),c.map(v=>v*.72),c.map(v=>v*.6+100)]};
export const tier=it=>it?Math.min(3,it.q):-1;
export const bodyName=(h,eq)=>'h_'+h.id+Math.max(0,tier(eq.armor));
export const lookKey=(h,eq)=>[h.id,...['armor','weapon','helm','gloves','boots'].map(k=>tier(eq[k]))].join();
function weapon(x,f,img,wi,X,Y){if(f.x===undefined)return;const u=f.a+Math.PI/2;x.save();x.translate(X+f.x,Y+f.y);let H,w,oy=0,ox=0,flip=1;
 if(wi==='flask'){H=f.l*2.5;w=H*img.width/img.height;x.drawImage(img,Math.cos(f.a)*f.l*.62-w/2,Math.sin(f.a)*f.l*.62-H*.55,w,H);x.restore();return}
 x.rotate(u);const L=f.l+f.b;H=L*(wi==='sword'?1.12:1.04);w=H*img.width/img.height;
 if(wi==='sword'){const b=Math.max(f.b,f.l*.12);H=(f.l+b)*1.14;w=H*img.width/img.height*1.12;oy=b*1.05}
 else if(wi==='gun'){H=(f.l+Math.max(f.b,f.l*.2))*1.12;w=H*img.width/img.height;oy=H*.2;flip=Math.cos(f.a)>0?-1:1;ox=w*.12*flip}
 else if(wi==='bow'){oy=f.b*1.04;flip=f.s>0?-1:1;ox=(f.s>0?1:-1)*-w*.3}
 else oy=f.b*1.04;
 x.scale(flip,1);x.drawImage(img,-w/2+ox*flip,oy-H,w,H);x.restore()}
function helmet(x,f,img,row,X,Y){const h=f.h;if(!h)return;const c=img.width/5,w=h[2]*1.26,H=w*img.height/c;x.save();x.translate(X+h[0]+(row===2?h[2]*.08:0),Y+h[1]);x.rotate(Math.atan(h[3]||0)*.6);x.drawImage(img,row*c,0,c,img.height,-w/2,-H*img.brow[row]+h[2]*.03,w,H);x.restore()}
// The sheets are drawn k times larger than the numbers in their description; painting works in real pixels.
const big=new Map();const grow=m=>{const k=m.k||1;if(k===1)return m;let g=big.get(m);if(!g){const q=v=>v===undefined?v:v*k;g={...m,w:Math.round(m.w*k),h:Math.round(m.h*k),f:m.f.map(f=>({...f,x:q(f.x),y:q(f.y),l:q(f.l),b:q(f.b),g:f.g.map(p=>p.map(q)),h:f.h&&[q(f.h[0]),q(f.h[1]),q(f.h[2]),f.h[3]]}))};big.set(m,g)}return g};
// returns {canvas, meta, normals}
export async function dress(h,eq,cols=0){
 const n=bodyName(h,eq),q=tier(eq.weapon),ht=tier(eq.helm);
 const [body,key,sha,m0,nrm,wp,hm,hj]=await Promise.all([pic(`art/h/${n}.webp`),pic(`art/h/${n}_k.webp`),pic(`art/h/${n}_s.webp`),js(`art/h/${n}.json`),pic(`art/h/${n}_n.webp`),q>=0?pic(`art/w/${h.id}${q}.webp`):null,ht>=0?pic(`art/w/helm${ht}.webp`):null,js('art/w/helm.json')]);
 const m=grow(m0),z=m0.k||1,Q=cols||m.c,W=m.w*Q,H=m.h*m.r,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';if(hm)hm.brow=hj.brow[ht];
 const b=px(body,W,H,Q/m.c),k=px(key,W,H,Q/m.c).data,sh=px(sha,W,H,Q/m.c,true).data,d=b.data,g=new ImageData(W,H),e=g.data,gl=lut(eq.gloves?RAMP[tier(eq.gloves)]:RAMP.cloth),bo=lut(eq.boots?RAMP[tier(eq.boots)]:RAMP.cloth),hb=lut(hexRamp(h.col));
 for(let i=0;i<k.length;i+=4){const id=k[i];if(id<40||id>200&&id<224)continue;const p=id<120?gl:id<200?bo:hb,v=p[sh[i]];d[i]=v[0];d[i+1]=v[1];d[i+2]=v[2];if(id<120){e[i]=v[0];e[i+1]=v[1];e[i+2]=v[2];e[i+3]=d[i+3]}}
 if(hm)m.f.forEach((f,i)=>{if(!f.h||i%m.c>=Q)return;const X=i%m.c*m.w,Y=(i/m.c|0)*m.h,[hx,hy,hw,sl]=f.h,R=hw*.95;
  // hair above the brow and the headband with its loose ends go under the helmet
  for(let y=0;y<Math.min(m.h,hy+hw);y++)for(let a=Math.max(0,hx-hw*1.5|0);a<Math.min(m.w,hx+hw*1.5);a++){const j=((Y+y)*W+X+a)*4;if(!d[j+3])continue;let kill=k[j]>200;
   if(!kill&&y<hy+(a-hx)*(sl||0)*.6-2&&Math.abs(a-hx)<R&&!f.g.some(p=>Math.hypot(p[0]-a,p[1]-y)<30*z))kill=true;if(kill){if(y>hy-4*z&&Math.abs(a-hx)<hw*.4&&i<18){d[j]=60;d[j+1]=38;d[j+2]=28}else d[j+3]=0}}
  // clear crumbs of hair and ribbon that are no longer joined to the hero
  const y1=Math.min(m.h,hy+hw|0),lab=new Uint8Array(m.w*y1);for(let q=0;q<lab.length;q++){if(lab[q]||!d[((Y+(q/m.w|0))*W+X+q%m.w)*4+3])continue;const st=[q],all=[];lab[q]=1;let low=false;while(st.length){const c=st.pop();all.push(c);if(c>=lab.length-m.w)low=true;for(const n of [c-1,c+1,c-m.w,c+m.w])if(n>=0&&n<lab.length&&!lab[n]&&d[((Y+(n/m.w|0))*W+X+n%m.w)*4+3]){lab[n]=1;st.push(n)}}if(!low&&all.length<500*z*z)for(const c of all)d[((Y+(c/m.w|0))*W+X+c%m.w)*4+3]=0}});
 const bc=document.createElement('canvas');bc.width=W;bc.height=H;bc.getContext('2d').putImageData(b,0,0);const gc=document.createElement('canvas');gc.width=W;gc.height=H;gc.getContext('2d').putImageData(g,0,0);
 m.f.forEach((f,i)=>{if(i%m.c>=Q)return;const X=i%m.c*m.w,Y=(i/m.c|0)*m.h,row=i/m.c|0,back=h.wi!=='flask'&&f.v!==undefined&&f.v<.6;x.save();x.beginPath();x.rect(X,Y,m.w,m.h);x.clip();
  if(wp&&back)weapon(x,f,wp,h.wi,X,Y);x.drawImage(bc,X,Y,m.w,m.h,X,Y,m.w,m.h);if(hm)helmet(x,f,hm,row,X,Y);if(wp&&!back)weapon(x,f,wp,h.wi,X,Y);
  if(wp&&!back&&f.x!==undefined&&f.g.length){let t=f.g[0],l=1e9;for(const p of f.g){const e=Math.hypot(p[0]-f.x,p[1]-f.y);if(e<l){l=e;t=p}}const r=26*z;x.beginPath();x.rect(X+t[0]-r,Y+t[1]-r,r*2,r*2);x.clip();x.drawImage(gc,X,Y,m.w,m.h,X,Y,m.w,m.h)}
  x.restore()});
 // standing pose taken apart for the run: body on the left, weapon with the hand that holds it on the right
 let rig=null;if(!cols&&m.rig){rig=document.createElement('canvas');rig.width=m.w*3;rig.height=H;const y=rig.getContext('2d');y.imageSmoothingQuality='high';
  // the old painted weapon under the new one must not stay behind when the hand swings
  const bx=bc.getContext('2d',{willReadFrequently:true});for(let r=0;r<m.r;r++){const f=m.f[r*m.c];if(!wp||f.x===undefined)continue;const im=bx.getImageData(0,r*m.h,m.w,m.h),D=im.data,ca=Math.cos(f.a),sa=Math.sin(f.a),R=(h.wi==='sword'?17:12)*z,inS=(a,b)=>{const t=(a-f.x)*ca+(b-f.y)*sa;return Math.abs((b-f.y)*ca-(a-f.x)*sa)<R&&!f.g.some(p=>Math.hypot(p[0]-a,p[1]-b)<19*z)&&t>8*z};
   for(let b=0;b<m.h;b++)for(let a=0;a<m.w;a++){if(!D[(b*m.w+a)*4+3])continue;let e=a,all=true;while(e<m.w&&D[(b*m.w+e)*4+3]){if(!inS(e,b))all=false;e++}for(let c=a;c<e;c++){const j=(b*m.w+c)*4;if(all||inS(c,b)&&(c-a<9*z||e-c<9*z)&&Math.max(D[j],D[j+1],D[j+2])<62)D[j+3]=0}a=e}bx.putImageData(im,0,r*m.h)}
  for(let r=0;r<m.r;r++){const f=m.f[r*m.c],Y=r*m.h,back=h.wi!=='flask'&&f.v!==undefined&&f.v<.6;y.save();y.beginPath();y.rect(0,Y,m.w,m.h);y.clip();y.drawImage(bc,0,Y,m.w,m.h,0,Y,m.w,m.h);if(hm)helmet(y,f,hm,r,0,Y);y.restore();if(!wp)continue;
  y.save();y.beginPath();y.rect(m.w,Y,m.w,m.h);y.clip();weapon(y,f,wp,h.wi,m.w,Y);if(!back&&f.x!==undefined&&f.g.length){let t=f.g[0],l=1e9;for(const p of f.g){const e=Math.hypot(p[0]-f.x,p[1]-f.y);if(e<l){l=e;t=p}}y.beginPath();y.rect(m.w+t[0]-26*z,Y+t[1]-26*z,52*z,52*z);y.clip();y.drawImage(gc,0,Y,m.w,m.h,m.w,Y,m.w,m.h)}y.restore()}
  // third column: one clean leg for the side view, standing on the sole line in the middle of the cell
  const L=m0.rig[2]&&m0.rig[2].leg;if(L){const G=(m0.h-m0.foot)*z,cx=m.w*2+m.w/2,Y=2*m.h,dx=cx-(m.w*2+L.x*z),e=L.s[L.s.length-1][0]-2,dy=G-e*z,hy=G-m0.idle*.98*.36*z,top=L.s[0][0]*z+dy,w=L.w*z*.94;
   const [a,b,sw,sh]=L.src.map(v=>v*z);y.drawImage(bc,a,Y+b,sw,sh,cx-w/2,Y+hy-6*z,w,top-hy+10*z);y.fillStyle='#17110f';y.fillRect(cx-w/2-1*z,Y+hy-6*z,2.2*z,top-hy+8*z);y.fillRect(cx+w/2-1.2*z,Y+hy-6*z,2.2*z,top-hy+8*z);
   y.save();y.beginPath();L.s.forEach(([v,l,r],i)=>y[i?'lineTo':'moveTo'](l*z+dx+m.w*2,Y+v*z+dy));for(const [v,l,r] of [...L.s].reverse())y.lineTo(r*z+dx+m.w*2,Y+(v+1)*z+dy);y.closePath();y.clip();y.drawImage(bc,m.w*2,Y,m.w,m.h,m.w*2+dx,Y+dy,m.w,m.h);y.restore()}}
 return{canvas:c,meta:m0,normals:nrm,rig,cell:[m.w,m.h]}}

// Five standing views of a dressed hero, for the bag, the shops and the hero select screen.
const five=new Map();export function stand(h,eq){const k=lookKey(h,eq);let v=five.get(k);if(v)five.delete(k);else v=dress(h,eq,1);five.set(k,v);if(five.size>20)five.delete(five.keys().next().value);return v}
