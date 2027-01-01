import {PI,sin,cos,mix,v} from './kit.js';
export default function start(o){
 return o.set([[1,'porch','rain','Diusir di depan tamu',out],[4,'dining','day','Dua minggu sebelumnya   •   Pagi',dish],[8,'hall','day','Di balik tirai',hide],[9,'study','day','Ruang kerja',talk],[11,'hall','day','',caught]]);
}
function out({actor,place,t,n,at,Q,W,S,H,cuts,reach}){
 const hit=S(.04,.62),shock=H(.65,.28),pt=Q(1,.02,.17)-Q(1,.36,.53)+Q(1,.71,.79)-Q(2,.04,.24);
 const push=Q(2,.13,.52),turn=Q(3,.06,.25)-Q(3,.34,.52);
 actor('L',-35,7,.4,n===1?'worried':n===2?'sad':'normal',{tilt:.032,head:.15-.94*turn,look:1-2*turn,focus:.81*(1-Q(1,.22,.38))+.53*(Q(3,.5,.67)-Q(3,.68,.8)),lean:-.1*shock});
 actor('K',29,-6,-.52,'angry',{lean:.09*pt,head:-.17,tilt:-.07});
 reach('K','r',[-16+2*sin(4*t),139+4*sin(t*2),19],pt);
 actor('R',91-16*push,-22+16*push,-.61,n===3?'flat':'angry',{walk:sin(push*PI),lean:.06*push});
 reach('R','r',[24,137,20],Q(2,.38,.53)-Q(2,.84,.97));
 actor('W',-145,-24,.66,'worried',{tilt:.04});
 actor('S',-93,-22,.53,'flat',{head:.12,tilt:.09});
 const q=S(.55,1.19);
 place('open',-6,54*(1-hit*hit)+2.3*shock,54,-.23,.24*(1-hit),.19*(1-hit));
 place('clothes',-13-15*q,4+21*(1-q)+12*sin(q*PI),55+31*q,.24);
 place('cloth',3+27*q,25*(1-q)+18*sin(q*PI),61+18*q,-.52,.31*(1-q));
 cuts([[0,[-6,29,62],94,-.11,.33],[1.036,'K',52,-.34],[1.18,[-5,112,6],128,.01,.06],[1.33,'L',49,.29],[1.5,'K',46,-.4],[1.65,'S',51,.4],[1.79,'K',63,-.26],[1.92,'L',45,.18,.03,-5],
 [2,'R',51,-.35],[2.25,[53,125,-14],117,.01,.04],[2.48,'L',54,.33],[2.69,'R',49,-.28],[2.9,[22,113,-6],189,0,.12],
 [3,'L',53,.26],[3.115,[-119,128,-24],110,.04,.08],[3.23,'S',47,.31],[3.33,'L',47,.03],[3.46,[-12,34,57],91,-.12,.26],[3.575,'R',49,-.32],[3.685,'K',47,-.36],[3.77,'L',44,.25,.04,-5,1,.15],[3.92,[-1,111,-42],224,-.02,.05]]);
}
function squat(a,q){
 let angle=1.18*q;
 a.root.position.y-=82*(1-cos(angle));
 for(const [side,s] of [['l',1],['r',-1]]){
  const {hip,knee}=a.legs[side];hip.rotation.set(-angle,s*.16*q,s*.042);knee.rotation.x=angle*2;
 }
}
function dish({actor,n,t,at,Q,H,W,S,place,table,cuts,reach,hold}){
 const toss=S(at(4),at(4)+.35),fall=S(at(4)+.34,at(4)+.73),bounce=H(at(4)+.73,.17);
 const q=Q(6,.45,.91),away=Q(7,.7,.98);
 const top=table(5,57);if((t>=at(4,.032)&&t<at(4,.104))||(t>=at(6,.83)&&t<at(7)))top.visible=false;place('tea',34,76,43);place('tea:2',72,76,41);place('emptyplate',67,76,70);
 actor('K',25,0,-.55,'angry',{lean:.13*(1-toss)+.06,head:-.11+.84*away,focus:.58*(1-Q(4,.09,.23))});
 actor('R',-14-50*away,-60,-.43-.94*away,'angry',{walk:sin(PI*away),focus:.62*q,lean:.05});
 actor('M',86,0,-.55,n===5?'smile':'flat',{sit:1,head:-.2});
 const laras=actor('L',-56,1,.49,'sad',{lean:.09+.29*q,focus:.64*Q(4,.03,.24)-.62*Q(4,.45,.64)+.65*q-.68*Q(7,.53,.82),nod:.12-.58*Q(7,.54,.77),head:.16});
 const x=4-45*toss-24*fall,z=26+4*toss-18*fall;
 reach('K','r',[x+6,107-25*toss,26],1-toss);
 reach('K','l',[47,116,22],Q(4,.1,.24)-Q(4,.38,.59));
 if(fall<1)place('plate',x,102-25*toss-76*fall*fall,z,.22,toss*1.26,toss*.3+fall*2.4);
 else{
  place('shards',-69,1,11,.09);place('spill',-65,.51,11,-.4);place('shard',-60,.8+4*bounce,15);
 }
 if(q>.005){
  squat(laras,q);
  reach('L','r',[-65,5,16],q);
 }
 if(n<7)place('napkin',-5,76,65,.42);
 else{
  let p=Q(7,.05,.29);
  place('napkin',-12+13*p,96-19*p+16*sin(PI*p),-13+58*p,.42+p,.94*(1-p));
  reach('R','l',[-6,99,-14],1-p);
 }
 cuts([[4,[1,94,29],62,-.04,.4],[4.032,[-66,13,15],53,-.22,.61],[4.104,'K',49,-.35],[4.27,'L',46,.27],[4.43,'K',54,-.25],[4.61,'M',47,-.31],[4.75,[-16,115,0],137,-.02,.16],[4.88,'K',48,-.38],
 [5,'M',52,-.37],[5.34,[57,115,0],119,.02,.09],[5.64,'M',43,-.22],[5.86,'L',47,.4],
 [6,'L',49,.34],[6.23,'K',45,-.35],[6.42,'L',66,.28],[6.65,[-60,77,5],101,-.3,.26],[6.83,[-66,9,13],43,-.18,.78],
 [7,'R',56,.02],[7.19,[0,89,44],68,.16,.36],[7.32,'K',52,-.32],[7.54,'R',48,.03],[7.82,'L',56,-.39,.33,-1]]);
}
function hide({actor,place,hold,use,reach,Q,n,t,at,room,cuts}){
 const go=Q(8,.18,.65),tap=Q(8,.61,.83);
 room.open(.046);
 actor('L',-85+71*go,-17-77*go,.76-.29*go,'worried',{focus:1-go+.46*tap,walk:sin(go*PI),lean:.055,head:.28-.27*tap});

 use('L','l','record',{x:12,amount:tap,y:28,ry:.08});
 reach('L','r',[-77,113,19],1-go);if(go<.4)hold('L','r','drop',0,-1.5,2.9);
 cuts([[8,[-77,111,20],26,.14,.19],[8.153,'L',47,.33],[8.28,[-32,102,-24],152,.08,.08],[8.52,[13,117,-72],116,.06,.15],[8.7,'L',54,.33],[8.82,'#record',16,.11,.18]]);
}
function talk({actor,reach,t,Q,n,cuts,use}){
 const check=Q(11,.07,.52);
 actor('K',35,0,-.5+.65*check,n===11?'shock':n===9?'smile':'normal',{head:-.18+.39*check,tilt:.05,lean:.1*check});
 actor('R',-32,0,.51,n===11?'worried':'smile',{head:.18-.13*check,lean:.05});
 use('R','r','proxy',{x:-22,y:13,ry:.09,dy:2});
 reach('K','r',[-8,116,21],Q(9,.31,.46)-Q(9,.63,.8));
 cuts([[9,'K',51,-.35],[9.15,[1,129,3],124,0,.07],[9.31,'#proxy',35,.1,.23],[9.45,'K',46,-.31],[9.58,'R',50,.38],[9.7,'K',62,-.4],[9.84,'R',46,.37],[9.94,'K',42,-.28],[10,'R',52,.44],[10.31,'K',46,-.32],[10.56,[-3,129,1],115,0,.12],[10.77,'R',44,.26],[11,'K',51,-.11],[11.43,'R',45,.23],[11.64,'K',42,.22,.035,-6,0,.16]]);
}
function caught({actor,use,room,Q,cuts}){
 let q=Q(11,.08,.36);
 room.handle(q);room.open(.046+.095*Q(11,.35,.89));
 actor('L',-12,-93,.42,'shock',{head:.42,lean:-.09*q,tilt:-.045});
 use('L','l','record',{y:28-12*q,ry:.06});
 cuts([[11,[24,108,-116],39,.13,.09],[11.28,'L',53,.35],[11.63,'L',40,.29,.045,-5,0,.16]]);
}
