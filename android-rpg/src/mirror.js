// Wet ground. Everything that stands on the land is drawn once more, small and upside down, into a picture; the ground shader in world.js
// shows that picture where water lies. Like the lens and the "virtual lens equally far below" in petergpt/cpp-3d-styles no. 503 (MIT).
import * as T from 'three';
import {U,MIR} from './world.js';
//          village forest grave crypt temple swamp ember rice shore grove barrio plains mound
const WET=[0,0,.85,.6,.65,.7,0,.45,.7,0,.75,0,0],MIST=[.25,.6,.7,.55,.35,.9,.12,.5,.75,.7,.7,.25,.65];
const cam=new T.PerspectiveCamera(),flip=new T.Matrix4().makeScale(1,-1,1),was=new T.Color(),sky=new T.Color();cam.matrixAutoUpdate=cam.matrixWorldAutoUpdate=false;cam.layers.set(1);
let rt=null,odd=0;
export function wet(region,rain,dt){const k=Math.min(1,dt*1.2),r=Math.max(0,region),w=U.uWet.value;w.x+=((WET[r]||0)-w.x)*k;w.y=rain;U.uMist.value+=((MIST[r]||0)-U.uMist.value)*k}
// at Medium the picture is made anew only every second time; the ground remembers from where it was taken (uMV)
export function mirror(ren,scene,c,quality,scale){const w=U.uWet.value;if(!quality||scale<.72||w.x<.03){w.z=0;if(!quality)w.x=0;if(rt&&!quality){rt.dispose();rt=null;MIR.value=null}return}
 if(quality<2&&rt&&w.z&&(odd^=1))return;const s=ren.getDrawingBufferSize(new T.Vector2()),q=(quality>1?480:300)/s.y,W=Math.round(s.x*q),H=Math.round(s.y*q);if(!rt||rt.width!==W||rt.height!==H){if(rt)rt.dispose();rt=new T.WebGLRenderTarget(W,H,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});MIR.value=rt.texture}
 c.updateMatrixWorld();U.uMV.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);cam.projectionMatrix.copy(c.projectionMatrix);cam.projectionMatrixInverse.copy(c.projectionMatrixInverse);cam.matrixWorldInverse.copy(c.matrixWorldInverse).multiply(flip);cam.matrixWorld.copy(cam.matrixWorldInverse).invert();
 const f=U.uFog.value,a=U.uAmb.value,al=ren.getClearAlpha();ren.getClearColor(was);ren.setClearColor(sky.setRGB(f.x*.7+a.x*.10,f.y*.7+a.y*.10,f.z*.7+a.z*.11),1);
 w.z=0;U.uMir.value=1;ren.setRenderTarget(rt);ren.render(scene,cam);ren.setRenderTarget(null);U.uMir.value=0;ren.setClearColor(was,al);w.z=1}
