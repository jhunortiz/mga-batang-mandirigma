// The picture is drawn at a modest size, then enlarged and sharpened for the screen (the idea of AMD's FidelityFX CAS),
// bright things glow, and the colours get the depth of a graded film. All in small, cheap passes a phone can do.
import * as T from 'three';
import {waves} from './vfx.js';
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',P='precision highp float;varying vec2 u;uniform sampler2D a,b;uniform vec2 px;';
const mk=(f,add)=>new T.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},px:{value:new T.Vector2()},hurt:{value:0},wv:{value:[0,1,2].map(()=>new T.Vector4())},wn:{value:0},ar:{value:1},cr:{value:0},sh:{value:.1}},vertexShader:V,fragmentShader:P+f,depthTest:false,depthWrite:false,blending:add?T.AdditiveBlending:T.NoBlending});
// how many times the edges are smoothed (High only)
export const SMOOTH={n:0};
// The people and monsters are drawn a second time, straight onto the screen and as fine as it can show, on top of the enlarged picture.
// They leave a hole in the alpha of the small picture where they stand: whatever covers them (trees, fire, mist) closes it again,
// so the fine drawing appears only where they are really seen. The ground, which costs most, stays small.
export const HI={uHi:{value:new T.Vector3()},hS:{value:null},hB:{value:null},hH:{value:0},uHs:{value:new T.Vector2()}},FINE={on:true,curve:1};
export const hole=(scene,m)=>{if(!scene.userData.fine)return;m.layers.enable(2);const t=m.material;t.blending=T.CustomBlending;t.blendSrc=T.SrcAlphaFactor;t.blendDst=T.OneMinusSrcAlphaFactor;t.blendSrcAlpha=T.ZeroFactor;t.blendDstAlpha=T.OneMinusSrcAlphaFactor};
// a body that is not drawn a second time leaves no hole
export const cut=(m,on)=>{m.material.blendDstAlpha=on?T.OneMinusSrcAlphaFactor:T.OneFactor;on?m.layers.enable(2):m.layers.disable(2)};
const GRADE=`vec3 grade(vec3 c,vec3 g,vec2 u,float hurt){c=1.-(1.-c)*(1.-min(g*.4,.8));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c+=(vec3(.012,.0,-.016)*l+vec3(-.010,.0,.014)*(1.-l));c=mix(c,c*c*(3.-2.*c),.14);
 vec2 q=(u-.5)*vec2(1.,.92);float v=dot(q,q);c*=1.-smoothstep(.12,.62,v)*.55;return mix(c,vec3(.45,.0,.0),smoothstep(.1,.5,v)*hurt);}`;
export const FINISH=`uniform vec3 uHi;uniform sampler2D hS,hB;uniform float hH;uniform vec2 uHs;${GRADE}
 void finish(){if(uHi.x<.5)return;vec2 u=gl_FragCoord.xy*uHi.yz;/* the hole is read a little wider than it is, so that the edge is the fine edge of the body and not the coarse one of the hole */vec4 q=vec4(uHs,-uHs)*.8;float m=1.-min(texture2D(hS,u).a,min(min(texture2D(hS,u+q.xy).a,texture2D(hS,u+q.zw).a),min(texture2D(hS,u+q.xw).a,texture2D(hS,u+q.zy).a)));m=smoothstep(.12,.62,m);if(m<.02)discard;gl_FragColor=vec4(grade(gl_FragColor.rgb,texture2D(hB,u).rgb,u,hH),m*gl_FragColor.a);}`;
