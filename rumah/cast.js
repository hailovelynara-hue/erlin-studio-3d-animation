import {proporsi} from './bentuk.js';
import {T,PI,sin,cos,group,mesh,ball,rod,ring,path,box,loft,grid,tube,gold,shine,clamp} from './kit.js';

// Satuan sentimeter. Dalam pose istirahat semua tungkai mengarah ke bawah.
// Kulit, rambut, atasan, bawahan, lapel, lis.
const palette={
  L:[0xd78b61,0x2b1920,0x6c92a6,0x27344a,0x355571,0xdde5dc],
  K:[0xb7684b,0x321924,0x922241,0x3a1a2d,0x530e31,0xffc96d],
  R:[0xc57c52,0x1b1625,0x393d75,0x232137,0x212541,0xa7b8d2],
  M:[0xdf9065,0x67291f,0xd03968,0x49213c,0x811645,0xffd9c3],
  W:[0xc3865b,0x77717a,0x674034,0x432e2e,0x42242b,0xf6e4bc],
  S:[0xeaab80,0x432432,0xb58ad7,0x49265b,0x652f72,0xffebf5],
};
const isMan=id=>id==='A'||id==='W'||id==='R';
const sides=[-1,1];
const packedMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,side:T.DoubleSide});
const basicMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const brassMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.34,side:T.DoubleSide});
const sphere=new T.SphereGeometry(1,18,12);
const ballLow=(p,c,x,y,z,w,h=w,d=w)=>{const ob=mesh(p,sphere,c,x,y,z);ob.scale.set(w,h,d);return ob};
const joint=(p,x,y,z,n)=>{let g=group(p,x,y,z,n);g.userData.moving=true;return g};

// The geometry of a joint is immutable. Bake details only up to the next moving joint.
function pack(parent){
 const batches=new Map(),V=new T.Vector3(),NM=new T.Matrix3();
 function visit(o,matrix){
  if(o.userData.moving){pack(o);return}
  o.updateMatrix();
  const m=matrix.clone().multiply(o.matrix);
  if(o.isMesh){
    const material=o.material.isMeshBasicMaterial?basicMaterial:o.material.metalness>.15?brassMaterial:packedMaterial;
    if(!batches.has(material))batches.set(material,{p:[],n:[],c:[],i:[]});
    const {p,n,c,i}=batches.get(material),off=p.length/3;
    const {position,normal,color}=o.geometry.attributes,clr=o.material.color;
    NM.getNormalMatrix(m);
    for(let j=0;j<position.count;j++){
     V.fromBufferAttribute(position,j).applyMatrix4(m);p.push(V.x,V.y,V.z);
     V.fromBufferAttribute(normal,j).applyMatrix3(NM).normalize();n.push(V.x,V.y,V.z);
     if(color)c.push(clr.r*color.getX(j),clr.g*color.getY(j),clr.b*color.getZ(j));
     else c.push(clr.r,clr.g,clr.b);
    }
    if(o.geometry.index)for(let idx of o.geometry.index.array)i.push(off+idx);
    else for(let j=0;j<position.count;j++)i.push(off+j);
  }
  for(const ch of o.children)visit(ch,m);
 }
 for(const ch of [...parent.children]){
  visit(ch,new T.Matrix4());
  if(!ch.userData.moving)parent.remove(ch);
 }
 for(const [material,b] of batches){
  let geo=new T.BufferGeometry();
  for(let [name,a] of [['position',b.p],['normal',b.n],['color',b.c]])geo.setAttribute(name,new T.Float32BufferAttribute(a,3));
  geo.setIndex(b.i);geo.computeBoundingSphere();
  mesh(parent,geo,material);
 }
}

