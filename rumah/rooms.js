import {T, PI, sin, cos, TAU, mesh, canvas, group, box, tube, rod, v, clamp} from './kit.js';
const oval=new T.SphereGeometry(1,15,10);
const lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const unlit=new T.MeshBasicMaterial({vertexColors:true});
function batch(parent){
 const buckets=[[],[]],color=new T.Color(),p=v(),m=new T.Matrix4(),n=new T.Matrix3(),inv=new T.Matrix4();
 parent.updateWorldMatrix(true,true);inv.copy(parent.matrixWorld).invert();
 parent.traverse(o=>{if(o.isMesh&&!o.material.map)buckets[Number(!!o.material.isMeshBasicMaterial)].push(o)});
 buckets.forEach((items,k)=>{
   if(!items.length)return;
   let vertices=0,elements=0;
   for(const {geometry:g} of items){vertices+=g.attributes.position.count;elements+=g.index?.count??g.attributes.position.count}
   const a=new Float32Array(vertices*3),b=new Float32Array(vertices*3),c=new Float32Array(vertices*3),idx=new Uint32Array(elements);
   let j=0,index=0;
   for(const o of items){
    m.multiplyMatrices(inv,o.matrixWorld);n.getNormalMatrix(m);color.copy(o.material.color);
    const {attributes:{position,normal},index:ids}=o.geometry,base=j;
    for(let i=0;i<position.count;i++,j++){
     p.fromBufferAttribute(position,i).applyMatrix4(m);p.toArray(a,j*3);
     color.toArray(c,j*3);
     const light=.8+.2*clamp(p.y/160)+.03*sin(.27*p.x+.17*p.z);
     if(!k)for(let s=0;s<3;s++)c[j*3+s]*=light;
     if(!k)p.fromBufferAttribute(normal,i).applyNormalMatrix(n).toArray(b,j*3);
    }
    for(let i=0;i<(ids?.count??position.count);i++)idx[index++]=base+(ids?ids.array[i]:i);
    o.removeFromParent();
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(a,3));geo.setAttribute('color',new T.BufferAttribute(c,3));
   if(!k)geo.setAttribute('normal',new T.BufferAttribute(b,3));
   geo.setIndex(new T.BufferAttribute(idx,1));
   let obj=mesh(parent,geo,k?unlit:lit);obj.castShadow=false;
 });
}
export function makeRoom(scene,key='living',period='day'){
 const night=period==='night',sun=period==='sunset',rain=period==='rain',street=key==='gate'||key==='porch';
 const wood=0x794435,oak=0xa96746,tea=0x442930,black=0x232533,brass=0xd79d50,milk=0xf3dabb,paper=0xfff4de,clay=0x29505b,green=0x234a48,sage=0x567875;
 const sky=new T.MeshBasicMaterial({color:night?0x273253:rain?0x9cadc1:sun?0xffc486:0xfff1ca});
 const warm=new T.MeshBasicMaterial({color:night?0xffdc98:0xffedc4});
 const root=group(scene,0,0,0,'Rumah / '+key),g=group(root),side=[-1,1],parts=[],curtains=[];
 let seed=1325,current=g,knob,rainLine;
 function random(){seed=1325*seed%2147483647;return seed/2147483647}
 const B=(x,y,z,w,h,d,c,angle=0)=>{let o=box(current,c,x,y,z,w,h,d);o.rotation.z=angle;return o};
 const E=(x,y,z,w,h,d,c,angle=0)=>{let o=mesh(current,oval,c,x,y,z);o.scale.set(w,h,d);o.rotation.z=angle;return o};
 const C=(x,y,z,r,h,c,base=r)=>tube(current,c,x,y,z,r,h,base,12);
 const R=(a,b,r,c)=>rod(current,c,a,b,r);
 function movable(x,y,z,kind,s){
  const o=group(root,x,y,z);parts.push({o,kind,s});current=o;return o
 }
 function panel(x,y,z,w,h,c,d=2){
  for(let s of side){B(x+s*w/2,y,z,d,h,d,c);B(x,y+s*h/2,z,w+d,d,d,c)}
 }
 function light(x,y,z){
  B(x,y,z,11,45,11,tea);B(x,y,z+5,8,33,10,warm);
  for(let s of side)B(x,y+17*s,z+5,12,3,13,brass)
 }
 function plant(x,y,z,k=1,rose=false){
  C(x,y+14*k,z,13*k,28*k,rose?brass:clay,9*k);C(x,y+27*k,z,13.6*k,3*k,brass);
  for(let i=0;i<14;i++){
   const a=TAU*i/14,b=(10+random()*15)*k,h=(38+random()*34)*k,dx=b*cos(a),dz=b*sin(a);
   R([x,y+24*k,z],[x+dx,y+h,z+dz],k*.51,green);
   E(x+dx,y+h,z+dz,6*k,16*k,3*k,[green,0x5a784a,0x497353][i%3],-dx/(31*k));
   if(rose){
    for(let j=0;j<5;j++)E(x+dx+cos(j*1.26)*4*k,y+h+9*k+sin(j*1.26)*4*k,z+dz+4*k,4*k,5*k,3*k,[paper,0xe3938d,0xffb885][i%3],-j*1.26);
    E(x+dx,y+h+9*k,z+dz+6*k,3*k,3*k,2*k,brass)
   }
  }
 }
 function folds(x,z,w,h,s,kind,c=0x33706b){
  const o=movable(x,0,z,kind,s);curtains.push(o);
  for(let i=0;i<12;i++){
   C(s*(i+.5)*w/12,h*.5+2,2*sin(i*2),w*.058,h,i%2?c:clay,w*.069);
   C(s*(i+.5)*w/12,10,2*sin(i*2),w*.072,2.3,brass)
  }
  current=g
 }
 function windowAt(x,z,w,y=142,h=213){
  B(x,y,z,w+10,h+10,6,tea);B(x,y,z+4,w,h,4,sky);
  for(let i=-2;i<=2;i++)B(x+i*w/5,y,z+7,2,h,3,tea);
  for(let s of side)B(x,y+s*h*.26,z+7,w,3,3,tea);
  B(x,y+h/2+7,z+10,w+24,3,5,brass);B(x,y-h/2-4,z+4,w+12,7,13,paper);
 }
 function chandelier(x,y,z){
  C(x,y+64,z,1.4,140,brass);E(x,y+7,z,7,11,7,brass);
  for(let j=0;j<12;j++){
   const a=TAU*j/12,dx=37*cos(a),dz=37*sin(a);
   R([x,y+5,z],[x+dx,y+10,z+dz],1.15,brass);
   R([x+dx,y+10,z+dz],[x+dx,y+24,z+dz],1.1,brass);
   C(x+dx,y+25,z+dz,4,12,warm,7);E(x+dx*.7,y-3,z+dz*.7,2.3,7,2.3,warm)
  }
 }
 function door(x,z,w,h,s){
  const leaf=movable(x,0,z,'door',s);
  B(s*w/2,h/2,0,w,h,7,tea);
  for(let y of [.255,.745]){
   B(s*w/2,h*y,4,w-14,h*.43,3,wood);panel(s*w/2,h*y,6,w-21,h*.39,brass,1.5);
   B(s*w/2,h*y,6,w-30,h*.34,3,oak);
  }
  B(s*(w-12),105,6,8,23,7,tea);B(s*(w-12),105,10,6,20,2,brass);
  current=knob=group(root,x+s*(w-12),108,z+10);
  E(0,0,1,3.2,3.2,3.8,brass);B(-s*6,0,5,16,2.7,3,brass);
  parts.push({o:knob,kind:'knob',s,x,z,w,leaf});current=g;
 }
 // Travertine tiles and double inlays, with a cooler finish when wet.
 const wet=rain&&street;
 B(0,-2,-10,2300,3.5,2200,wet?0x71808a:0xbda993);
 for(let i=-9;i<=9;i++)for(let j=-5;j<=11;j++)B(i*80,-1,80*j,79.5,2,79.5,wet?[0x84939b,0x8597a0,0x778993][(i+j+21)%3]:[0xffebd7,0xf4ddc5,0xead6c3][(i+j+21)%3]);
 for(let i of [-87,-82,122,127])B(0,.06,i,960,.1,2,wet?clay:brass);
 if(!street){
  B(0,313,-165,1520,635,16,key==='study'?green:0xe3c5a6);
  B(0,7,-150,1250,14,16,tea);B(0,83,-153,1240,4,7,brass);
  for(let i=-5;i<=5;i++)panel(i*107,171,-155,95,155,milk,3);
  B(0,282,-153,1300,13,13,paper);B(0,270,-153,1300,3,9,brass);
 }
 if(key==='porch'){
  B(0,318,-179,1500,636,26,milk);B(0,115,-162,155,230,4,0x452931);
  for(let s of side){
   windowAt(s*223,-160,155);windowAt(s*226,-160,158,473,192);
   B(s*78,118,-136,11,236,45,tea);door(s*74,-130,74,230,-s);
   light(s*109,152,-123);plant(s*131,0,-84,1.43,true);
   C(s*178,148,-56,17,292,paper,20);
   for(let y of [9,25,262,277])C(s*178,y,-56,24,11,y%2?milk:brass);
   for(let i=0;i<13;i++)B(s*(9+12*i),345,-87,3,78,3,black)
  }
  windowAt(0,-160,139,474,208);B(0,239,-136,180,15,39,tea);
  B(0,304,-120,1160,24,107,paper);B(0,293,-67,1160,5,4,brass);B(0,386,-87,319,7,7,tea);
  B(0,617,-140,1500,31,107,tea)
 }else if(key==='gate'){
  B(0,260,-582,1900,710,8,sky);
  for(let i=-9;i<=9;i++){
   let h=146+random()*182;
   B(i*104,h/2,-471,102,h,88,i%2?0x707689:0x636e7c);
   for(let j=0;j<3;j++)B(i*104-28+28*j,h-41,-424,16,32,3,i%3?0x9d9b8b:warm)
  }
  for(let i=0;i<22;i++){
   const x=(i%11-5)*46+(i>=11?22:0),z=-248-(i>=11?44:0),y=142+random()*25,coat=[0x3b4556,0x5a555f,0x394a54,0x604953][i%4];
   const complexion=[0xa96c51,0xc78b67,0xce8e70,0xa76c52,0xda936a][i%5];
   const hair=[0x292333,0x774453,0x533648,0x211d2a,0x465d6e,0x323245][i%6];
   E(x,y,z,12,15,12,hair);E(x,y-2,z+5,9,11,9,complexion);
   E(x,y+7,z+7,8.4,3.3,5,hair,.09*(i%4-1));
   for(let s of side){
    E(x+s*3.7,y-1.3,z+13.12,2.14,1.37,.59,0xd3c1b6);
    E(x+s*3.7-.5,y-1.3,z+13.46,1.26,1.43,.59,0x271a27);
    E(x+s*3.85,y+1.16,z+12.72,2.28,.41,.48,0x2d2028,s*(i%2?.15:-.2));
   }
   E(x,y-4,z+13.62,1.25,1.5,1.03,complexion);
   E(x,y-7,z+12.9,2.36,i%3===0?1.18:.47,.58,0x542737);
   C(x,(y-58),z,17,89,coat,22);
   for(let s of side)R([x+s*10,0,z],[x+s*8,58,z],8,black);
   R([x+15,y-21,z],[x+25,y-38,z+14],6,coat);R([x+25,y-38,z+14],[x+12,y-7,z+26],4,coat);
   E(x+14,y-9,z+25,4.2,5,3,complexion);B(x+12,y-5,z+27,8,15,3,black);
   E(x+10,y,z+28.55,1.15,1.15,.35,0x90a8b2)
  }
  for(let s of side){
   B(275*s,87,-195,187,174,18,milk);B(s*187,102,-194,31,204,38,tea);light(s*187,182,-165);
   plant(215*s,0,-130,1.65);
   movable(s*174,0,-195,'gate',s);
   for(let j=0;j<=9;j++){
    let x=-s*(7+18*j),y=144+j*1.73;B(x,y/2,0,3,y,3,black);E(x,y,0,3,6,3,brass)
   }
   for(let y of [12,26,109,118])B(-s*87,y,0,174,4,4,black);
   current=g
  }
 }else if(key==='hall'){
  B(70,114,-155,117,227,3,0x352333);
  for(let s of side)B(70+s*63,118,-138,11,236,33,tea);
  B(70,232,-138,147,13,33,tea);door(128,-125,116,226,-1);
  light(170,171,-147);plant(206,0,-111,1.48);
  windowAt(-105,-153,167,130,215);
  folds(-74,-72,48,248,1,'veil');folds(-190,-116,37,248,1,'veil');
  R([-204,251,-72],[-13,251,-72],2,brass)
 }else if(key==='living'||key==='epilogue'||key==='family'){
  windowAt(-63,-153,208,140,224);
  for(let s of side)folds(-63+s*110,-129,115,260,-s,'drape');
  light(-206,172,-147);plant(-199,0,-100,1.6,true);
  for(let j=0;j<18;j++){
   let x=67+26*j,y=16*(j+1);
   B(x,y/2,-100,26,y,92,wood);B(x,y-2,-100,27,4,95,paper);
   R([x,y,-142],[x,y+85,-142],1.6,brass)
  }
  R([55,94,-142],[518,379,-142],4,tea);chandelier(-117,259,-106);
  if(key==='epilogue'||rain){
   plant(42,0,-91,1.41,true);
   for(let s of side)plant(s*249,0,-31,2.21,true)
  }
  B(-74,40,-115,188,70,41,green);B(-74,31,-87,198,32,57,sage);
  for(let j=-2;j<=2;j++)B(-74+j*36,68,-91,32,32,14,j%2?0xe5ad65:0xebe0c1,.25*j);
 }else if(key==='mirror'){
  B(0,141,-148,163,233,10,0x8eacb1);panel(0,141,-142,164,234,tea,10);panel(0,141,-140,152,222,brass,4);
  for(let s of side){light(s*118,157,-143);plant(s*157,0,-108,1.43)}
 }else if(key==='dining'){
  windowAt(-173,-152,123);light(51,170,-140);chandelier(11,232,-89);
  B(154,119,-151,112,237,11,tea);B(154,114,-144,96,228,5,0x282234);
  B(182,112,-136,44,224,11,wood);panel(182,112,-128,34,205,brass);
  E(-42,176,-148,28,28,5,brass);E(-42,176,-145,26,26,4,paper);
  for(let i=0;i<12;i++)E(-42+22*cos(i*PI/6),176+22*sin(i*PI/6),-141,1.1,1.7,1,tea,i*PI/6-PI/2);
  R([-42,176,-140],[-55,175,-140],1.2,tea);R([-42,176,-140],[-38,195,-140],.8,tea);
  B(-12,42,-126,174,84,52,wood);B(-12,86,-126,178,5,53,paper);plant(36,88,-118,.79,true);
  for(let i=-1;i<=1;i++){panel(-12+54*i,43,-99,49,72,brass);E(-12+54*i,58,-95,3,3,2,brass)}
 }else if(key==='kitchen'){
  B(0,92,-151,600,139,10,milk);
  for(let j=-6;j<=6;j++){
   let x=j*47;
   for(let y of [44,201]){
    if(y===201&&Math.abs(j)<2)continue;
    B(x,y,-129,46,85,50,green);panel(x,y,-103,38,73,sage);B(x,y===44?71:172,-99,14,3,3,brass)
   }
  }
  windowAt(0,-149,126,174,139);
  B(0,89,-124,608,6,67,paper);plant(-91,92,-119,.61);
  for(let i=0;i<4;i++){C(65+i*18,102,-113,7,20,sage);C(65+i*18,113,-113,8,3,brass)}
  C(-19,104,-108,14,23,tea);C(-19,116,-108,15,3,brass);C(-19,120,-108,4,6,tea);
 }else if(key==='bed'){
  windowAt(126,-152,113);folds(173,-117,32,249,-1,'veil');
  B(-46,60,-139,179,118,22,green);panel(-46,61,-126,170,104,brass);
  B(-46,28,-98,181,53,92,wood);B(-46,54,-98,184,12,95,paper);
  for(let s of side){E(-46+42*s,70,-101,39,18,17,milk,s*.12);light(-46+104*s,159,-133)}
 }else{
  for(let j=-2;j<=2;j++){
   let x=j*95;
   B(x,124,-147,91,248,14,tea);
   for(let h=39;h<248;h+=40){
    B(x,h,-133,94,4,31,oak);
    for(let i=0;i<9;i++){
     const a=16+17*random();
     B(x-34+i*8.3,h+2+a/2,-132,7.8,a,16,[wood,sage,0xa95940,0xc3a376,0x26434d][Math.floor(random()*5)]);
     B(x-34+i*8.3,h+8,-123,6,1.5,2,brass)
    }
   }
  }
  plant(151,0,-79,1.59);light(-100,160,-104);
 }
 batch(g);for(let {o} of parts)batch(o);
 if(wet){
  const data=new Float32Array(530*6);
  for(let i=0;i<data.length;i+=6){
   data[i]=870*random()-435;data[i+1]=440*random();data[i+2]=370*random()-106;
   data[i+3]=data[i]-2.25;data[i+4]=data[i+1]+16;data[i+5]=data[i+2]
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(data,3));
  rainLine=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xd7ebff,transparent:true,opacity:.36,depthWrite:false}));rainLine.userData.base=data.slice();root.add(rainLine)
 }
 let turn=0;
 function open(q=0){
  q=clamp(q);
  for(const {o,kind,s,x,z,w,leaf} of parts){
   if(kind==='door')o.rotation.y=s*q*1.44;
   if(kind==='gate')o.position.x=s*(174+174*q);
   if(kind==='drape')o.scale.x=1-.74*q;
   if(kind==='knob'){
    o.position.copy(leaf.localToWorld(v(s*(w-12),108,10)));root.worldToLocal(o.position);
    o.rotation.set(0,leaf.rotation.y,s*.55*turn,'YXZ')
   }
  }
 }
 function handle(q=0){turn=clamp(q);for(let {o,kind,s} of parts)if(kind==='knob')o.rotation.z=s*.55*turn}
 function tick(t){
  for(let i=0;i<curtains.length;i++)curtains[i].rotation.y=.028*sin(1.6*t+i);
  if(!rainLine)return;
  const pos=rainLine.geometry.attributes.position,base=rainLine.userData.base;
  for(let i=0;i<base.length;i+=6){
   const y=(base[i+1]+440-(t*(346+i%67))%440)%440,x=base[i]+(210-y)*.14;
   pos.array[i]=x;pos.array[i+1]=y;pos.array[i+3]=x-2.25;pos.array[i+4]=y+16
  }
  pos.needsUpdate=true
 }
 open(key==='epilogue'?0:1*(key==='living'||key==='family'));
 return {root,open,handle,tick,knob}
}