const tap='vec3 d4(sampler2D t,vec2 o){return(texture2D(t,u+px*vec2(-o.x,-o.y)).rgb+texture2D(t,u+px*vec2(o.x,-o.y)).rgb+texture2D(t,u+px*vec2(-o.x,o.y)).rgb+texture2D(t,u+px*vec2(o.x,o.y)).rgb)*.25;}';
const pick=mk(tap+'void main(){vec3 c=d4(a,vec2(1.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.7,1.05,l),1.);}'),down=mk(tap+'void main(){gl_FragColor=vec4(d4(a,vec2(1.))*.5+texture2D(a,u).rgb*.5,1.);}'),
 up=mk(tap+'void main(){gl_FragColor=vec4(d4(a,vec2(1.))*.8,1.);}',true),
 end=mk(`uniform float hurt,sh,cr,wn,ar;uniform vec4 wv[3];vec2 u1;${GRADE}
// a strong blast pushes the picture outward for a moment, like hot air
 vec2 bent(){vec2 o=u;if(wn>.5)for(int i=0;i<3;i++){vec4 w=wv[i];if(w.w>0.){vec2 d=(u-w.xy)*vec2(ar,1.);float l=length(d)+1e-4,e=(l-w.z)/(.035+w.z*.32);o-=d/l*vec2(1./ar,1.)*exp(-e*e)*w.w;}}return o;}

// enlarges with a Catmull-Rom curve (five reads), so that lines stay thin instead of turning into soft squares
 vec3 fine(){vec2 z=1./px,p=u1*z,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,m=(c+w2/w)*px,l=(c-1.)*px,h=(c+2.)*px;
 vec4 r=vec4(texture2D(a,vec2(m.x,l.y)).rgb,1.)*w.x*w0.y+vec4(texture2D(a,vec2(l.x,m.y)).rgb,1.)*w0.x*w.y+vec4(texture2D(a,m).rgb,1.)*w.x*w.y+vec4(texture2D(a,vec2(h.x,m.y)).rgb,1.)*w3.x*w.y+vec4(texture2D(a,vec2(m.x,h.y)).rgb,1.)*w.x*w3.y;return r.rgb/r.a;}
 float lu(vec3 c){return dot(c,vec3(.35,.55,.1));}
 void main(){u1=bent();vec4 O=texture2D(a,u1),N=texture2D(a,u1+vec2(0.,px.y)),S=texture2D(a,u1-vec2(0.,px.y)),E=texture2D(a,u1+vec2(px.x,0.)),W=texture2D(a,u1-vec2(px.x,0.));vec3 o=O.rgb,n=N.rgb,s=S.rgb,e=E.rgb,w=W.rgb,c;
 // where a body will be drawn again in full sharpness, its coarse drawing makes room for the ground beside it
 vec4 A=vec4(N.a,S.a,E.a,W.a);if(min(O.a,min(min(A.x,A.y),min(A.z,A.w)))<.6){vec4 k=smoothstep(.55,.95,A);float m=smoothstep(.55,.95,O.a)*2.;c=(o*(m+.002)+n*k.x+s*k.y+e*k.z+w*k.w)/(m+.002+k.x+k.y+k.z+k.w);gl_FragColor=vec4(grade(c,texture2D(b,u).rgb,u,hurt),1.);return;}
 c=cr>.5?fine():o;
 // along an edge the picture is averaged, which takes the steps out of slanted lines
 vec2 G=vec2(lu(e)-lu(w),lu(n)-lu(s));float gl=length(G);if(gl>.05){vec2 d=vec2(-G.y,G.x)/gl*px;c=mix(c,(texture2D(a,u1+d*.9).rgb+texture2D(a,u1-d*.9).rgb+o)*.3333,smoothstep(.05,.22,gl)*.85);}
 vec3 lo=min(min(n,s),min(e,w)),hi=max(max(n,s),max(e,w));lo=min(lo,o);hi=max(hi,o);c=clamp(c,lo,hi);vec3 k=sqrt(clamp(min(lo,1.-hi)/max(hi,.001),0.,1.))*-sh;c=clamp((c+(n+s+e+w)*k)/(1.+4.*k),0.,1.);
 gl_FragColor=vec4(grade(c,texture2D(b,u).rgb,u,hurt),1.);}`);
const VV=new T.Vector3(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2),end),sc=new T.Scene();q.frustumCulled=false;sc.add(q);
let rt=null,m=[];const O={depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
export function sizePost(w,h){drop();rt=new T.WebGLRenderTarget(w,h,{...O,depthBuffer:true,samples:SMOOTH.n});for(let i=0;i<4;i++){w=Math.max(2,w>>(i?1:2));h=Math.max(2,h>>(i?1:2));m.push(new T.WebGLRenderTarget(w,h,O))}}
export function drop(){if(rt)rt.dispose();for(const r of m)r.dispose();rt=null;m=[]}
const go=(ren,mat,src,dst,b)=>{mat.uniforms.a.value=src.texture;mat.uniforms.b.value=b?b.texture:null;mat.uniforms.px.value.set(1/src.width,1/src.height);q.material=mat;ren.setRenderTarget(dst);ren.render(sc,cam)};
export function render(ren,scene,c,hurt=0){if(!rt){ren.render(scene,c);return}
 ren.setRenderTarget(rt);ren.render(scene,c);const ac=ren.autoClear;go(ren,pick,rt,m[0]);for(let i=1;i<4;i++)go(ren,down,m[i-1],m[i]);ren.autoClear=false;for(let i=3;i;i--)go(ren,up,m[i],m[i-1]);ren.autoClear=ac;end.uniforms.hurt.value=hurt;{const E=end.uniforms;E.ar.value=c.aspect||1;E.wn.value=waves.length;for(let i=0;i<3;i++){const w=waves[i],q=E.wv.value[i];if(!w){q.w=0;continue}VV.set(w.x,w.y,w.z).project(c);q.set(VV.x*.5+.5,VV.y*.5+.5,.03+.3*w.s*(1-(1-w.k)**2),.016*w.s*(1-w.k)*Math.min(1,w.k*12))}}end.uniforms.cr.value=FINE.curve&&ren.domElement.width>rt.width*1.08?1:0;end.uniforms.sh.value=.07+.09*Math.min(1,Math.max(0,ren.domElement.width/rt.width-1)/.6);go(ren,end,rt,null,m[0]);if(!FINE.on)return;
 const el=ren.domElement,o=c.layers.mask,k=scene.matrixWorldAutoUpdate;HI.uHi.value.set(1,1/el.width,1/el.height);HI.hS.value=rt.texture;HI.uHs.value.set(1/rt.width,1/rt.height);HI.hB.value=m[0].texture;HI.hH.value=hurt;ren.autoClear=false;c.layers.set(2);scene.matrixWorldAutoUpdate=false;
 ren.clearDepth();ren.render(scene,c);c.layers.mask=o;scene.matrixWorldAutoUpdate=k;ren.autoClear=ac;HI.uHi.value.x=0;HI.hS.value=HI.hB.value=null}