function hairdo(h,id,hair,trim){
 if(id==='Y'){
  // Headscarf with a draped opening, folded edge and a pin below the left ear.
  const hem=0xb4e2bb;
  ball(h,trim,0,1.2,-3,12.25,13.96,11.8);
  ball(h,trim,0,8.2,3.4,10,6.22,6.15);
  for(let s of sides){
   const main=[[0,10.8,7.6],[6.5*s,9,7.28],[9.82*s,2.6,4.73],[9.76*s,-5,4],[7.45*s,-10,5],[0,-13.7,7]];
   path(h,trim,main,t=>2.77+.65*sin(PI*t));
   path(h,hem,main.map(([x,y,z])=>[x,y-.21,z+2.89]),.17);
   path(h,trim,[[9*s,6,0],[10*s,-3,0],[9*s,-11,-1],[10*s,-18,-2]],3.45);
  }
  ballLow(h,gold,9,-8,7.2,1.16);ballLow(h,shine,9,-8,8.15,.5);
  return;
 }
 ball(h,hair,0,2.4,-2.4,10.44,11.72,11.3);
 ball(h,hair,0,9,3.6,8.49,4.05,5.7);
 if(id==='L'||id==='K'){
  if(id==='L'){
   // Kepang melingkari sanggul tengkuk. Ujung tusuk konde berwarna giok.
   ball(h,hair,0,-5.4,-11.3,7.3,6.1,5.8);
   for(let j=0;j<6;j++){
    const y=-9+j*1.52;
    path(h,j%2?0x43232e:0x351d24,[[-6,y,-12],[-3,y+1,-16],[2,y,-16],[6,y+2,-12]],t=>.17+.41*sin(PI*t));
   }
   rod(h,gold,[-6,-7,-14],[8,-1,-11],.25);
   ballLow(h,0x319484,8,-1,-11,1.14);
  }else{
   ball(h,hair,1,11,-6.5,8.25,7.38,7.8);
   for(let j=0;j<9;j++){
    const x=-6+j*1.7;
    path(h,j%2?0x542931:0x432431,[[x*.8,14,-1],[x,17,-6],[x*.82,12,-13]],.34);
   }
   for(let j=-5;j<=5;j++)ballLow(h,gold,j*1.42,13.3+.08*j*j,-.6-.16*j*j,.78);
   for(let s of sides)for(let j=0;j<3;j++){
    path(h,0xb29891,[[s*5,9+j*.6,8.9],[s*10.56,5+j*.6,5.3],[s*10,2,-2]],.17,.26);
   }
  }
  for(let s of sides){
   let a=s===-1?[[4,9,6],[-1,8,8],[-6,6.3,7],[-9,3,3],[-9,0,-3]]:[[3,9,6],[7,7,6],[9,3,3],[9,1,-2]];
   path(h,hair,a,t=>2.3+1.05*sin(PI*t));
   for(let j=0;j<5;j++)path(h,0x482632,a.map(([x,y,z],i)=>[x+s*.5,y+j*.56-.5,z+2.52+.64*sin(i*PI/(a.length-1))]),t=>.11*sin(PI*t));
   path(h,0x301c24,[[8.6*s,5,4],[8.72*s,.3,4],[8.9*s,-4,3],[8*s,-7,4]],.63,.025)
  }
  if(id==='K')for(let j=0;j<2;j++)rod(h,gold,[6.4,5.95+j*.74,10.01],[8.88,7.2+j*.74,9.04],.2);
 }else if(id==='M'){
  ball(h,hair,0,-1,-5,11.99,12.45,9.56);
  for(let s of sides){
    let wave=[[-4,9,6],[3*s,9.3,8],[8*s,5.66,6],[10.36*s,.8,3.5],[10.69*s,-5.35,3.1],[9.32*s,-9,2.4]];
    path(h,hair,wave,t=>3.04+.55*sin(PI*t));
    for(let j=0;j<3;j++){
     let points=[[s*(9+j),4,-3*j],[s*(11+j),-1,-3*j],[s*(9.95+j),-6,-3*j+.6],[s*(10.2+j),-11,-3*j],[s*(8+j),-13,-3*j]];
     path(h,j===1?0x592b26:hair,points,t=>2.68-.67*t);
     path(h,0x7d4032,points.map(([x,y,z])=>[x,y,z+2.34]),t=>.19*sin(PI*t));
    }
    path(h,0x784231,wave.map(([x,y,z])=>[x,y+1,z+3]),t=>.24*sin(PI*t));
  }
  path(h,hair,[[-5,9,7],[-1,8,9],[4,6.95,8.3],[8,6,5]],t=>1.98+.59*sin(PI*t));
 }else if(isMan(id)){
  if(id!=='R'){
   for(const s of sides){
    path(h,id==='A'?0x887c7e:0xa7a1a1,[[s*8,7,3],[s*9.4,3,3],[s*9.2,-1,2]],2.06,.42);
    for(let i=0;i<3;i++)path(h,0xcac0bd,[[s*6,8+i,7],[s*9.6,5+i,5.1],[s*9.64,2,-1]],.17,.1);
   }
  }
  for(let s of sides){
   path(h,hair,[[5*s,9,1],[8*s,6,4],[9*s,3,3],[9.42*s,-.63,2.46]],2.32,.27);
  }
  for(let j=0;j<5;j++){
    const a=[[-8,5.77,4.82-j],[-3,8.54+.75*j,7.08-j*.5],[3,10+j*.55,7.2-j*.7],[7,9,4-j],[9,6,1-j]];
    path(h,hair,a,t=>.57+2.48*sin(PI*t));path(h,id==='W'?0xbaadb0:id==='A'?0x65515a:0x42252d,a.map(([x,y,z])=>[x,y+.67,z+2.74]),t=>.14*sin(PI*t))
  }
 }else if(id==='S'){
  ball(h,hair,0,10.8,-7.4,5.64,5.7,6.6);
  ring(h,gold,0,13.2,-7.35,5.19,.54).rotation.x=PI/2;
  path(h,hair,[[0,13,-8],[-6,12,-14],[-9,.58,-13],[-7,-14,-12],[-10,-26,-14]],5.12,.53);
  for(let s of sides){
   path(h,hair,[[0,10,7],[5.4*s,9,7],[8.63*s,5,5.81],[9.06*s,-2,4.17],[9.23*s,-8,3.93]],t=>3.27*(1-t)+.15);
   path(h,0x713730,[[.4*s,10.5,10],[4.63*s,9.52,9.47],[9*s,5.1,7.6]],.21,.06);
  }
 }else{
  ball(h,hair,0,1,-10,8.3,8.46,6.4);
  for(let s of sides){
   path(h,hair,[[3.5,10,7],[s*6,8,6],[s*9,5,3],[s*9,1,-3]],3.09,.81);
   for(let j=0;j<3;j++)path(h,0x806569,[[s*6,8+j*.5,8.8],[s*10,5,5+j*.33],[s*10,2,-2]],.18,.36);
  }
 }
}

