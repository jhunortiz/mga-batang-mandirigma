// makes a finished helmet lighter: fewer faces and only the points they use.  node tools/m3d/slim.mjs <faces> helm0 helm1 ...   (then run lod.mjs)
import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';
const [F,...L]=process.argv.slice(2);await S.ready;
for(const n of L){const f='www/art/b/'+n+'.m3',b=fs.readFileSync(f),k=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+k).toString()),B=b.subarray(4+k),N=h.n,P=new Float32Array(N*3),A=new Float32Array(N*5);
 for(let i=0;i<N;i++){for(let j=0;j<3;j++){P[i*3+j]=B.readInt16LE(i*8+j*2)/32767;A[i*5+2+j]=B.readInt8(N*8+i*4+j)/127}for(let j=0;j<2;j++)A[i*5+j]=B.readUInt16LE(N*12+i*4+j*2)/65535}
 const T=new Uint32Array(h.t*3);for(let i=0;i<T.length;i++)T[i]=B.readUInt16LE(N*24+i*2);const a=S.simplifyWithAttributes(T,P,3,A,5,[1.2,1.2,.12,.12,.12],null,F*3,.05)[0];
 const m=new Map(),I=new Uint16Array(a.length);a.forEach((v,i)=>{if(!m.has(v))m.set(v,m.size);I[i]=m.get(v)});const V=[...m.keys()],pick=(o,s)=>Buffer.concat(V.map(v=>B.subarray(o+v*s,o+v*s+s)));
 const H={n:V.length,t:a.length/3,s:1,box:h.box};let j=JSON.stringify(H);while(j.length%4)j+=' ';const o=Buffer.alloc(4);o.writeUInt32LE(j.length);
 fs.writeFileSync(f,Buffer.concat([o,Buffer.from(j),pick(0,8),pick(N*8,4),pick(N*12,4),pick(N*16,4),pick(N*20,4),Buffer.from(I.buffer)]));console.log(n,h.t,'->',H.t,'faces',N,'->',H.n,'points')}
