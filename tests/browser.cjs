'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {deflateSync,crc32} = require('node:zlib');
const {chromium} = require('playwright');
const app = path.resolve(process.argv[2] || path.join(__dirname,'../LXMarkSpool.html'));
const url = pathToFileURL(app).href;
const evidence = process.env.EVIDENCE;
const channel = process.env.BROWSER || 'msedge';
const leaks = [], errors = [];
function integer(i) { const b=Buffer.alloc(4); b.writeUInt32BE(i); return b }
function chunk(type,data) {
  const body=Buffer.concat([Buffer.from(type),data]);
  return Buffer.concat([integer(data.length),body,integer(crc32(body))]);
}
// Bright secret rectangle on a white background, with an ancillary field.
function sample(w=400,h=240) {
  const bytes=Buffer.alloc((w*3+1)*h,255);
  for(let y=0;y<h;y++){
    const start=y*(w*3+1);
    bytes[start]=0;
    if(y>=65 && y<110) for(let x=105;x<195;x++) bytes[start+2+x*3]=0;
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([integer(w),integer(h),Buffer.from([8,2,0,0,0])])),
    chunk('tEXt',Buffer.from('Comment\0SOURCE_PRIVATE_979')),
    chunk('IDAT',deflateSync(bytes)),chunk('IEND',Buffer.alloc(0))]);
}
const source=sample();
const file=i=>({name:'PRIVATE_'+i+'.png',mimeType:'image/png',buffer:source});
function checkPNG(buf) {
  assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert(!buf.includes(source) && !buf.includes('SOURCE_PRIVATE_979'));
  let n=8, list=[];
  while(n<buf.length){
    const size=buf.readUInt32BE(n);
    list.push(buf.toString('ascii',n+4,n+8));
    assert.equal(crc32(buf.subarray(n+4,n+8+size)),buf.readUInt32BE(n+8+size));
    n+=size+12;
  }
  assert.equal(n,buf.length);
  assert.match(list.join(''),/^IHDR(IDAT)+IEND$/);
}
function unzip(buf) {
  const outputs=[];
  let n=0;
  while(buf.readUInt32LE(n)===0x04034b50){
    assert.equal(buf.readUInt16LE(n+8),0);
    const size=buf.readUInt32LE(n+18),len=buf.readUInt16LE(n+26);
    assert.equal(buf.readUInt16LE(n+28),0);
    assert.match(buf.toString('ascii',n+30,n+30+len),/^page-\d+\.png$/);
    const data=buf.subarray(n+30+len,n+30+len+size);
    assert.equal(crc32(data),buf.readUInt32LE(n+14));
    checkPNG(data);
    outputs.push(data);
    n+=30+len+size;
  }
  assert.equal(buf.readUInt32LE(n),0x02014b50);
  assert.equal(buf.readUInt32LE(buf.length-22),0x06054b50);
  assert.equal(buf.readUInt16LE(buf.length-12),outputs.length);
  assert.equal(buf.readUInt32LE(buf.length-6),n);
  return outputs;
}
async function run(){
  const browser=await chromium.launch({channel});
  try{
    console.log(process.platform,require('node:os').release(),channel,browser.version(),process.version);
    const context=await browser.newContext({offline:true,locale:'zh-CN',viewport:{width:1520,height:940}});
    context.on('request',r=>{if(/^https?:/i.test(r.url()))leaks.push(r.url())});
    context.on('page',page=>{
      page.on('pageerror',err=>errors.push(err.message));
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    });
    const p=await context.newPage();
    p.setDefaultTimeout(15000);
    const click=id=>p.locator('#'+id).click();
    const count=sel=>p.locator(sel).count();
    const input=items=>p.locator('#files').setInputFiles(items);
    const waitPages=n=>p.waitForFunction(n=>document.querySelectorAll('.frame').length===n && !document.querySelector('#busy[open]'),n);
    const capture=async name=>{
      if(evidence) await p.screenshot({path:path.join(evidence,name+'.png')});
    };
    const lang=()=>p.locator('html').getAttribute('lang');
    const marks=()=>p.locator('.mark .num').allTextContents();
    const draw=async(x,y,x2,y2)=>{
      const b=await p.locator('#canvas').boundingBox();
      await p.mouse.move(b.x+x*b.width,b.y+y*b.height);
      await p.mouse.down();
      if(x2!=null)await p.mouse.move(b.x+x2*b.width,b.y+y2*b.height,{steps:6});
      await p.mouse.up();
    };
    async function save(kind){
      await click('export');
      const [d]=await Promise.all([p.waitForEvent('download'),click(kind)]);
      const b=fs.readFileSync(await d.path());
      if(evidence){
        const name=d.suggestedFilename();
        assert.match(name,/^(page-\d+\.png|pages\.zip|guide\.html)$/);
        const prefix=kind==='html'&&(await lang())==='zh-CN'?'zh-':kind==='zip'&&(await count('.frame'))===24?'batch-':'';
        fs.writeFileSync(path.join(evidence,prefix+name),b);
      }
      assert(!b.includes('PRIVATE_')&&!b.includes('HISTORY_GONE')&&!b.includes(source));
      return b;
    }
    async function inspect(data){
      checkPNG(data);
      const result=await p.evaluate(async base=>{
        const img=new Image();
        img.src='data:image/png;base64,'+base;
        await img.decode();
        const c=document.createElement('canvas');
        c.width=img.width;c.height=img.height;
        const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
        const bytes=ctx.getImageData(105,65,90,45).data;
        let wrong=0;
        for(let i=0;i<bytes.length;i+=4)
          if(bytes[i]||bytes[i+1]||bytes[i+2]||bytes[i+3]!==255)wrong++;
        return [c.width,c.height,wrong,...ctx.getImageData(0,0,1,1).data];
      },data.toString('base64'));
      assert.deepEqual(result,[400,240,0,255,255,255,255]);
    }
    if(!fs.existsSync(app)){
      for(const task of ['offline editor','numbered steps','opaque PNG, ZIP & guide','language and recovery'])
        console.log('FAIL',task,'— distributable missing');
      assert.fail('Expected a standalone HTML entry point');
    }
    await p.goto(url);
    assert.equal(await lang(),'en');
    assert.equal(await count('.frame'),3);
    assert.equal(await count('.mark')>=3,true);
    assert.match(await p.locator('header').innerText(),/offline/i);
    assert(await p.locator('.mark').last().evaluate(el=>el.getBoundingClientRect().bottom<=el.parentElement.getBoundingClientRect().bottom));
    await capture('en');
    await click('zh');assert.equal(await lang(),'zh-CN');await capture('zh');
    assert.match(await p.locator('header').innerText(),/离线/);
    await p.reload();assert.equal(await lang(),'zh-CN');
    await click('en');
    await p.evaluate(()=>localStorage.setItem('LXMarkSpool.lang','fr'));
    await p.reload();assert.equal(await lang(),'en');
    const denied=await context.newPage();
    await denied.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}));
    await denied.goto(url); await denied.click('#zh');
    assert.equal(await denied.locator('html').getAttribute('lang'),'zh-CN');
    await denied.reload();assert.equal(await denied.locator('html').getAttribute('lang'),'en');
    await denied.close();
    await click('help');await p.keyboard.press('Escape');
    assert.equal(await count('dialog[open]'),0);
    for(const [width,height] of [[1280,720],[1024,650],[800,500],[1520,940]]){
      await p.setViewportSize({width,height});
      for(const l of ['zh','en']){
        await click(l);
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert.equal(await count('#help svg'),1,'switching language duplicated toolbar icons');
        assert((await p.locator('#canvas').boundingBox()).width>240);
      }
    }
    console.log('PASS first use, languages, storage, layout, help');
    await input([{...file(1),buffer:Buffer.from('<svg onload="alert(1)"/>')}]);
    await p.waitForSelector('#notice:visible');
    await capture('error');
    assert.equal(await count('.frame'),3);
    await input([file(1),file(2),file(3),file(4)]);
    await waitPages(4);
    const start=Date.now();
    for(let k=0;k<4;k++){
      await p.locator('.frame').nth(k).click();
      await click('step');
      for(let j=0;j<3;j++){
        await draw(.2+.28*j,.8);
        await p.fill('#caption','Point '+(k*3+j+1));
      }
      assert.deepEqual(await marks(),[1,2,3].map(n=>String(n+k*3)));
    }
    for(let k=0;k<3;k++)await click('earlier');
    assert.deepEqual(await marks(),['1','2','3']);
    assert.match(await p.locator('.mark').first().textContent(),/Point 10/);
    console.log('PASS 12 steps / three page moves, scripted ms',Date.now()-start);
    await p.locator('.mark').first().click();await click('down');
    assert.match(await p.locator('.mark').first().textContent(),/Point 11/);
    await click('undo');assert.match(await p.locator('.mark').first().textContent(),/Point 10/);
    await click('redo');await click('up');
    await p.fill('#caption','HISTORY_GONE');await p.locator('#caption').blur();
    const caption='A <img src=x onerror=alert(1)> & 终点';
    await p.fill('#caption',caption);await click('zh');
    assert.equal(await p.inputValue('#caption'),caption);
    await click('en');
    await click('arrow');await draw(.84,.56);
    await draw(.04,.16,.11,.22);
    await click('text');await draw(.56,.14);await p.fill('#caption','Public');
    await click('select');await draw(.56,.14,.6,.16);
    await click('remove');assert.equal(await count('.mark'),5);
    await p.keyboard.press('Control+z');assert.equal(await count('.mark'),6);
    await click('mask');await draw(.51,.49,.24,.24);
    await click('select');
    await draw(.51,.49,.57,.52);
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Shift+ArrowUp');
    await capture('edited');
    assert.equal(await count('.mark'),7);
    const png=await save('png');await inspect(png);
    const zip=unzip(await save('zip'));assert.equal(zip.length,4);await inspect(zip[0]);
    const html=(await save('html')).toString('utf8');
    assert(!/<script|<svg|<img src=x/i.test(html));
    const images=Array.from(html.matchAll(/data:image\/png;base64,([a-z0-9+/=]+)/ig),m=>Buffer.from(m[1],'base64'));
    assert.equal(images.length,4);images.forEach(checkPNG);await inspect(images[0]);
    const guide=await context.newPage();
    if(evidence)await guide.goto(pathToFileURL(path.join(evidence,'guide.html')).href);
    else await guide.setContent(html);
    assert((await guide.textContent('body')).includes(caption));
    assert.equal(await guide.locator('li').count(),12);
    assert.equal(await guide.locator('img').evaluateAll(img=>img.every(x=>x.naturalWidth===400)),true);
    assert.deepEqual(await guide.locator('ol').evaluateAll(nodes=>nodes.map(n=>n.start)),[1,4,7,10]);
    await guide.close();
    console.log('PASS selected edits, undo, escaped guide, ZIP, metadata and all 4050 covered pixels across three exports');
    const width=async()=>(await p.locator('#canvas').boundingBox()).width;
    const normal=await width();
    await click('zoomIn');assert(await width()>normal);await click('fit');await click('zoomOut');
    assert(await width()<normal);await click('fit');
    await p.locator('.frame').first().dragTo(p.locator('.frame').nth(2));
    assert.deepEqual(await marks(),['7','8','9']);
    await click('undo');assert.deepEqual(await marks(),['1','2','3']);
    await p.locator('.mark').first().dragTo(p.locator('.mark').nth(1));
    assert.match(await p.locator('.mark').first().textContent(),/Point 11/);
    await click('undo');
    await p.locator('.mark').first().click();await click('blue');await click('large');
    assert.equal(await p.locator('#blue').getAttribute('aria-pressed'),'true');
    await click('zh');assert.equal(await p.locator('#large').getAttribute('aria-pressed'),'true');
    assert.equal(await p.inputValue('#caption'),caption);
    const localized=(await save('html')).toString();
    assert(localized.includes('lang="zh-CN"') && localized.includes('操作步骤'));
    assert(!localized.includes('HISTORY_GONE'));
    await click('en');
    await click('step');await p.locator('#canvas').focus();await p.keyboard.press('Enter');
    assert.equal(await count('.mark'),8);
    await p.locator('#canvas').focus();await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Delete');assert.equal(await count('.mark'),7);
    for(let i=0;i<4;i++)await click('deletePage');
    await waitPages(0);assert(await p.isDisabled('#export'));await capture('empty');
    await click('undo');await waitPages(1);
    await p.evaluate(base=>{
      const dt=new DataTransfer();
      dt.items.add(new File([Uint8Array.from(atob(base),s=>s.charCodeAt(0))],'dropped.png',{type:'image/png'}));
      document.body.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));
    },source.toString('base64'));
    await waitPages(2);
    await input([{...file(0),buffer:sample(8200,4)}]);
    await p.waitForFunction(()=>!document.querySelector('#busy[open]'));
    assert.equal(await count('.frame'),2);
    // A real JPEG carrying a unique comment, mixed with a corrupt input.
    const jpeg=Buffer.from(await p.evaluate(()=>{
      const c=document.createElement('canvas');c.width=360;c.height=200;
      const g=c.getContext('2d');g.fillStyle='#fc8822';g.fillRect(0,0,360,200);
      return c.toDataURL('image/jpeg').split(',')[1];
    }),'base64');
    const secret=Buffer.from('PRIVATE_JPEG_COMMENT');
    const tagged=Buffer.concat([jpeg.subarray(0,2),Buffer.from([255,254,0,secret.length+2]),secret,jpeg.subarray(2)]);
    const longName='截图-'.repeat(38)+'.jpg';
    await input([{name:longName,mimeType:'image/jpeg',buffer:tagged},{...file(7),buffer:Buffer.from('bad')}]);
    await waitPages(3);
    assert.equal(await p.locator('#fileName').textContent(),longName);
    const photo=await save('png');checkPNG(photo);
    assert.equal(photo.readUInt32BE(16),360);assert.equal(photo.readUInt32BE(20),200);
    assert(!photo.includes(secret)&&!photo.includes(tagged));
    await input(Array.from({length:22},()=>file(1)));await waitPages(24);
    assert(await p.isVisible('#notice'));
    const pages=unzip(await save('zip'));assert.equal(pages.length,24);
    await click('undo');await waitPages(3);
    await click('redo');await waitPages(24);
    console.log('PASS pointer reorders, zoom, styles, Chinese export, JPEG, duplicate names, 24-page batch');
    assert.deepEqual(leaks,[]);assert.deepEqual(errors,[]);
    console.log('PASS keyboard, empty recovery, drop, bounds, no network or console errors');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
