import {createFilm} from './film.js';
const c=document.querySelector('canvas');
let film;
window.init=data=>{film=createFilm(c,data)};
window.still=t=>{film.draw(Math.round(t*30));return c.toDataURL('image/jpeg',.94).split(',')[1]};
window.go=async(n,hardwareAcceleration)=>{
 const config={codec:'avc1.420020',width:720,height:1280,framerate:30,bitrate:4300000,latencyMode:'realtime',avc:{format:'annexb'},hardwareAcceleration};
 if(!(await VideoEncoder.isConfigSupported(config)).supported)config.hardwareAcceleration='no-preference';
 console.log('WebCodecs',config.hardwareAcceleration);
 let chunks=[],sending=Promise.resolve(),failure,count=0;
 function transfer(){
  const body=new Blob(chunks);chunks=[];
  sending=sending.then(async()=>{const x=await fetch('/frame',{method:'POST',body});if(!x.ok)throw Error('upload failed')});
 }
 const e=new VideoEncoder({error:err=>{failure=err;console.error(err.message)},output:chunk=>{
  const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);chunks.push(bytes);count++;if(chunks.length>=30)transfer()
 }});
 e.configure(config);
 let started=performance.now();
 for(let i=0;i<n;i++){
   if(failure)throw failure;
   film.draw(i);
   const vf=new VideoFrame(c,{timestamp:Math.round(i*1e6/30),duration:33333,alpha:'discard'});
   e.encode(vf,{keyFrame:i%60===0});vf.close();
   if(e.encodeQueueSize>5||i%8===0)await new Promise(r=>setTimeout(r,0));
   while(e.encodeQueueSize>6&&!failure)await new Promise(r=>setTimeout(r,3));
   if(i%180===179){console.log(i+1,n,((i+1)*1000/(performance.now()-started)).toFixed(2)+'fps');await sending}
 }
 await e.flush();e.close();transfer();await sending;
 if(count!==n)throw Error('Encoded '+count+' of '+n+' frames');
};
