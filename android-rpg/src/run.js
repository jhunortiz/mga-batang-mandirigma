// Moves a drawn hero with joint paths taken from the Blender figure (tools/blender/yohann.py -> motion.json).
// Row of motion: body lift, head lean, then left and right leg [knee x, knee y, foot x, foot y], then left and right hand [x, y]. Unit = body height.
import M from './motion.json';
const V=12,mix=(a,b,k)=>a+(b-a)*k;
const at=(row,t)=>{const F=M.run[row],n=F.length,x=((t%1)+1)%1*n,i=Math.floor(x),k=x-i,A=F[i%n],B=F[(i+1)%n];return A.map((v,j)=>mix(v,B[j],k))};
// the affine map that carries bone a-b onto a1-b1; the drawing may shorten along the bone but keeps its width
function bone(ax,ay,bx,by,cx,cy,dx,dy,lo,hi,anchorB){const ux=bx-ax,uy=by-ay,l=Math.hypot(ux,uy)||1,vx=dx-cx,vy=dy-cy,m=Math.hypot(vx,vy)||1,s=Math.min(hi,Math.max(lo,m/l)),ex=ux/l,ey=uy/l,fx=vx/m,fy=vy/m;
 // p -> e/n components in the rest pose -> f/m components in the new one
 const a=s*fx*ex+fy*ey,b=s*fx*ey-fy*ex,c=s*fy*ex-fx*ey,d=s*fy*ey+fx*ex,ox=anchorB?bx:ax,oy=anchorB?by:ay,qx=anchorB?dx:cx,qy=anchorB?dy:cy;return[a,c,0,b,d,0,qx-a*ox-b*oy,qy-c*ox-d*oy,1]}
// u: uniforms of the card, m: sheet description, row: drawn side, t: phase 0..1, k: 0 standing .. 1 running
export function runPose(u,m,row,t,k){const g=m.rig[row],S=m.idle*.98,P=at(row,t),f=m.f[row*m.c],G=m.h-m.foot,side=row===2;
 let L=g.a[0],R=g.a[1];if(row>2){L=g.a[0];R=g.a[1]}else if(!side){L=g.a[1];R=g.a[0]}else{const n=g.a[0][1]>=g.a[1][1]?g.a[0]:g.a[1];L=R=n}
 const cx=(g.a[0][0]+g.a[1][0])/2,hy=G-S*.36,lift=-P[0]*S*k;u.rc.value.set(g.hem,side?-Math.max(1,cx):g.cut[0],side?g.leg?1:0:g.cut[1],G);
 [L,R].forEach((a,i)=>{const o=2+i*4,up=row===0?.42:row===1?.7:.85,one=side&&g.leg,X=one?m.w/2:0;if(one)a=[X,a[1],a[2]];const hx=one?X:cx+(a[0]-cx)*.35,kx=mix(hx,a[0],.52),ky=mix(hy,a[1],.52);
  const K1=[mix(one?cx:kx,cx+P[o]*S,k),ky-P[o+1]*S*k*up],A1=[mix(one?cx:a[0],cx+P[o+2]*S,k),a[1]-P[o+3]*S*k*up];
  u.rT.value[i].fromArray(bone(hx,hy,kx,ky,one?cx:hx,hy+lift,K1[0],K1[1],.55,1.25));u.rS.value[i].fromArray(bone(kx,ky,a[0],a[1],K1[0],K1[1],A1[0],A1[1],.72,1.12,true));
  u.rK.value[i].set(kx,ky,a[0],a[1]);u.rA.value[i].set(a[0],a[2]+(side&&g.n>1?2:8),i===1&&row<3||i===0&&row>2?-1:1,side&&i===0?.62:1)});
 // body: lifts and leans around the hips
 const an=Math.atan2(P[1]*S*.9*k,S*.3),c=Math.cos(an),s=Math.sin(an);u.rB.value.set(c,s,cx-c*cx+s*hy,hy-s*cx-c*hy+lift);
 // hands swing, the weapon goes with the right one
 let r=null,l=null;for(const q of f.g)if(f.x!==undefined&&(!r||Math.hypot(q[0]-f.x,q[1]-f.y)<Math.hypot(r[0]-f.x,r[1]-f.y)))r=q;l=f.g.find(q=>q!==r)||null;
 const cl=v=>18*Math.tanh(v/24);for(const [i,q] of [[0,l],[1,r]])q?u.rH.value[i].set(q[0],q[1],cl(P[10+i*2]*S*.62)*k,cl(-P[11+i*2]*S*.62)*k):u.rH.value[i].set(-999,-999,0,0);
 u.rW.value=f.v!==undefined&&f.v<.6?-1:1}
// Swing: each painted pose stands for one moment of the Blender swing; between those moments the drawing leans by the difference,
// so the pictures flow into each other. q = 0..1. Sets the lean and returns the picture to show.
const KEY={0:0,3:.24,4:.46},sw=(row,q)=>{const F=M.atk[row],x=Math.max(0,Math.min(.9999,q))*(F.length-1),i=Math.floor(x),k=x-i;return F[i].map((v,j)=>mix(v,F[i+1][j],k))};
export function swing(u,m,row,q){const f=q<.1||q>.82?0:q<.335?3:4,a=sw(row,q),b=sw(row,KEY[f]);lean(u,m,a.map((v,j)=>v-b[j]));return f}
export function lean(u,m,d){if(!u.av)return;const S=m.idle*.98;u.av.value.set(...d.map(v=>v*S));u.gs.value.set(m.h-m.foot,S)}
