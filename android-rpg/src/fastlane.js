// The fast lane: where everybody and every monster is, in a few bytes, over a second data channel that never waits for a lost
// packet. The next packet comes 60 milliseconds later and makes the lost one useless. Everything that must arrive (blows,
// deaths, missions) still goes over the first, safe channel. Without a second channel the same news goes there too.
const S=100,b8=v=>Math.max(0,Math.min(255,Math.round(v)))|0,i8=v=>Math.max(-127,Math.min(127,Math.round(v*100)))|0,i16=v=>Math.max(-32767,Math.min(32767,Math.round(v*S)))|0;
const newer=(a,b)=>b===undefined||((a-b)&65535)<32768&&a!==b;
export function lane(con,got){const pc=con&&con.peerConnection,o={ch:null,n:0,seen:{},ready:()=>o.ch&&o.ch.readyState==='open'&&o.ch.bufferedAmount<9000,send(b){try{o.ch.send(b);return 1}catch(e){return 0}},close(){try{o.ch&&o.ch.close()}catch(e){}o.ch=null}};
 try{o.ch=pc.createDataChannel('fast',{negotiated:true,id:77,ordered:false,maxRetransmits:0});o.ch.binaryType='arraybuffer';o.ch.onmessage=e=>{if(!(e.data instanceof ArrayBuffer)||e.data.byteLength<3||e.data.byteLength>6000)return;const v=new DataView(e.data),t=v.getUint8(0),n=v.getUint16(1),k=t===1?'f'+v.getUint8(3):t;if(!newer(n,o.seen[k]))return;o.seen[k]=n;try{read(v,t,got)}catch(x){}}}catch(e){}
 return o}
const hero=(v,o,m)=>{v.setInt16(o,i16(m[0]));v.setInt16(o+2,i16(m[1]));v.setInt8(o+4,i8(m[2]));v.setInt8(o+5,i8(m[3]));v.setUint8(o+6,(m[4]?1:0)|(m[6]?2:0)|(m[7]?4:0)|(m[9]?8:0));v.setUint8(o+7,b8(m[5]*255));v.setUint8(o+8,b8(m[8]*255))},
 unhero=(v,o)=>{const f=v.getUint8(o+6);return[v.getInt16(o)/S,v.getInt16(o+2)/S,v.getInt8(o+4)/100,v.getInt8(o+5)/100,f&1,v.getUint8(o+7)/255,f&2?1:0,f&4?1:0,v.getUint8(o+8)/255,f&8?1:0]};
// my hero, from a guest to the host
export function sendMe(l,m){const v=new DataView(new ArrayBuffer(12));v.setUint8(0,3);v.setUint16(1,l.n=l.n+1&65535);hero(v,3,m);return l.send(v.buffer)}
// all heroes, from the host
export function sendAll(l,ps){const v=new DataView(new ArrayBuffer(3+ps.length*10));v.setUint8(0,2);v.setUint16(1,l.n=l.n+1&65535);ps.forEach((q,i)=>{v.setUint8(3+i*10,q[0]);hero(v,4+i*10,q[1])});return l.send(v.buffer)}
// monsters: [id,x,z,state,fx,fz,hp,flags,move,wind,hit,time]; at most fifty in one packet
const Z=19;export function sendFoes(l,F){for(let j=0,part=0;j<F.length;j+=50,part++){const P=F.slice(j,j+50),v=new DataView(new ArrayBuffer(4+P.length*Z));v.setUint8(0,1);v.setUint16(1,l.n=l.n+1&65535);v.setUint8(3,part);P.forEach((s,i)=>{const o=4+i*Z;v.setUint16(o,s[0]&65535);v.setInt16(o+2,i16(s[1]));v.setInt16(o+4,i16(s[2]));v.setUint8(o+6,s[3]<0?0:s[3]);v.setInt8(o+7,i8(s[4]));v.setInt8(o+8,i8(s[5]));v.setFloat32(o+9,s[6]);v.setUint8(o+13,s[7]);v.setUint8(o+14,s[8]);v.setUint8(o+15,b8(s[9]*50));v.setUint8(o+16,b8(s[10]*50));v.setUint16(o+17,Math.min(65535,Math.round(s[11]*100)))});l.send(v.buffer)}}
function read(v,t,got){if(t===3){if(v.byteLength===12)got('s',unhero(v,3))}else if(t===2){const L=[];for(let o=3;o+10<=v.byteLength;o+=10)L.push([v.getUint8(o),unhero(v,o+1)]);got('p',L)}
 else if(t===1){const L=[];for(let o=4;o+Z<=v.byteLength;o+=Z)L.push([v.getUint16(o),v.getInt16(o+2)/S,v.getInt16(o+4)/S,v.getUint8(o+6),v.getInt8(o+7)/100,v.getInt8(o+8)/100,v.getFloat32(o+9),v.getUint8(o+13),v.getUint8(o+14),v.getUint8(o+15)/50,v.getUint8(o+16)/50,v.getUint16(o+17)/100]);got('f',L)}}
