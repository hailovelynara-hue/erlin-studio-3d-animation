import * as T from 'three';
import {interpolate} from 'remotion';
const tint={Laras:'#a2e6ff','Bu Kartini':'#ffbec6',Rendra:'#c0cfff',Mila:'#ffaede','Pak Arman':'#b6efde','Pak Wijaya':'#ffdaa7',Siska:'#e6caff','Ibu Arisan 1':'#b1e7ba','Ibu Arisan 2':'#ffcf98'};
const caps={left:'clamp',right:'clamp',extrapolateLeft:'clamp',extrapolateRight:'clamp'};
export function overlay(data){
 const cv=document.createElement('canvas');cv.width=720;cv.height=1280;
 const ctx=cv.getContext('2d');
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 map.minFilter=T.LinearFilter;map.generateMipmaps=false;
 const hud=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const hudMat=new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false});
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),hudMat);plane.position.z=-1;hud.add(plane);
 const font=(sz,b=800,f='Trebuchet MS')=>ctx.font=b+' '+sz+'px "'+f+'",Arial,sans-serif';
 const print=(s,x,y,col,max=660,align='center')=>{ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(s,x,y,max)};
 const rect=(x,y,w,h,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()};
 const wash=ctx.createLinearGradient(0,0,0,1280);
 for(let [l,c] of [[0,'#100e244e'],[.21,'#0f142100'],[.57,'#17102a00'],[.95,'#0f0a2035']])wash.addColorStop(l,c);
 const split=(list,max)=>{
    const strings=list.map(a=>a[1]);
    if(ctx.measureText(strings.join(' ')).width<max)return [list];
    let score=Infinity,p=0;
    for(let j=1;j<strings.length;j++){
      let test=Math.max(ctx.measureText(strings.slice(0,j).join(' ')).width,ctx.measureText(strings.slice(j).join(' ')).width);
      if(test<score){score=test;p=j}
    }
    return [list.slice(0,p),list.slice(p)]
 };
 let last='';
 const fin=false, number=String(data.ep).padStart(2,'0');
 function paint(t,line,location){
  const active=line?.words.filter(w=>w[0]<=t).length-1;
  const closing=t>=data.close;
  const key=closing?'end'+Math.min(18,Math.floor((t-data.close)*30)):[location,line?.words[0][0],active].join('_');
  if(last===key)return;
  last=key;ctx.clearRect(0,0,720,1280);ctx.fillStyle=wash;ctx.fillRect(0,0,720,1280);
  if(closing){
    const pct=interpolate(t-data.close,[0,.55],[0,1],caps);
    ctx.globalAlpha=pct;
    const g=ctx.createLinearGradient(0,0,0,1280);
    g.addColorStop(0,fin?'#5e351c35':'#1b16365a');g.addColorStop(.7,fin?'#38200cf4':'#09262af5');g.addColorStop(1,'#06171bfc');
    ctx.fillStyle=g;ctx.fillRect(0,0,720,1280);
    const y=770+(1-pct)*22;
    rect(315,y-55,90,5,2,'#ffcb75');font(26);print(fin?'RUMAH YANG SALAH PEMILIK':'B E R S A M B U N G',360,y,'#ffda91');
    font(fin?88:56,800,'Georgia');print(fin?'TAMAT':'Episode '+(data.ep+1),360,y+78,'#fff8ee');
    if(!fin){
      font(35);const lines=split(data.after.split(' ').map(w=>[0,w]),592);
      lines.forEach((l,i)=>print(l.map(a=>a[1]).join(' '),360,y+164+46*i,'#f7eddf',624));
    }
    ctx.globalAlpha=1;map.needsUpdate=true;return;
  }
  font(23);
  const name=number+'   /   '+data.title;
  const pw=Math.min(645,Math.max(358,ctx.measureText(name).width+55));
  rect(36,56,pw,85,18,'#1c1b29e3');rect(51,71,5,54,3,'#ffb452');
  font(20,900);print('RUMAH YANG SALAH PEMILIK',71,83,'#ffca7e',pw-50,'left');
  font(23);print(name,71,115,'#fffaf5',pw-50,'left');
  if(location){
    font(21,700);let w=Math.min(620,ctx.measureText(location).width+40);rect(36,154,w,43,14,'#112331dd');print(location,55,176,'#cbeeea',w-34,'left');
  }
  if(line){
     const accent=tint[line.who]||'#fff1c1';
     let who=line.who.toUpperCase()+(line.mode==='vo'?'  ·  NARASI':line.mode==='tape'?'  ·  REKAMAN':line.mode==='phone'?'  ·  TELEPON':'');
     font(43);const rows=split(line.words,605);
     const widest=Math.max(...rows.map(r=>ctx.measureText(r.map(w=>w[1]).join(' ')).width));
     const size=Math.min(43,Math.floor(43*605/widest));
     const w=Math.min(663,widest+52);
     const y=954-(rows.length-1)*24;
     rect(360-w/2,y-39,w,75+(rows.length-1)*52,22,'#191526dc');
     font(20,900);const badge=ctx.measureText(who).width+34;
     rect(360-badge/2,y-65,badge,36,13,accent);
     print(who,360,y-46,'#201a31');
     font(size);
     rows.forEach((row,i)=>{
       let x=360-ctx.measureText(row.map(w=>w[1]).join(' ')).width/2;
       row.forEach(word=>{print(word[1],x,y+i*52+4,line.words[active]===word?accent:'#ffffff',614,'left');x+=ctx.measureText(word[1]+' ').width;});
     });
  }
  map.needsUpdate=true;
 }
 return {draw(renderer,t,line,label){paint(t,line,label);renderer.render(hud,cam)}};
}
