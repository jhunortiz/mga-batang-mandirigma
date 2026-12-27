// The eight children on the cliff, seen from behind, for the moving title picture. Bundled by title.sh and run in a browser;
// draw(f) paints one frame of the loop: 0 the colours on black, 1 the outline as grey.
import * as T from 'three';
import {Body,look,proud} from '../../src/body.js';
import {HEROES} from '../../src/data.js';
import {B0} from '../../src/world.js';
import {AIM} from '../../src/parade.js';
const LOOP=6,FPS=24,W=640,H=480,UX=B0.z,UZ=B0.w,RX=B0.x,RZ=B0.y,AWAY=Math.atan2(UX,UZ);
// x of the feet, y of the feet above the lower edge, height, turn, armor, weapon
const AT={yohann:[262,72,300,-.28,2,3],sophia:[140,80,262,-.5,2,3],rayleigh:[388,76,268,.12,2,3],amirah:[486,96,236,.3,2,3],zaina:[74,128,224,-.6,2,3],angelica:[200,136,226,-.2,2,3],henzo:[328,138,232,.05,2,3],chloe:[430,134,222,.25,2,3]};
const cv=document.createElement('canvas');document.body.append(cv);const ren=new T.WebGLRenderer({canvas:cv,alpha:false,preserveDrawingBuffer:true});ren.outputColorSpace=T.LinearSRGBColorSpace;ren.setPixelRatio(2);ren.setSize(W,H);
const sc=new T.Scene(),cam=new T.OrthographicCamera(0,W,H,0,1,9000);cam.position.set(-UX*4000,0,-UZ*4000);cam.lookAt(0,0,0);cam.position.y=0;
const rt=new T.WebGLRenderTarget(W*2,H*2,{samples:4}),out=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{a:{value:rt.texture},m:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D a;uniform float m;void main(){vec4 c=texture2D(a,v);gl_FragColor=m>.5?vec4(vec3(c.a),1.):vec4(c.rgb,1.);}',depthTest:false}));out.frustumCulled=false;const os=new T.Scene();os.add(out);
const HAIR={value:0},X=new T.Vector3(1,0,0),Q=new T.Quaternion(),bend=(P,j,a,ax=X)=>P[j].multiply(Q.setFromAxisAngle(ax,a)),Y=new T.Vector3(0,1,0);
const kids=[];window.ready=Promise.all(HEROES.map(async(h,i)=>{const a=AT[h.id],eq={armor:{q:a[4]},weapon:{q:a[5]},gloves:{q:a[4]},boots:{q:a[4]}},b=new Body(sc,1);b.u.uMist={value:0};b.u.uV={value:B0};b.mat.uniforms.tw={value:0};
 b.mat.vertexShader='uniform float tw;'+b.mat.vertexShader.replace('vP=p;vec4 w=','if(vH>.4){float k=smoothstep(.02,.14,length(p-hc.xyz)-.02)*(.35+.65*smoothstep(.0,-.08,p.z-hc.z));p.x+=k*.016*(sin(tw+p.y*18.)+.6*sin(tw*2.+p.y*31.+1.));p.y+=k*.005*sin(tw*2.+p.x*20.);}vP=p;vec4 w=');
 await b.wear(look(h,eq));b.sh.visible=false;b.aim=AIM[h.wi]||null;b.ak=1;b.play('rest');const o={h,b,a,i};
 if(h.id==='yohann')b.job={L:[.24,1.0,.12],R:null};b.twist=P=>{proud(P,1);const s=Math.sin(o.t);bend(P,1,.03+.012*s);bend(P,3,-.2-.05*Math.sin(o.t+i));bend(P,3,(-.12-a[3])*.55+.1*Math.sin(o.t+i*1.3),Y)};kids.push(o)}));
window.draw=(f)=>{const p=f/(LOOP*FPS)*2*Math.PI;for(const o of kids){const [x,y,k,turn]=o.a,b=o.b;o.t=p*(1+(o.i%2))+o.i*.9;b.mat.uniforms.tw.value=p*3+o.i;const L=b.len();b.ct=((f/(LOOP*FPS))*Math.max(1,Math.round(LOOP/L))+o.i*.21)%1*L;for(let q=0;q<(f===0||!o.go?40:1);q++)b.tick(q?0:1e-9);if(b.job&&f===0)for(let q=0;q<40;q++){b.tick(.05);b.ct-=.05}o.go=1;
  b.G.position.set(RX*x,y-k*Math.max(0,(b.foot||.07)-.06),RZ*x).add(new T.Vector3(UX,0,UZ).multiplyScalar(y>110?300:-300-(o.h.id==='yohann'?200:0)));b.G.scale.setScalar(k);b.G.rotation.set(0,AWAY+turn,0);
  const u=b.u,fl=1+.12*Math.sin(p*9)+.08*Math.sin(p*14+1),near=Math.max(0,1-Math.abs(x-190)/420);u.am.value.set(.42,.40,.56);u.lt.value.set(1.15*fl*near+.25,.72*fl*near+.16,.4*fl*near+.16);u.ld.value.set(x<190?.5:-.6,.55,.55);u.rim.value.set(.62,.12,.13)}
 ren.setClearColor(0,0);ren.setRenderTarget(rt);ren.render(sc,cam);ren.setRenderTarget(null)};
window.shot=m=>{out.material.uniforms.m.value=m;ren.render(os,cam);return cv.toDataURL('image/jpeg',.95)};
// where the torch hand is
window.hand=()=>{const o=kids.find(o=>o.h.id==='yohann'),m=o.b.arm&&o.b.arm[4];return m?[m.t.x,m.t.y,m.t.z]:null};
