// The picture is drawn at a modest size, then enlarged and sharpened for the screen (the idea of AMD's FidelityFX CAS),
// bright things glow, and the colours get the depth of a graded film. All in small, cheap passes a phone can do.
import * as T from 'three';
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',P='precision highp float;varying vec2 u;uniform sampler2D a,b;uniform vec2 px;';
const mk=(f,add)=>new T.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},px:{value:new T.Vector2()},hurt:{value:0},sh:{value:.1}},vertexShader:V,fragmentShader:P+f,depthTest:false,depthWrite:false,blending:add?T.AdditiveBlending:T.NoBlending});
const tap='vec3 d4(sampler2D t,vec2 o){return(texture2D(t,u+px*vec2(-o.x,-o.y)).rgb+texture2D(t,u+px*vec2(o.x,-o.y)).rgb+texture2D(t,u+px*vec2(-o.x,o.y)).rgb+texture2D(t,u+px*vec2(o.x,o.y)).rgb)*.25;}';
const pick=mk(tap+'void main(){vec3 c=d4(a,vec2(1.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.7,1.05,l),1.);}'),down=mk(tap+'void main(){gl_FragColor=vec4(d4(a,vec2(1.))*.5+texture2D(a,u).rgb*.5,1.);}'),
 up=mk(tap+'void main(){gl_FragColor=vec4(d4(a,vec2(1.))*.8,1.);}',true),
 end=mk(`uniform float hurt,sh;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}void main(){vec3 c=texture2D(a,u).rgb,n=texture2D(a,u+vec2(0.,px.y)).rgb,s=texture2D(a,u-vec2(0.,px.y)).rgb,e=texture2D(a,u+vec2(px.x,0.)).rgb,w=texture2D(a,u-vec2(px.x,0.)).rgb;
 vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));vec3 k=sqrt(clamp(min(lo,1.-hi)/max(hi,.001),0.,1.))*-sh;c=clamp((c+(n+s+e+w)*k)/(1.+4.*k),0.,1.);
 vec3 g=texture2D(b,u).rgb;c=1.-(1.-c)*(1.-min(g*.4,.8));
 float l=L(c);c=mix(vec3(l),c,1.1);c+=(vec3(.012,.0,-.016)*l+vec3(-.010,.0,.014)*(1.-l));c=mix(c,c*c*(3.-2.*c),.14);
 vec2 q=(u-.5)*vec2(1.,.92);float v=dot(q,q);c*=1.-smoothstep(.12,.62,v)*.55;c=mix(c,vec3(.45,.0,.0),smoothstep(.1,.5,v)*hurt);gl_FragColor=vec4(c,1.);}`);
const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2),end),sc=new T.Scene();q.frustumCulled=false;sc.add(q);
let rt=null,m=[];const O={depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
export function sizePost(w,h){drop();rt=new T.WebGLRenderTarget(w,h,{...O,depthBuffer:true});for(let i=0;i<4;i++){w=Math.max(2,w>>(i?1:2));h=Math.max(2,h>>(i?1:2));m.push(new T.WebGLRenderTarget(w,h,O))}}
export function drop(){if(rt)rt.dispose();for(const r of m)r.dispose();rt=null;m=[]}
const go=(ren,mat,src,dst,b)=>{mat.uniforms.a.value=src.texture;mat.uniforms.b.value=b?b.texture:null;mat.uniforms.px.value.set(1/src.width,1/src.height);q.material=mat;ren.setRenderTarget(dst);ren.render(sc,cam)};
export function render(ren,scene,c,hurt=0){if(!rt){ren.render(scene,c);return}
 ren.setRenderTarget(rt);ren.render(scene,c);const ac=ren.autoClear;go(ren,pick,rt,m[0]);for(let i=1;i<4;i++)go(ren,down,m[i-1],m[i]);ren.autoClear=false;for(let i=3;i;i--)go(ren,up,m[i],m[i-1]);ren.autoClear=ac;end.uniforms.hurt.value=hurt;end.uniforms.sh.value=.07+.09*Math.min(1,Math.max(0,ren.domElement.width/rt.width-1)/.6);go(ren,end,rt,null,m[0])}
