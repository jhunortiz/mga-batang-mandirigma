// adds two lighter versions of the surface to every .m3 (the same points, fewer faces): l1 for crowds, l2 for shadows
// node tools/m3d/lod.mjs [folder] ; files that already have them are left alone
import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';
const D=process.argv[2]||'www/art/b/';await S.ready;
for(const f of fs.readdirSync(D)){if(!f.endsWith('.m3'))continue;const b=fs.readFileSync(D+f),k=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+k).toString());if(h.l1!==undefined)continue;
 const N=h.n,B=b.subarray(4+k),P=new Float32Array(N*3);for(let i=0;i<N;i++)for(let j=0;j<3;j++)P[i*3+j]=B.readInt16LE(i*8+j*2)/32767;
 const at=N*24,T=new Uint32Array(h.t*3);for(let i=0;i<T.length;i++)T[i]=B.readUInt16LE(at+i*2);
 const uv=new Float32Array(N*2);for(let i=0;i<N*2;i++)uv[i]=B.readUInt16LE(N*12+i*2)/65535;
 const G1=(h.t*(f.startsWith('m_')?.33:.45)|0)*3,G2=Math.min(h.t,800)*3;let a=h.t<=900?T:S.simplifyWithAttributes(T,P,3,uv,2,[.25,.25],null,G1,.04)[0];if(a.length>G1*1.15)a=S.simplifyWithAttributes(T,P,3,uv,2,[.25,.25],null,G1,.06,['Prune','Permissive'])[0];
 let c=S.simplify(T,P,3,G2,.12)[0];if(c.length>a.length)c=a;
 h.l1=a.length;h.l2=c.length;let H=JSON.stringify(h);while(H.length%4)H+=' ';const o=Buffer.alloc(4);o.writeUInt32LE(H.length);
 fs.writeFileSync(D+f,Buffer.concat([o,Buffer.from(H),B.subarray(0,at+h.t*6),Buffer.from(new Uint16Array(a).buffer),Buffer.from(new Uint16Array(c).buffer)]));console.log(f,h.t,a.length/3,c.length/3)}
