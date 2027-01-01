const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const esbuild=require('esbuild');
const {chromium}=require('playwright');
process.chdir(__dirname);
const args=process.argv.slice(2);
const flag=n=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3);
const numbers=(flag('ep')||'1').split(',').map(Number);
if(numbers.some(n=>n!==1))throw new Error('This public demo contains Episode 1 only.');
const shots=flag('shots')?.split(',').map(Number);
const out=path.resolve(flag('out')||'../out');
const stage=path.resolve(flag('tmp')||'../staging');
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(stage,{recursive:true});
const chrome=process.env.CHROME_PATH;
const bin=process.env.FFMPEG||'ffmpeg';
const bundle=esbuild.buildSync({absWorkingDir:__dirname,entryPoints:[path.join(__dirname,'encoder.js')],write:false,bundle:true,platform:'browser',target:'chrome120',define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].contents;
let dest;
const server=http.createServer((req,res)=>{
 if(req.url==='/app.js'){res.setHeader('Content-Type','application/javascript');res.end(bundle);return}
 if(req.method==='POST'&&req.url==='/frame'){
    const parts=[]; req.on('data',x=>parts.push(x));req.on('end',()=>{fs.appendFileSync(dest,Buffer.concat(parts));res.end('ok')});return
 }
 res.setHeader('Content-Type','text/html');res.end('<body style="margin:0"><canvas id="film" width="720" height="1280"></canvas><script src="/app.js"></script></body>');
});
async function main(){
 await new Promise((ok,bad)=>server.listen(0,'127.0.0.1',ok).on('error',bad));
 const browser=await chromium.launch({...chrome?{executablePath:chrome}:{channel:'chrome'},headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 for(const num of numbers){
  const id='Ep'+String(num).padStart(2,'0');
  const data=JSON.parse(fs.readFileSync('data/'+id+'.json','utf8'));
  const page=await browser.newPage({viewport:{width:720,height:1280}});
  page.on('console',m=>{if(m.type()!=='warning')console.log(id,m.text().slice(0,400))});
  page.on('pageerror',m=>console.log(id,m.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.evaluate(d=>window.init(d),data);
  if(shots){
   for(let sec of shots){
    const jpeg=await page.evaluate(t=>window.still(t),sec);
    fs.writeFileSync(path.join(stage,id+'-'+sec+'.jpg'),Buffer.from(jpeg,'base64'));
   }
  }else{
   const frames=Number(flag('frames'))||data.frames;
   dest=path.join(stage,id+'.h264');fs.writeFileSync(dest,Buffer.alloc(0));
   const now=Date.now();
   await page.evaluate(params=>window.go(...params),[frames,flag('hw')||'prefer-hardware']);
   console.log(id,frames,'frames in',(Date.now()-now)/1000);
   const file=path.join(out,'Rumah-'+id+'.mp4');
   const call=spawnSync(bin,['-loglevel','error','-y','-fflags','+genpts','-r','30','-f','h264','-i',dest,'-i',path.resolve('../public/rumah/'+id+'.mp3'),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-af','apad','-t',String(frames/30),'-movflags','+faststart','-metadata','title=Rumah yang Salah Pemilik • '+data.title,file],{stdio:'inherit',windowsHide:true});
   if(call.status!==0)throw call.error||Error('ffmpeg failed');
  }
  await page.close();
 }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
