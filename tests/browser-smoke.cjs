// Real-browser render and steering smoke. Playwright is CI-only; no runtime dependency.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname;const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end()}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
 for(const viewport of [{width:1024,height:768},{width:844,height:390},{width:390,height:844}]){
 const page=await browser.newPage({viewport,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.__carMatrices=[];window.requestAnimationFrame=()=>1;const orig=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(text,...args){if(/^\d\d$/.test(String(text))&&this.font.includes('italic')){const m=this.getTransform();window.__carMatrices.push({number:String(text),a:m.a,b:m.b,c:m.c,d:m.d})}return orig.call(this,text,...args)}});
 await page.route('**/game.js?*',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join(root,'game.js'),'utf8')+'\nwindow.__fixture=(phase,lane)=>{world=TRACK*phase;x=lane;vx=0;contact=freshContact();cars=createField().slice(0,3);for(let i=0;i<cars.length;i++){cars[i].progress=world+1400+i*1000;cars[i].z=1100+1400+i*1000;cars[i].x=(i-1)*.45;cars[i].target=cars[i].x;cars[i].color=colors[i]}window.__carMatrices=[];render();return window.__carMatrices};window.__step=()=>{for(let i=0;i<30;i++)tick(1/60);render();return {x,vx}};'}));
 await page.goto('http://127.0.0.1:'+server.address().port+'/');await page.waitForFunction(()=>typeof window.__fixture==='function',null,{polling:50});await page.locator('#start').click();
 for(const phase of [0,.12,.25,.38,.5,.75,.88])for(const lane of [-.55,0,.55]){
 const matrices=await page.evaluate(([p,l])=>window.__fixture(p,l),[phase,lane]);assert.ok(matrices.some(m=>m.number==='27'),'hero missing');assert.ok(matrices.some(m=>m.number!=='27'),'rivals missing');
 for(const m of matrices){assert.ok(Math.abs(m.a*m.c+m.b*m.d)<1e-7,'sheared car '+m.number);assert.ok(Math.abs(Math.hypot(m.a,m.b)-Math.hypot(m.c,m.d))<1e-7,'distorted car');assert.ok(Math.abs(Math.atan2(m.b,m.a))<.06,'excessive bank angle '+m.number)}
 if(lane===0&&[0,.25,.38].includes(phase)){const dir=process.env.REDLINE_SCREENSHOTS;if(dir){fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,viewport.width+'x'+viewport.height+'-'+phase+'.png')})}}
 }
 await page.evaluate(()=>window.__fixture(.25,0));await page.mouse.move(20,viewport.height*.55);await page.mouse.down();const left=await page.evaluate(()=>window.__step());await page.mouse.up();assert.ok(left.x<-.25,'left steering');
 await page.evaluate(()=>window.__fixture(.25,0));await page.mouse.move(viewport.width-20,viewport.height*.55);await page.mouse.down();const right=await page.evaluate(()=>window.__step());await page.mouse.up();assert.ok(right.x>.25,'right steering');assert.deepEqual(errors,[]);await page.close();console.log('PASS real Chromium '+viewport.width+'x'+viewport.height+' — corner poses and steering');
 }
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
