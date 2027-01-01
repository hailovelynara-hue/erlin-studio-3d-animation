import {T,PI,sin,cos,group,mat,mesh,ball,rod,ring,path,box,loft,canvas,tube,gold} from './kit.js';
const goldFoil='#f8c268',ink='#1c2536',jade='#006b60',berry='#b03746',paper='#fffbf3',teal=0x225e61,cream=0xfff1cf,leather=0x6f392a,brass=0xd59836;

const designs={
 proxy:['PENGALIHAN HAK RUMAH','SURAT KUASA','Keperluan','AGUNAN BANK','Nilai pengajuan','Rp 1.500.000.000','Tanda tangan','________________','HALAMAN 02'],
};
const phoneIds=new Set(['record']);
function paint(w,h,f){
 return canvas(w,h,(g)=>{
  function rect(x,y,a,b,c,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,y,a,b,r);g.fill()}
  function ellipse(x,y,a,b,c,ang=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,ang,0,2*PI);g.fill()}
  function line(x,y,a,b,c,d){g.strokeStyle=c;g.lineWidth=d;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
  function txt(t,y,size,col=ink,x=w/2,m=w*.89,font='bold',family='Arial'){
   g.fillStyle=col;g.font=font+' '+size+'px '+family;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,m)
  }
  f({w,h,g,rect,ellipse,line,txt})
 })
}
function plane(p,t,w,h,z,x=0,y=0,back=false){
 let m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.1,side:T.FrontSide}),x,y,z);
 if(back)m.rotation.y=PI;
 return m
}
function doc(p,id){
 let data=designs[id];
 let tex=paint(768,1024,({w,h,g,txt,rect,line,ellipse})=>{
  const color=id==='eviction'||data===designs.reject?berry:id==='proxy'||id==='signed'?'#274175':jade;
  rect(0,0,w,h,id==='shm'?'#c7f2b8':id==='pawn'?'#ffe78c':paper);rect(0,0,w,96,color);rect(0,96,w,10,goldFoil);
  txt(data[0],50,40,'#fff');txt(data[1],181,62,color);
  line(44,242,724,242,color,3);
  txt(data[2],307,41);txt(data[3],380,56);
  rect(28,450,712,211,'#fbe5bc',10);
  txt(data[4],504,43);txt(data[5],593,68,berry);
  txt(data[6],730,44);txt(data[7],808,60,['signed','divorce','expansion','gift'].includes(id)?'#183b74':ink,w/2,666,['signed','divorce','expansion','gift'].includes(id)?'italic bold':'bold',['signed','divorce','expansion','gift'].includes(id)?'Georgia':'Arial');
  if(['signed','divorce','expansion','gift'].includes(id)){
   g.strokeStyle='#183b74';g.lineWidth=5;g.beginPath();g.moveTo(205,862);g.bezierCurveTo(570,711,190,909,552,841);if(id==='signed')g.lineTo(597,895);g.stroke()
  }
  line(44,911,724,911,color,3);txt(data[8],962,37,color)
 });
 if(id==='tornL'||id==='tornR'){
  const left=id==='tornL',edge=left?-10.5:10.5;
  const shape=new T.Shape();shape.moveTo(edge,14);shape.lineTo(edge,-14);
  for(let i=0;i<=32;i++)shape.lineTo(.54*sin(i*7.5),-14+i*.875);
  shape.closePath();const geo=new T.ShapeGeometry(shape),uv=geo.attributes.uv,pos=geo.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+pos.getX(i)/21,.5+pos.getY(i)/28);
  mesh(p,geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));return
 }
 box(p,id==='shm'?0x10744a:id==='pawn'?0xffd464:0xe9d6b4,0,0,0,21,28,.085);
 plane(p,tex,21,28,.05);
}
function phone(p,id){
 box(p,0x182036,0,0,0,8.5,16,.94,.44);
 box(p,0x293f51,0,0,-.47,8.21,15.74,.14,.06);
 box(p,0x151621,2.1,5.71,-.569,3.37,3.65,.16,.06);
 for(let [x,y] of [[1.48,6.52],[2.85,6.52],[1.48,4.96]]){
  ring(p,0x777887,x,y,-.68,.51,.084);ball(p,0x161527,x,y,-.66,.48,.48,.13);
  ball(p,0x5988a4,x+.12,y+.21,-.78,.11,.11,.04)
 }
 box(p,0xadb4be,4.28,2.2,0,.16,3,.3,.07);
 let map=paint(600,1140,h=>{
  let {g,rect,txt,line,ellipse}=h;
  let bg=g.createLinearGradient(0,0,300,1140);bg.addColorStop(0,'#104944');bg.addColorStop(1,'#151b32');
  rect(0,0,600,1140,bg,20);rect(214,13,172,35,'#111120',16);rect(194,1104,212,11,paper,5);
  function waveform(y){
   for(let i=0;i<32;i++){
    let h=18+Math.abs(cos(i*13.452)*sin(i*.271))*67;
    line(102+i*13,y-h,102+i*13,y+h,i<17?jade:'#98aeaf',7)
   }
  }

  {
   let rec=id==='record';
   txt(rec?'Perekam':'Ruang kerja',180,63,paper);txt(rec?'Merekam':'Memutar rekaman',308,48,goldFoil);
   rect(38,441,524,299,paper,25);waveform(591);ellipse(300,909,80,80,rec?berry:jade);
   if(rec)rect(265,874,70,70,paper,6);else txt('▶',912,69,paper,303)
  }
 });
 plane(p,map,7.99,15.45,.48);
}
function keys(p,id){
 ring(p,gold,0,0,0,2.3,.33);
 let key=group(p,id==='key'?0:-1.75,-1.9,-.2);
 key.rotation.z=id==='key'?0:-.49;
 ring(key,gold,0,-.6,0,1.83,.55);
 box(key,gold,0,-5.7,0,1.5,7.5,.68,.16);box(key,gold,0,-3.32,0,2.41,.64,.72,.09);
 box(key,0xc18832,-.34,-6,.35,.14,6.8,.04);
 for(let [y,w] of [[-8.86,1.45],[-7.3,.87],[-5.56,1.42]])box(key,gold,-.7-w/2,y,0,w,.86,.62,.06);
}
function porcelain(p,id){
 if(id==='tea'||id==='coffeeCup'){
  tube(p,cream,0,.42,0,3.7,.84);tube(p,cream,0,4.66,0,4.5,7.92,3.44);
  tube(p,id==='tea'?0x923f16:0x392018,0,8.64,0,4.11,.015);
  for(let [y,r,d] of [[7.6,4.41,.19],[8.78,4.38,.18],[1.4,3.53,.13]])ring(p,y===8.78?gold:teal,0,y,0,r,d).rotation.x=PI/2;
  ring(p,cream,4.81,5.12,0,2.22,.52).scale.y=1.22;
  return
 }
 if(id==='bowl'){
  loft(p,cream,[[0,5,5],[1,5.4,5.4],[3,8,8],[6,10,10],[7.8,11,11],[8,10.6,10.6],[6,9.47,9.47],[2,5,5],[1.33,.01,.01]]);
  ring(p,gold,0,7.8,0,10.8,.2).rotation.x=PI/2;
  ring(p,teal,0,6.2,0,10.28,.28).rotation.x=PI/2;
  return
 }
 tube(p,cream,0,.9,0,11,1.76,7.47);
 ring(p,teal,0,1.78,0,10.77,.17).rotation.x=PI/2;
 const t=paint(384,384,({ellipse,rect})=>{
  for(let i=0;i<12;i++){
   let x=192+161*cos(i*PI/6),y=192+161*sin(i*PI/6);
   for(let j=0;j<5;j++)ellipse(x+sin(j*1.257)*10,y+cos(j*1.257)*10,6,6,'#c04546');
   ellipse(x,y,6,6,'#f9b652');
  }
 });
 let s=plane(p,t,22,22,0,0,1.815);s.rotation.x=-PI/2;
 if(id==='emptyplate')return;
 loft(p,0xeac22c,[[1.77,5,4.89,-.66,-1],[3.3,4.58,4.38,-.66,-1],[5.5,3,2.83,-.66,-1],[5.83,.001,.001,-.66,-1]],32);
 for(let i=0;i<9;i++){
  let a=2*PI*i/9;ball(p,i<3?0x4f8a30:i<6?0x99301a:0x9e5128,5.73*cos(a),2.19,5.6*sin(a),1.97,1.06,1.88)
 }
 ball(p,cream,-4.76,2.88,3.03,2.59,1.12,1.95);ball(p,0xe48716,-4.6,3.68,3.03,1.09,.57,1.02);
 for(let i=0;i<7;i++)ball(p,i%2?0xc27b28:0x98472b,1.9*sin(9*i)-.7,5.57,1.2*cos(i*4)-.85,.61,.28,.31);
}