function faceParts(h,id,skin,hair,trim){
 const male=isMan(id),older=['W','Y','T','K','A'].includes(id),scarf=id==='Y';
 const glass=id==='T'||id==='A';
 const jaw={L:1,K:1.109,R:1.16,M:1.044,A:1.17,W:1.24,S:.938,Y:1.116,T:1.05}[id];
 loft(h,skin,[[-11,.3,.4,0,5],[-10,3.3*jaw,4,0,4],[-7,6.7*jaw,7,0,2],[-3,8.9,9,0,.5],[2,9.3,10],[7,8.7,9.2],[11,5.4,6],[12,.2,.3]],64);
 hairdo(h,id,hair,trim);
 for(let s of sides){
  if(!scarf){
   ballLow(h,skin,s*9,-2,0,1.35,2.35,1.23);
   if(!male){
    if(id==='K'||id==='M')ring(h,gold,9.55*s,-5,.64,1.35,.19);
    ballLow(h,shine,9.48*s,-3.65,1,.48);
    if(id==='K'||id==='S'){rod(h,gold,[9.47*s,-3.55,1],[9.46*s,-6,1],.19);ballLow(h,id==='K'?gold:trim,9.46*s,-6.55,1,.81,1.22,.85)}
   }
  }
  const eye=joint(h,s*3.75,-.62,8.91,'eye'+s);eye.rotation.y=s*.41;
  ball(eye,0xffeee4,0,0,0,2.69,1.68,.95);
  const pupil=joint(eye,0,0,0,'pupil'+s);
  ballLow(pupil,0x271520,0,.05,.64,1.53,1.53,.45);
  ballLow(pupil,id==='M'?0x613419:0x703723,0,.01,.74,1.32,1.32,.42);
  ballLow(pupil,0x180f19,0,.12,1,.95,.99,.27);
  ballLow(pupil,shine,-.42,.65,1.25,.32);ballLow(pupil,shine,.48,-.36,1.25,.13);
  path(eye,hair,[[-2.6*s,-.08,.28],[-1.4*s,1.36,.54],[.4*s,1.68,.42],[2.26*s,.85,.5],[(male?2.63:3.04)*s,male?.01:.89,.34]],t=>.03+(male?.16:.24)*sin(t*PI));
  const lid=joint(h,s*3.75,-.62,8.91,'lid'+s);lid.rotation.y=s*.41;
  path(lid,hair,[[-2.61,.09,.4],[0,-.27,.98],[2.61,.09,.4]],t=>.05+.21*sin(t*PI));
  const brow=joint(h,s*3.75,2.46,9.07,'brow'+s);brow.rotation.y=s*.41;
  path(brow,older?0x583b38:0x372127,[[-2.35*s,.29,.27],[-.8*s,.12,.44],[1*s,.05,.18],[2.82*s,-.9,-.45]],t=>.03+(male?.64:.42)*sin(PI*(.06+.94*t)));
  if(older){
   path(h,0xa9644d,[[2.9*s,-2.32,9.23],[4.45*s,-2.71,8.51],[5.63*s,-2.2,7.57]],t=>.08*sin(PI*t));
  }
  const tear=joint(h,0,0,0,'tear'+s);
  path(tear,0xa0def8,[[4.1*s,-1.98,9.79],[4.17*s,-3.08,9.05],[4.29*s,-4.17,8.49],[4.17*s,-6.16,8.07]],t=>.125+.04*sin(PI*t));
  ballLow(tear,0xc9efff,s*4.17,-6.31,8.11,.28,.45,.27);
  if(glass){
   ring(h,id==='A'?0x192337:0x6c3928,s*4.3,-.95,10.75,3.52,id==='A'?.17:.25).scale.y=id==='A'?.72:.86;
   rod(h,0x6c3928,[s*7.6,-.1,10.75],[s*10,.13,0],.22)
  }
 }
 if(glass)path(h,gold,[[-1,-.52,10.75],[0,-.17,10.9],[1,-.52,10.75]],.17);
 ballLow(h,skin,0,-2,9.37,.93,1.94,.93);ballLow(h,skin,0,-3.12,9.91,male?1.29:1.1,.79,.81);
 for(let s of sides)ballLow(h,0x9d503d,s*.6,-3.62,10.09,.28,.14,.23);
 if(id==='K')ballLow(h,0x482128,-4.18,-4.84,8.25,.32);
 if(id==='W'){
  for(let s of sides)path(h,0x483239,[[.14*s,-4.47,9.75],[1.67*s,-4.68,9.62],[3.47*s,-5.51,8.62]],t=>.12+.55*sin(PI*t));
 }
 const mouth=joint(h,0,-6,9.25,'mouth');
 ballLow(mouth,0x461723,0,0,0,2,.82,.31);
 const top=joint(h,0,-5.77,9.36,'top');
 const low=joint(h,0,-6.44,9.26,'low');
 path(top,male?0x9a4937:0xab4047,[[-2.2,-.38,-.33],[-.7,.06,-.04],[0,-.02,.06],[.7,.06,-.04],[2.2,-.38,-.33]],t=>.27*sin(t*PI));
 path(low,male?0xb86353:0xda6461,[[-2,.48,-.4],[0,0,.11],[2,.48,-.4]],t=>.33*sin(t*PI));
 const teeth=joint(h,0,-5.85,9.55,'teeth');ballLow(teeth,0xfff2df,0,0,0,1.57,.24,.11);
 const tongue=joint(h,0,-6.62,9.4,'tongue');ballLow(tongue,0xd46271,0,0,0,1.14,.25,.11);
}


