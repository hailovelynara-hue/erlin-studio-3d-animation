import {T,PI,v,group,clamp,mix,soft,box,sin,cos,G} from './kit.js';
import {makeRoom} from './rooms.js';
import {makeProp} from './props.js';
import {makeActor} from './cast.js';
import {overlay} from './overlay.js';
import script from './episodes.js';
const down=v(0,-1,0),E=x=>clamp(x)**2*(3-2*clamp(x)),yaw={L:.31,M:-.4,K:-.45,A:.4,W:-.4,R:-.46,S:-.39,Y:.42,T:.39};
export function createFilm(canvas,d){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.autoClear=false;renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,9/16,.8,2200),hud=overlay(d);
 const sky=new T.HemisphereLight(0xfff5f0,0xffc8c3,1.48);scene.add(sky);
 function sun(x,y,z,c,k){let m=new T.DirectionalLight(c,k);m.position.set(x,y,z);scene.add(m);return m}
 const key=sun(-100,180,160,0xffe2bd,2.22),rim=sun(110,160,-110,0xffc678,3.25),fill=sun(140,90,160,0xb5dfff,.68);
 scene.background=new T.Color(0xffedce);
 const sets={},people={},items={},chairs={};
 const backScene=new T.Scene(),bg=new T.WebGLRenderTarget(400,712,{samples:1});
 const backLights=[sky,key,rim,fill].map(l=>{const k=l.clone();backScene.add(k);return k});
 let focalZ=0,focalWidth=80;
 let lastRoom='',lastCast='';
 function loadRoom(id,period){
  let keyName=id+'/'+period;
  if(!sets[keyName]){
   let root=group(scene);sets[keyName]={root,state:makeRoom(root,id,period)||{}};
  }
  if(keyName!==lastRoom){
   for(let k in sets)sets[k].root.visible=k===keyName;
   let night=period==='night',warm=period==='sunset',rain=period==='rain';
   sky.intensity=night?.99:1.48;sky.color.set(night?0xabbafc:rain?0xc1deff:0xfff5f0);
   key.intensity=night?1.83:2.22;key.color.set(night?0xffbc84:rain?0xffecd6:warm?0xffce98:0xffe2bd);
   rim.color.set(night?0x80c9ff:rain?0xa4d7ff:0xffc678);rim.intensity=night?1.82:3.06;
   fill.intensity=night?.47:.68;scene.background.set(night?0x17162c:0xffedce);
   lastRoom=keyName;
  }
  return sets[keyName].state
 }
 function draw(frame){
  const clock=frame/30,t=Math.min(clock,d.close),c=d.cues;
  const line=d.lines.find(x=>clock>=x.words[0][0]&&clock<x.end);
  const n=Math.max(1,Math.min(c.length-1,c.findLastIndex(x=>t>=x)+1)),dt=t-c[n-1],frac=clamp(dt/(c[n]-c[n-1]));
  const at=(i,p=0)=>mix(c[i-1],c[i],p),S=(a,b)=>E((t-a)/(b-a)),H=(a,b)=>G((t-a)/b),W=(a,b,k,l)=>S(a,b)-S(k,l),Q=(i,x=.05,y=.84)=>S(at(i,x),at(i,y));
  const speaker=line?.mode==='talk'?line.role:'',j=Math.floor(t*50);
  const amp=clamp(((d.volume[j]||0)*.62+(d.volume[j+1]||0)*.38-8)/53);
  for(let k in items)items[k].visible=false;
  for(let k in people)people[k].root.visible=people[k].shadow.visible=false;
  for(let k in chairs)chairs[k].visible=false;
  function place(name,x,y,z,ry=0,rx=0,rz=0,scale=1){
   if(!items[name]){let m=makeProp(name.split(':')[0]);if(!m)throw Error('Unknown prop '+name);scene.add(m);items[name]=m}
   let o=items[name];o.visible=true;o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.setScalar(scale);return o
  }
  function actor(id,x,z,ang=yaw[id],mood='normal',o={}){
   const variant='';
   if(!people[id]||people[id].lookVariant!==variant){
    const a=makeActor(id,variant);a.lookVariant=variant;people[id]=a;scene.add(a.root);a.shadow=soft(scene,0,.35,0,69,41,.61)
   }
   const a=people[id],off='LKRMASWYT'.indexOf(id)*.758+.9,sw=sin(t*1.61+off),breath=sin(t*2.44+off),talk=id===speaker,syll=talk?amp:0;
   const step=(o.walk||0)*sin(t*9+off),sit=o.sit||0,em=['shock','angry'].includes(mood),focus=o.focus??0;
   const pulse=sin(t*3.1+off),nod=sin(t*6.28+off),look=(o.look??Math.sign(ang))*.19;
   a.root.visible=true;a.root.position.set(x,(o.y||0)-sit*32+Math.abs(step)*1.65,z);
   a.root.rotation.y=ang;a.shadow.visible=true;a.shadow.position.set(x,.34,z);
   a.body.position.y=88+breath*.36;
   a.body.rotation.set((o.lean||0)+.017*breath+.033*syll,.036*sw+(o.twist||0),.018*sw+.026*step);
   a.head.rotation.set((o.nod??(mood==='sad'||mood==='cry'?.14:0))+.043*pulse+.045*syll*nod+.34*focus,
    (o.head??look)+.041*sw+.018*nod,(o.tilt??(mood==='worried'?.079:0))+.034*breath,'YXZ');
   const blink=clamp((cos(t*(1.88+off*.077)+off*3.2)-.975)*44);
   a.face({mood,blink,open:syll*(.57+.29*sin(30*t)+.12*sin(13*t)),gaze:clamp(.52*(o.look??Math.sign(ang))+.08*sw,-1,1)});
   for(let [side,sign]of [['l',1],['r',-1]]){
    let {upper,elbow,hand}=a.arms[side],{hip,knee}=a.legs[side];
    hip.rotation.set(.42*sign*step-sit*1.51,0,.04*sign);knee.rotation.x=1.51*sit+.46*Math.max(0,-sign*step);
    let gest=(ang*sign>=0&&talk)?(.48+.33*pulse+.12*breath)*(em?1.25:1):0;
    upper.rotation.set(-.08-.045*sw-.35*step*sign-.26*gest,.02*sign,sign*(.142+.031*breath+gest*.17),'YXZ');
    elbow.rotation.set(-.22-.08*breath-1.22*gest-.87*sit,-.36*sign,0,'YXZ');
    hand.rotation.set(-.055+.074*sw,sign*.67,0);
   }
   if(sit>.04){
    if(!chairs[id]){let g=chairs[id]=group(scene);box(g,0x914e32,0,44,0,46,6,44,2);box(g,0x874828,0,70,-20,45,60,4,2);
      for(let i of [-18,18])for(let z of [-16,16])box(g,0x743924,i,21,z,4,42,4)}
    let g=chairs[id];g.visible=true;g.position.set(x,0,z);g.rotation.y=ang;
   }
   return a
  }
  function hand(id,side){return people[id].arms[side].hand.localToWorld(v(0,-6.8,1.28))}
  function reach(id,side,target,amount=1){
   const a=people[id],{upper,elbow,hand:wr}=a.arms[side],sign=side==='l'?1:-1;
   const goal=hand(id,side).lerp(v(...target),amount);
   let b=a.body.worldToLocal(goal).sub(upper.position);
   const length=clamp(b.length(),9,57.82),u=b.normalize();
   const pole=v(.51*sign,-1,-.48);pole.addScaledVector(u,-pole.dot(u)).normalize();
   const proj=(26*26-31.8*31.8+length*length)/(2*length);
   const bend=u.clone().multiplyScalar(proj).addScaledVector(pole,Math.sqrt(Math.max(0,676-proj*proj)));
   let q1=new T.Quaternion().setFromUnitVectors(down,bend.clone().normalize());
   let q2=new T.Quaternion().setFromUnitVectors(down,u.multiplyScalar(length).sub(bend).normalize());
   upper.quaternion.copy(q1);elbow.quaternion.copy(q1.invert().multiply(q2));wr.rotation.set(0,sign*.49,0);
   return hand(id,side)
  }
  function hold(id,side,k,ox=0,oy=0,oz=2,ry=0,rx=0,rz=0,scale=1){
    let p=hand(id,side);return place(k,p.x+ox,p.y+oy,p.z+oz,ry,rx,rz,scale)
  }
  function use(id,side,k,opts={}){
   const a=people[id],s=side==='l'?1:-1;
   let p=a.body.localToWorld(v(opts.x??s*11,opts.y??38,opts.z??35));
   reach(id,side,p.toArray(),opts.amount??1);
   return hold(id,side,k,-s*(opts.inset??2),opts.dy??4,opts.dz??3,opts.ry??a.root.rotation.y*.4,opts.rx??-.18,opts.rz??-.06*s,opts.scale??1)
  }
  function aim(x,y,z,w=65,ang=0,high=.035){
    focalZ=z;focalWidth=w;
    let dist=w/(2*Math.tan(cam.fov*PI/360)*cam.aspect);
    let yaw=ang+.008*sin(.9*t);cam.position.set(x+dist*sin(yaw)*cos(high),y+dist*sin(high),z+dist*cos(yaw)*cos(high));
    cam.lookAt(x,y+.33*sin(t*1.54),z)
  }
  function shot(target,w,ang,high,dy,dx=0){
    if(Array.isArray(target))return aim(target[0]+dx,target[1]+(dy||0),target[2],w,ang,high);
    if(target[0]==='#'){
      let a=items[target.slice(1)];if(!a?.visible)throw Error('Missing '+target+' ep'+d.ep+' t'+t);
      let p=a.position;return aim(p.x+dx,p.y+(dy||0),p.z,w||27,ang??a.rotation.y,high??-a.rotation.x)
    }
    const a=people[target];if(!a?.root.visible)throw Error('Missing actor '+target+' ep'+d.ep+' t'+t);
    let p=a.head.localToWorld(v(0,0,1));return aim(p.x+dx,p.y+(dy??-10),p.z,w||50,ang??a.root.rotation.y*.79,high)
  }
  function cuts(arr){
    const seq=arr.map(([i,...args])=>[i===0?0:at(Math.floor(i),i%1),...args]);
    let j=Math.max(0,seq.findLastIndex(a=>t>=a[0]));
    let [s,id,w=56,ang,high,dy,dx,zoom=.09]=seq[j];
    let k=S(s,seq[j+1]?.[0]||s+4);
    shot(id,w*(1-zoom*k),ang==null?undefined:ang+.034*(k-.5),high,dy,dx);
  }
  function table(x=0,z=47){return place('table',x,0,z)}
  function page(id,x,z=45,ry=0,y=76.7){return place(id,x,y,z,ry,-PI/2)}
  function set(list){
    const chosen=list.findLast(([i])=>n>=i)||list[0];
    const [i,key,period,label,action]=chosen,room=loadRoom(key,period);
    if(room.tick)room.tick(t); action({...api,room,from:at(i),local:t-at(i)});
    return clock-(i===1?0:at(i))<3.25?label:''
  }
  const api={t,n,clock,c,frac,dt,at,Q,S,W,H,actor,people,items,hand,hold,place,reach,use,aim,shot,cuts,table,page,set,ep:d.ep,speaker};
  let label=script(api);
  if(focalZ<=-114){
    for(const p of Object.values(people))if(p.root.position.z>focalZ+55)p.root.visible=p.shadow.visible=false;
    for(const o of Object.values(items))if(o.position.z>focalZ+55)o.visible=false;
    for(const o of Object.values(chairs))o.visible=false;
  }
  if(focalZ>-81&&focalWidth<89){
    const room=sets[lastRoom].root,before=scene.background;
    backScene.background=before;backScene.add(room);
    [sky,key,rim,fill].forEach((l,i)=>{backLights[i].color.copy(l.color);backLights[i].intensity=l.intensity});
    renderer.setRenderTarget(bg);renderer.clear();renderer.render(backScene,cam);
    renderer.setRenderTarget(null);scene.background=bg.texture;
    renderer.clear();renderer.render(scene,cam);scene.background=before;scene.add(room)
  }else{renderer.clear();renderer.render(scene,cam)}
  hud.draw(renderer,clock,line,label||'');
 }
 return {draw,dispose(){bg.dispose();scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material?.map?.dispose();o.material.dispose()}});renderer.dispose()}};
}
