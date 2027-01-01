import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {T};
export const {PI,sin,cos,abs,max,min,sqrt,pow,exp}=Math,TAU=PI*2, v=(...a)=>new T.Vector3(...a);
export const mix=(a,b,x)=>a*(1-x)+b*x, clamp=(t,a=0,b=1)=>min(b,max(a,t)),G=t=>exp(-t*t),up=v(0,1,0);
export const group=(p,x=0,y=0,z=0,n='')=>{let g=new T.Group();g.position.set(x,y,z);g.name=n;p.add(g);return g};
const cache=new Map();
export function mat(color,opt={}){
 if(color?.isMaterial)return color;
 let k=JSON.stringify([color,opt]);
 if(!cache.has(k))cache.set(k,new T.MeshStandardMaterial({color,roughness:.73,...opt}));
 return cache.get(k)
}
export const gold=mat(0xf5b750,{roughness:.28,metalness:.34}), shine=new T.MeshBasicMaterial({color:0xfff6dc});
export function mesh(p,g,c,x=0,y=0,z=0){
 let a=new T.Mesh(g,mat(c));p.add(a);a.position.set(x,y,z);a.receiveShadow=a.castShadow=true;return a
}
const unitB=new T.BoxGeometry(),unitS=new T.SphereGeometry(1,32,20);
export function box(p,c,x,y,z,w,h,d,r=0){
 let a=mesh(p,r?new RoundedBoxGeometry(w,h,d,3,r):unitB,c,x,y,z);
 if(!r)a.scale.set(w,h,d);return a
}
export function ball(p,c,x,y,z,w,h=w,d=w){
 let a=mesh(p,unitS,c,x,y,z);a.scale.set(w,h,d);return a
}
export function tube(p,c,x,y,z,r,h,br=r,s=36){return mesh(p,new T.CylinderGeometry(r,br,h,s),c,x,y,z)}
export function between(p,a,b,name=''){
 let d=v(...b).sub(v(...a));let o=group(p,...a,name);
 o.quaternion.setFromUnitVectors(up,d.clone().normalize());o.userData.length=d.length();return o
}
export function rod(p,c,a,b,r,top=r){
 let ax=between(p,a,b);return tube(ax,c,0,ax.userData.length/2,0,top,ax.userData.length,r,16)
}
export function ring(p,c,x,y,z,r,d){
 return mesh(p,new T.TorusGeometry(r,d,10,48),c,x,y,z)
}
export function grid(p,c,n,k,fn,wrap=false){
 let pts=[],tri=[],uv=[],col=[],color=new T.Color();
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  let u=i/n,t=j/k;let [x,y,z,tone,a=u,b=t]=fn(u,t);
  pts.push(x,y,z);uv.push(a,b);
  if(tone!=null){color.set(tone);col.push(color.r,color.g,color.b)}
  if(i<n&&j<k){let f=j*(n+1)+i;tri.push(f,f+1,f+n+1,f+1,f+n+2,f+n+1)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(tri);
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 if(wrap){let a=g.attributes.normal;for(let j=0;j<=k;j++){let f=j*(n+1);let h=v().fromBufferAttribute(a,f).add(v().fromBufferAttribute(a,f+n)).normalize();a.setXYZ(f,...h);a.setXYZ(f+n,...h)}}
 let m=mat(c);if(col.length){g.setAttribute('color',new T.Float32BufferAttribute(col,3));m=m.clone();m.vertexColors=true}
 if(m.side!==T.DoubleSide){m=m.clone();m.side=T.DoubleSide}
 return mesh(p,g,m)
}
export function lerpRow(a,t){
 let x=clamp(t)*(a.length-1),i=min(a.length-2,Math.floor(x)),u=x-i,u2=u*u,u3=u*u*u;
 return a[i].map((b,j)=>{
   let p=a[max(0,i-1)][j],q=a[i+1][j],r=a[min(a.length-1,i+2)][j];
   return b+.5*u*(q-p)+.5*u2*(2*p-5*b+4*q-r)+.5*u3*(3*(b-q)+r-p);
 })
}
export function loft(p,c,rows,detail=48,custom=null,sy=4){
 let a=rows.map(([y,w,d,x=0,z=0])=>[y,w,d,x,z]);
 return grid(p,c,detail,(a.length-1)*sy,(u,t)=>{
  let [y,w,d,x,z]=lerpRow(a,t),h=(u-.5)*TAU;
  let point=[x+w*sin(h),y,z+d*cos(h)];
  return custom?custom(point,h,t):point
 },true)
}
export function path(p,c,pts,r=1,end=1,samples=24,radial=9){
 const curve=new T.CatmullRomCurve3(pts.map(q=>v(...q)));
 const fr=curve.computeFrenetFrames(samples,false);
 const geo=new T.TubeGeometry(curve,samples,1,radial,false),a=geo.attributes.position;
 for(let i=0;i<=samples;i++){
  let t=i/samples;let q=curve.getPointAt(t),k=typeof r==='function'?r(t):r*mix(1,end,t);
  for(let j=0;j<=radial;j++){let h=TAU*j/radial;
   let pt=q.clone().addScaledVector(fr.normals[i],-cos(h)*k).addScaledVector(fr.binormals[i],sin(h)*k);
   a.setXYZ(i*(radial+1)+j,...pt)
  }
 }
 return mesh(p,geo,c)
}
export function canvas(w,h,fn){
 const x=document.createElement('canvas');x.width=w;x.height=h;const g=x.getContext('2d');fn(g,w,h);
 let tex=new T.CanvasTexture(x);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
}
export function soft(p,x,y,z,w,h,opacity=.4,c='#36190e'){
 let tex=canvas(128,128,g=>{let a=g.createRadialGradient(64,64,1,64,64,64);a.addColorStop(0,c);a.addColorStop(.58,c+'77');a.addColorStop(1,c+'00');g.fillStyle=a;g.fillRect(0,0,128,128)});
 let m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,opacity,transparent:true,depthWrite:false}),x,y,z);m.castShadow=m.receiveShadow=false;m.rotation.x=-PI/2;return m
}