// Setelan formal dengan dasi dan kerah terlipat mengikuti lekuk dada.
function blazer(o,id,trim){
 const tie=id==='A'?0xb3273b:0x9f762c;
 const depth=y=>12-.058*Math.max(0,116-y)-.14*Math.max(0,y-124)-.04*Math.max(0,y-126)**2;
 grid(o,0xfff6e7,14,18,(u,t)=>{
  const y=109+27*t,x=(u-.5)*15*t;
  return [x,y,depth(y)-.018*x*x];
 });
 for(const s of sides){
  grid(o,trim,7,18,(u,t)=>{
   const y=108+27*t,x=s*(6.8*t+u*4*sin(t*PI*.78));
   return [x,y,depth(y)+.37-.016*x*x];
  });
  grid(o,0xebe6d9,6,8,(u,t)=>{
   const x=s*(1+t*3+u*2),y=135-6*t+u*3;
   return [x,y,depth(y)+.61-.02*x*x];
  });
 }
 grid(o,tie,8,18,(u,t)=>{
  const y=110+22*t;return [(u-.5)*(2+1.8*(1-t)),y,depth(y)+.68];
 });
 ballLow(o,tie,0,131.5,depth(131.5)+.6,1.97,1.73,.74);
 for(const y of [102,108])ballLow(o,gold,0,y,10.92,.78,.78,.36);
 box(o,0xf5e8d7,9.7,121,9.95,5.6,1.13,.43,.16).rotation.y=.4;
}
function necklace(o){
 for(const s of sides){
  const links=[[5.5*s,134.4,8.2],[7.4*s,129,11.2],[6.7*s,124,12.6],[4*s,120.2,13.3],[0,118.5,13.3]];
  path(o,gold,links,.37);
  const chain=new T.CatmullRomCurve3(links.map(v=>new T.Vector3(...v)));
  for(let i=0;i<13;i++){
   const p=chain.getPointAt(i/13);
   ballLow(o,gold,p.x,p.y,p.z,.63,.67,.58);
  }
 }
 ring(o,gold,0,116,13.55,2.36,.62);
 ballLow(o,gold,0,116,13.54,2,2,.67);
 ballLow(o,0xbf1e36,0,116,14.17,1.45,1.48,.75);
 ballLow(o,shine,-.43,116.6,14.83,.33);
}
function build(id,variant){
 const [skin,hair,shirt,jeans,trim,piping]=palette[id];
 const root=new T.Group();root.name='actor-'+id;root.userData.moving=true;
 const male=isMan(id),scarf=id==='Y',suit=id==='A'||id==='W',long=scarf||suit;
 const cloth=shirt;
 const body=joint(root,0,88,0,'body'),h=joint(body,0,63,0,'head');
 faceParts(h,id,skin,hair,trim);
 const shirtPivot=joint(body,0,-88,0,'shirt');
 tube(shirtPivot,skin,0,138,0,4.08,15,4.85);
 const cut=male?[[96,16,11],[107,16.6,10.46],[117,17.7,11.44],[125,18.36,11.29],[130,18.67,9.33],[134,14.87,7.32],[136,5,5]]:
 [[98,12,9],[105,12.9,9.4],[116,15.9,11,0,1],[123,16.5,11.7,0,1],[130,17,9],[133,15,7],[136,5,5]];
 loft(shirtPivot,cloth,cut,44);
 if(suit)blazer(shirtPivot,id,trim);
 else if(male){
   for(let s of sides){
    path(shirtPivot,trim,[[s*.4,125,11.33],[s*5,131,8.92],[s*6,135,5.6],[s*4.9,136,1.9]],1.27);
    grid(shirtPivot,trim,5,4,(u,t)=>[s*(u*6*(1-t)+t*1.23+2.25),126+8*t+u*3,12.06-5.5*t-1.3*u]);
   }
   for(let j=0;j<5;j++)ballLow(shirtPivot,0xffffff,0,124-j*5.34,[11.48,11.53,11.23,10.9,10.66][j],.49,.49,.31);
 }else if(!scarf){
   grid(shirtPivot,skin,20,15,(u,t)=>[(u-.5)*12.5*t,124.6+t*11.66,12.75-5.94*t*t+.36*t-1.1*(2*u-1)**2*t]);
   for(let s of sides){
     path(shirtPivot,trim,[[0,124,12.69],[s*4,129,10.94],[s*6.6,134,6.9],[s*5,136,1]],.93);
     path(shirtPivot,piping,[[0,124,13.65],[s*4,129,11.89],[s*6.6,134,7.87]],.17);
   }
   if(id==='S')for(let s of sides)ballLow(shirtPivot,trim,2.53*s,124,13,3.1,2.35,1.1).rotation.z=s*.35;
   for(let j=0;j<4;j++)ballLow(shirtPivot,gold,0,122-j*5,[12.96,12.4,11,10][j],.54,.54,.35);
   if(id==='K'&&variant==='gold')necklace(shirtPivot);
   if(id==='K')for(let j=0;j<3;j++){
    path(shirtPivot,j===1?gold:trim,[[-13,129+j,6],[-8,122+j,11.67],[-2,116+j,12.32],[3,110+j,10.9],[7,103+j,8]],.28);
   }
   if(id==='L'&&variant==='final'){
    for(let j=0;j<6;j++){
     const a=PI*j/3;
     ballLow(shirtPivot,gold,8+sin(a)*1.13,125+cos(a)*1.13,11.24,.55,1,.46).rotation.z=-a;
    }
    ballLow(shirtPivot,trim,8,125,11.68,1.04);
   }
   if(id==='T')for(let j=-6;j<=6;j++)ballLow(shirtPivot,shine,1.25*j,121.5+j*j*.24,13.27-j*j*.115,.7);
 }
 if(scarf){
   loft(shirtPivot,shirt,[[76,21.96,14.8],[81,21,14.8],[94,18,13.46],[104,15.49,10.76],[113,15.6,11.7],[122,16.35,11.84,0,.79],[129,17.6,9.31],[134,14,8]]);
   loft(shirtPivot,piping,[[77,21.93,15.01],[78.6,21.92,15.03]]);
   loft(shirtPivot,trim,[[118,5,3,0,10.65],[122,11.3,8.6,0,5.24],[127,15.39,10.64,0,3],[132,16.61,10.23,0,2],[137,11.44,9.69],[143,9,7.75]]);
   path(shirtPivot,piping,[[-13,130,7],[-6,126,13],[4,123,13.65],[13,130,8]],.23);
   ballLow(shirtPivot,gold,9.07,128,11.54,1.84,1.96,.75);
   ballLow(shirtPivot,shine,9.07,128,12.31,.89);
 }
 loft(root,jeans,[[82,16,9],[89,17.1,11.8],[97,14,10.6],[102,13,9.89]]);
 if(!scarf){
   const w=male?16.87:14.46,d=male?11.6:11;
   loft(shirtPivot,0x693a2b,[[97,w,d],[101,male?16.73:13.6,male?11.35:10.34]]);
   box(shirtPivot,gold,0,99,d-.18,5.6,3.77,.58,.36);
   box(shirtPivot,0x693a2b,0,99,d+.17,4.43,2.68,.32);
 }
 for(let s of sides){
   let side=s>0?'l':'r';
   let hip=joint(root,s*8,88,0,'hip'+side);
   loft(hip,jeans,[[-44,5.6,6.4],[-33,6.72,7],[-16,8.6,9.6],[-4,9,10.8],[3,8.3,10.4]],26);
   let knee=joint(hip,0,-41,0,'knee'+side);
   ballLow(knee,jeans,0,0,0,5.78,5.81,6.41);
   loft(knee,jeans,[[-40,4.5,5],[-32,4.56,5.68],[-15,6.55,7.15],[-5,5.94,6.52],[1,5.78,6.42]],26);
   let foot=group(knee,0,-42,3);foot.rotation.y=s*.13;
   if(id==='S'){
    ballLow(foot,0x9d1c41,0,.1,1.6,5.17,3.67,11.35).rotation.x=.13;
    ballLow(foot,0x371324,0,-3.64,7,5.27,1.3,6.17);
    tube(foot,gold,0,-2.4,-5,1.56,5,.77);
   }else{
    ballLow(foot,male?0x26171c:0x552c22,0,-.4,1.6,5.49,4.27,11.35);
    ballLow(foot,0x2a1a21,0,-3.33,1.6,5.65,1.63,11.63);
   }
   box(foot,gold,0,2.43,7,6,.48,1,.2);
   const arm=joint(body,s*16.52,41,0,'upper'+side);
   loft(arm,cloth,[[-27,5.28,5.42],[-23,5.65,5.4],[-17,5.73,5.87],[-6,6.24,6.7],[0,5.8,6.1],[4,3,3],[4.9,.1,.1]],30);
   const el=joint(arm,0,-26,0,'elbow'+side);
   ballLow(el,cloth,0,0,0,5.28,5.38,5.38);
   loft(el,cloth,[[long?-23:-13,long?3.65:4.87,long?3.88:5],[-10,5.6,5.5],[0,5.34,5.4]],30);
   for(let y of long?[-23,-21]:[-13,-10])tube(el,piping,0,y,0,long?4.08:5.49,.55);
   loft(el,skin,[[-26,2.54,2.6],[-20,3.13,3.35],[-10,4.16,4.17]],24);
   if(!male&&!scarf)tube(el,gold,0,-23,0,3.31,1.32);
   if(male&&s>0){
    tube(el,0x39202a,0,-22,0,3.55,2.84);
    ballLow(el,gold,0,-22,-3.48,2.13,2.11,.56);
    ballLow(el,0x251621,0,-22,-3.86,1.83,1.78,.51);
   }
   let hand=joint(el,0,-25,0,'hand'+side);
   ballLow(hand,skin,0,-3,0,3.64,5.28,2.25);
   for(let j=0;j<4;j++){
     const x=(j-1.5)*1.63,y=-13+Math.abs(j-1)*1.2;
     path(hand,skin,[[(j-1.5)*1.59,-5,0],[(j-1.5)*1.65,-9,.3],[x,y,1.57]],.95,.69,9,7);
     ballLow(hand,skin,x,y,1.57,.67);
   }
   ballLow(hand,skin,-s*3,-4.18,1.7,1.32,3.85,1.29).rotation.z=-s*.37;
 }
 pack(root);
 return proporsi(root,male);
}

