// Bentuk C dari model yang disetujui. Diterapkan sekali setelah mesh tiap sendi digabung.
// Ketiga pemeran pria menggunakan 52% pengurangan lingkar tubuh agar bahu lebih lebar.
const smooth=(a,b,x)=>{const q=Math.min(1,Math.max(0,(x-a)/(b-a)));return q*q*(3-2*q)};
function profile(node,f,weight){
 for(const obj of node.children){
  if(!obj.isMesh)continue;
  // Geometri sendi lain tidak diwarisi. Panjang tungkai dan posisi genggaman tidak berubah.
  const g=obj.geometry,p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const [u,v]=f(y),[u1,v1]=f(y+.01),[u0,v0]=f(y-.01);
   const a=1-u*weight,b=1-v*weight;
   const nx=n.getX(i)/a,nz=n.getZ(i)/b,ny=n.getY(i)+weight*((u1-u0)*x*nx+(v1-v0)*z*nz)*50;
   const len=Math.hypot(nx,ny,nz)||1;
   p.setXYZ(i,x*a,y,z*b);n.setXYZ(i,nx/len,ny/len,nz/len);
  }
  p.needsUpdate=n.needsUpdate=true;g.computeBoundingSphere();g.computeBoundingBox();
 }
}
// Haluskan peralihan kain antara pinggul dan paha tanpa mengunci sendi kaki.
function denim(node,dx=0,dy=0){
 for(const g of node.children.filter(o=>o.isMesh).map(o=>o.geometry)){
  const {position:p,normal:n}=g.attributes;
  for(let j=0;j<p.count;j++){
   let x=p.getX(j)+dx,y=p.getY(j)+dy,z=p.getZ(j);
   const q=smooth(71,81,y)*(1-smooth(92,97,y));
   if(!q)continue;
   const u=x/17,v=.015+.19*smooth(86,94,y),r=z/7.4;
   const k=q/Math.hypot(u,v,r);
   n.setXYZ(j,n.getX(j)*(1-q)+u*k,n.getY(j)*(1-q)+v*k,n.getZ(j)*(1-q)+r*k);
  }
  n.needsUpdate=true;
 }
}
function trim(elbow){
 for(const o of elbow.children.filter(o=>o.isMesh)){
  const {position:p,color:c}=o.geometry.attributes;
  for(let j=0;j<p.count;j++)if(Math.abs(p.getY(j)+10)<.31&&c.getX(j)>.5){
   p.setXYZ(j,p.getX(j)*1.054,p.getY(j),p.getZ(j)*1.054);
  }
  p.needsUpdate=true;
 }
}
export function proporsi(root,male){
 const nodes={};
 root.traverse(o=>{if(o.isGroup)nodes[o.name]=o});
 const w=male?.52:1;
 const belt=y=>.165+.051*smooth(89,98,y);
 profile(root,y=>[belt(y),.147+.033*smooth(89,99,y)],w);
 profile(nodes.shirt,y=>{
   let chest=smooth(105,126,y),collar=smooth(130,138,y);
   return [belt(y)-.102*chest-.056*collar, .18-.052*chest-.066*collar];
 },w);
 for(const s of ['l','r']){
  const upper=nodes['upper'+s],elbow=nodes['elbow'+s],hand=nodes['hand'+s],hip=nodes['hip'+s],knee=nodes['knee'+s];
  upper.position.x*=1-.116*w;hip.position.x*=1-.165*w;
  profile(upper,y=>[.235-.05*smooth(-16,0,y),.206-.044*smooth(-16,0,y)],w);
  profile(elbow,y=>[.23-.1*smooth(12,25,-y),.21-.098*smooth(12,25,-y)],w);
  trim(elbow);
  profile(hand,y=>[.092,.09],w);
  profile(hip,y=>[.165+.043*smooth(3,34,-y),.14+.035*smooth(5,35,-y)],w);
  denim(hip,hip.position.x,88);
  profile(knee,y=>[.207-.13*smooth(30,40,-y),.175-.14*smooth(30,40,-y)],w);
 }
 denim(root);
 return root;
}