function furniture(p,id){
 const coffee=id==='coffee',w=coffee?124:184,h=coffee?46:76,d=coffee?64:78;
 if(id==='table'){
  box(p,0xe7dace,0,h-2,0,w,4,d,1.2);
  const tex=paint(1024,434,({g,rect})=>{
   rect(0,0,1024,434,'#f5eee3');
   for(let i=0;i<31;i++){
    g.beginPath();g.moveTo(i*61-240,-3);
    for(let j=0;j<84;j++)g.lineTo(i*61-240+j*1.8+24*cos(.2*i+j*.14)+11*cos(i*11+j*.41)+sin(i*j)*5,j*6);
    g.strokeStyle=i%4?'#bead9d36':'#d1a37244';g.lineWidth=i%3?.8:2.1;g.stroke()
   }
  });plane(p,tex,w-1,h===76?d-1:d,0,0,h+.012).rotation.x=-PI/2;
 }else{
  box(p,mat(0xb3e2df,{transparent:true,opacity:.39,roughness:.14}),0,h-1.3,0,w,2.6,d,1);
  for(let s of [-1,1])box(p,gold,0,h-2,s*(d/2-1),w,2,2,.5);
 }
 for(let s of [-1,1]){
  box(p,gold,s*(w/2-11),h-5,0,6,3,d-6,.6);
  box(p,0x352231,s*(w/2-11),2,0,7,4,d-6,.6);
  for(let z of [-1,1]){
   box(p,0x392330,s*(w/2-11),h/2-2,z*(d/2-9),6,h-5,6,1);
   box(p,gold,s*(w/2-11),9,z*(d/2-9),6.3,8,6.3,.55);
   box(p,gold,0,h-5,z*(d/2-9),w-18,1.9,1.9,.4)
  }
 }
}
function shirt(p,c){
 box(p,c,0,2.52,0,31,5,19,2.35);
 for(let s of [-1,1])box(p,c,s*11,4,0,7,3,19,1.4).rotation.y=-s*.15;
 box(p,c,0,4.9,0,2,.56,18,.23);
 for(let z of [-4,0,4])ball(p,cream,0,5.18,z,.51,.21,.51);
}
function chain(p,tip=false){
 const n=tip?12:36;
 for(let i=0;i<=n;i++){
  let a=i/n*PI,loop=ring(p,gold,tip?8-2*sin(a*.87):10*cos(a),tip?24-i*.92:-15*sin(a),tip?7.89:.5*sin(a),.57,.2);
  loop.rotation.order='ZXY';loop.rotation.z=tip?1.43:Math.atan2(1.5*cos(a),sin(a));loop.rotation.x=i%2?.77:-.44;loop.scale.x=1.43;
 }
 if(!tip){
  ring(p,gold,0,-17.36,.45,2.1,.42);
  for(let i=0;i<8;i++)ball(p,gold,1.42*cos(i*.785),-17.36+1.42*sin(i*.785),.5,.68);
  ball(p,0xb7304e,0,-17.34,.7,1.19,1.36,.75);
 }
}
function breakage(p,id){
 for(let i=0;i<(id==='shard'?1:13);i++){
  const a=i*2.4,r=i?6+(i*37%9):0;
  let m=group(p,cos(a)*r,.39,sin(a)*r*.79);m.rotation.y=a;
  let shape=new T.Shape();shape.moveTo(-4,1);shape.lineTo(.7,2.4);shape.lineTo(4,-1.3);shape.lineTo(.4,-2.7);shape.closePath();
  mesh(m,new T.ExtrudeGeometry(shape,{depth:.4,bevelThickness:.04,bevelSize:.07,bevelSegments:1}),cream).rotation.x=-PI/2;
  rod(m,i%2?gold:teal,[-3.5,.45,-1],[.5,.45,-2.2],.21);
  m.scale.setScalar(i===0?1:.47+.47*(i%4)/3);
 }
}
function fruit(p){
 tube(p,0xe6866b,0,5.1,0,4.5,10,3.21);tube(p,0xc2dae2,0,.34,0,3.46,.67);
 for(let i=0;i<9;i++)ball(p,[0xee494e,0xffb32e,0xadd167,cream][i%4],sin(i*2.41)*i*.44,10+.8*cos(i),cos(i*2.41)*i*.44,1.45,1.1,1.42);
 ring(p,gold,0,10,0,4.47,.18).rotation.x=PI/2;
 rod(p,cream,[1,9,1],[3.5,14,0],.26)
}
function small(p,id){
 if(id==='pen'){
  tube(p,0x22324a,0,7.2,0,.69,11.93);tube(p,gold,0,.7,0,.68,1.4,.09);
  tube(p,gold,0,13.54,0,.59,.92);tube(p,gold,0,8.97,0,.73,.42);box(p,gold,.72,11.25,0,.31,3.25,.26,.13)
 }else if(id==='folder'||id==='blackfolder'){
  box(p,id==='folder'?0x8a292a:0x191926,0,.18,0,26,.36,34,.15);box(p,cream,0,.69,0,25,.61,33,.13);box(p,id==='folder'?0xb94537:0x212232,0,1.21,0,26,.38,34,.15);
  box(p,gold,0,1.42,-7,17,.04,4.16)
 }else if(id==='envelope'){
  box(p,0xffc02e,0,.18,0,22,.36,11,.16);
  for(let s of [-1,1])rod(p,0xad6736,[s*10.77,.39,-5.2],[0,.39,1.61],.062)

 }else if(['bag','pink','pinkchain'].includes(id)){
  let c=id==='bag'?leather:0xef7199;
  box(p,c,0,11.5,0,31,23,13,3.2);
  box(p,id==='bag'?0x8f4231:0xff9fb0,0,15.5,6.4,30,13,1.76,.86);
  for(let z of [-3.7,3.7])path(p,c,[[-10,22,z],[-8,33,z],[0,37,z],[8,33,z],[10,22,z]],1);
  box(p,gold,0,10.44,7.69,5.61,4,1,.38);
  box(p,0x3b1a27,0,22.83,0,24,.4,3.75,.19);
  if(id==='pinkchain')chain(p,true);
 }else if(id==='suitcase'){
  box(p,0x1b4b50,0,22,0,60,37,23,4);
  box(p,0x10282e,0,22,0,60.51,37.51,1.28,.45);
  for(let s of [-1,1]){
   for(let x of [7,14,21])box(p,0x2d6366,x*s,22,11.47,3,27,.89,.4);
   for(let z of [-6,6])ball(p,0x27272b,24*s,3,z,2.4,3,2.89)
  }
  path(p,leather,[[-9,39,0],[-8,43,0],[8,43,0],[9,39,0]],1.35)

  for(let s of [-1,1])rod(p,0xafa89e,[8*s,36,-6],[8*s,78,-6],1);
  box(p,0x132736,0,78,-6,20,3.8,3.4,1.6);
 }else if(id==='open'){
  box(p,teal,0,6,3,60,12,39,3.6);
  box(p,0x1e2c37,0,12,3,56,1.4,35,.65);
  box(p,teal,0,22,-18,60,43,10,3.6);
  box(p,0x293c4a,0,23,-13,56,37,2,.8);
  for(let s of [-1,1]){
   box(p,0x14212c,0,22,-11.86,3,35,.72).rotation.z=s*.79;
   let a=group(p,s*13,10,2);a.rotation.y=s*.44;shirt(a,s===1?0xd0a6a7:0x407a82);
  }
  shirt(group(p,2,15,7),cream)
 }else if(id==='cloth'||id==='clothes'){
  shirt(p,0xc87c8f);
  if(id==='clothes')for(let s of [-1,1]){
    let a=group(p,s*26,.2,12*s);a.rotation.y=s*.95;shirt(a,s>0?cream:teal)
  }
 }else if(id==='broom'){
  tube(p,leather,0,76,0,1.48,118);
  box(p,teal,0,18,0,20,5,5,2);
  for(let i=-6;i<=6;i++)rod(p,0xb7854e,[i*2.34,1,0],[i*1.42,17,0],1.48,.95);
 }else if(id==='dustpan'){
  box(p,teal,0,.55,4,24,1,21,.48);
  for(let s of [-1,1])box(p,teal,s*11.57,2.35,4,1,4.7,21,.43);
  box(p,teal,0,2.8,-6,24,5.6,1,.42);rod(p,teal,[0,3,-6],[0,7,-21],1.6);
  let a=group(p,0,1.12,3);a.scale.setScalar(.56);breakage(a,'shards')
 }else if(id==='napkin'||id==='tissue'){
  let a=id==='napkin'?20:10;
  for(let i=0;i<3;i++)box(p,cream,0,.36+i*.52,0,a,.72,a*.66,.3).rotation.y=i*.07;
  box(p,id==='napkin'?gold:teal,0,1.81,0,2,.26,a*.69)
 }else if(id==='book'||id==='wallet'){
  const book=id==='book',c=book?teal:leather,w=book?13:14,d=book?18:9;
  box(p,c,0,1.15,0,w,2.3,d,.84);box(p,book?cream:brass,.5,1.18,0,w-.7,1.12,d-.7,.41);
  box(p,gold,0,2.36,0,6,.17,1.2)
 }else if(id==='box'){
  box(p,0x682439,0,2.5,0,17,5,12,1);box(p,0x381530,0,5,0,15,.56,10,.21);
  box(p,0x682439,0,8,-5,17,10,2,1);box(p,gold,0,3,6,4,2,.5,.22)
 }else if(id==='necklace')chain(p);
 else if(id==='ring'||id==='diamond'){
  ring(p,gold,0,0,0,1.15,.27);
  if(id==='diamond')mesh(p,new T.OctahedronGeometry(.76),0xb9e6f7,0,1.57,0)
 }else if(id==='tray'){
  box(p,leather,0,.88,0,44,1.76,26,.82);
  for(let s of [-1,1])box(p,gold,0,1.7,s*12.6,44,1.8,.89,.42);
  for(let x of [-13,0,13])fruit(group(p,x,1.8,0))
 }else if(id==='fruit')fruit(p);
 else if(id==='glassCup')tube(p,0xb6d4d5,0,6,0,4.4,12,3.76);
 else if(id==='shard'||id==='shards')breakage(p,id);
 else if(id==='spill'){
  ball(p,0xae5520,0,.09,0,11,.15,6);
  for(let i=0;i<17;i++)ball(p,0xb56025,16*cos(i*4.77),.09,8*sin(i*3.69),.44+i*.1,.14,.51+i*.11)
 }else if(id==='drop')ball(p,0x8b152e,0,.4,0,.48,.78,.56);

 else if(id==='vase'||id==='pot'){
  loft(p,id==='vase'?teal:cream,[[0,6,6],[2,6,6],[8,9,9],[14,5,5],[18,4,4],[19,4.5,4.5]]);
  ring(p,gold,0,19,0,4.6,.29).rotation.x=PI/2;
  if(id==='pot'){
   ball(p,cream,0,19,0,4.62,1.7,4.62);ball(p,gold,0,21,0,1.2);
   ring(p,cream,8,10,0,4.3,.86);rod(p,cream,[-7,9,0],[-15,17,0],3,1.5)
  }else for(let i=0;i<7;i++){
   let x=8*cos(i*2.4),z=8*sin(i*2.4),y=29+5*sin(i*4.6);
   rod(p,0x35835d,[0,14,0],[x,y,z],.21);
   for(let j=0;j<5;j++)ball(p,i%2?0xcb5262:cream,x+1.6*cos(j*1.26),y,z+1.6*sin(j*1.26),1.9,2.7,1.8)
  }
 }else if(id==='speaker'){
  box(p,0x121c2b,0,4,0,14,8,6,2);
  for(let s of [-1,1]){ring(p,0x999ea2,s*3.52,4,3,2.57,.2);ball(p,0x293141,s*3.52,4,3,2.36,2.36,.28)}
  ball(p,0x71e3ea,0,6,3,.33)
 }else if(id==='cushion'){
  box(p,0x942f49,0,17,0,37,34,12,5.85);
  for(let s of [-1,1])box(p,gold,s*12,17,6,.52,29,.3)
 }else if(id==='umbrella'){
  tube(p,0x303344,0,40,0,.81,80);tube(p,leather,0,9,0,1.7,18);
  loft(p,0x26314c,[[58,53,53],[70,36,36],[78,14,14],[80,.1,.1]],24);
  for(let i=0;i<8;i++){
   let a=i*PI/4;path(p,0x576487,[[0,80,0],[14*sin(a),78,14*cos(a)],[36*sin(a),70,36*cos(a)],[53*sin(a),58,53*cos(a)]],.27)
  }
 }else if(id==='curtain'){
  for(let i=-4;i<=4;i++)box(p,i%2?0x993e43:0x782b37,i*7,114,i%2?0:4,9,228,5,2.44)
 }else throw new Error('Unknown prop '+id)
}
const cache=new Map();
export function makeProp(key){
 if(cache.has(key))return cache.get(key).clone();
 const p=new T.Group();p.name=key;
 if(key==='key')keys(p,key);
 else if(phoneIds.has(key))phone(p,key);
 else if(designs[key])doc(p,key);
 else if(['tea','plate','bowl','emptyplate','coffeeCup'].includes(key))porcelain(p,key);
 else if(['table','glass','coffee'].includes(key))furniture(p,key);
 else small(p,key);
 cache.set(key,p);return p.clone()
}