const expressions={
 // height, outward slope, eye openness, lip curvature, lips parted, lip width
 normal:[0,0,1,0,.015,1],smile:[.1,-.02,.86,.72,.12,1.16],
 sad:[.06,-.27,.75,-.47,.08,.94],worried:[.14,-.19,1,-.32,.23,.98],
 shock:[.86,.055,1.23,-.08,.62,.74],angry:[-.61,.37,.83,-.31,.055,1.04],
 cry:[.29,-.27,.66,-.49,.34,.95],flat:[-.32,.08,.86,-.02,0,1]
};
const templates=new Map();
export function makeActor(id,variant=''){
 if(!Object.hasOwn(palette,id))throw Error('Unknown actor '+id);
 const lookup=id;
 if(!templates.has(lookup))templates.set(lookup,build(id,variant));
 const root=templates.get(lookup).clone(true),nodes={};
 root.traverse(o=>{if(o.isGroup)nodes[o.name]=o});
 const {head,body,mouth,top,low,teeth,tongue}=nodes;
 const arms={},legs={};
 for(let s of ['l','r']){
  arms[s]={upper:nodes['upper'+s],elbow:nodes['elbow'+s],hand:nodes['hand'+s]};
  legs[s]={hip:nodes['hip'+s],knee:nodes['knee'+s]};
 }
 // A small, independently deformable curve raises or lowers the corners of both lips.
 const bands=[top,low,mouth].map(o=>{
  const model=o.children[0];model.geometry=model.geometry.clone();
  const pos=model.geometry.attributes.position;
  return {pos,y:pos.array.slice()};
 });
 let lastCurve;
 function face({mood='normal',blink=0,open=0,gaze=0}={}){
  const [height,slope,wide,curve,gap,width]=expressions[mood]||expressions.normal;
  const mouthOpen=clamp(gap+open*(1-gap));
  for(let s of sides){
   let e=nodes['eye'+s],b=nodes['brow'+s],p=nodes['pupil'+s];
   e.scale.y=Math.max(.01,(1-clamp(blink))*wide*(isMan(id)?.845:id==='S'?1.04:id==='L'?1:.926));
   e.visible=blink<.89;nodes['lid'+s].visible=blink>=.89;
   p.position.x=clamp(gaze,-1,1)*.88;
   p.position.y=mood==='sad'?-.1:.021;
   b.rotation.z=s*slope;b.position.y=2.46+height;
   nodes['tear'+s].visible=mood==='cry';
  }
  if(lastCurve!==curve){
   for(let {pos,y} of bands){
    for(let i=0;i<pos.count;i++)pos.setY(i,y[3*i+1]+curve*Math.pow(y[3*i]/2.03,2));
    pos.needsUpdate=true;
   }
   lastCurve=curve;
  }
  mouth.scale.x=top.scale.x=low.scale.x=width-.11*mouthOpen;
  mouth.scale.y=.35+1.14*mouthOpen;
  mouth.position.y=-6.03-.39*mouthOpen;
  top.position.y=-5.81+.2*mouthOpen;
  low.position.y=-6.33-1.3*mouthOpen;
  teeth.visible=mouthOpen>.24;
  teeth.position.y=-5.97+.15*mouthOpen;teeth.scale.set(width-.23*mouthOpen,.7+.32*mouthOpen,1);
  tongue.visible=mouthOpen>.37;
  tongue.position.y=-6.13-1.03*mouthOpen;
  tongue.scale.x=width;
 }
 face();
 return {root,body,head,arms,legs,face};
}
