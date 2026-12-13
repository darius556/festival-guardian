const { chromium } = require('playwright');
(async () => {
  const secs = +process.argv[2] || 15, W=+process.argv[3]||1920, H=+process.argv[4]||1080;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: 'out', size: { width: W, height: H } } });
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type()==='error') console.log('ERR', m.text()); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  const t0 = Date.now();
  await p.goto('http://localhost:8765/film.html');
  await p.waitForTimeout(secs*1000);
  const fps = await p.evaluate(() => new Promise(r => { let n=0; const s=performance.now(); function f(){ n++; if (performance.now()-s<2000) requestAnimationFrame(f); else r(n/2); } requestAnimationFrame(f); }));
  console.log('fps', fps, 'start offset', t0);
  await ctx.close(); await b.close();
})();
