const { chromium } = require('playwright');
(async () => {
  const [secs, fps, W, H, startS] = [+process.argv[2]||5, +process.argv[3]||30, 1920, 1080, +process.argv[4]||0];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H } });
  const p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  p.on('response', r => { if (r.status()>=400) console.log('404', r.url()); });
  await p.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => r(() => cb(performance.now())); });
  await p.clock.install({ time: new Date('2026-12-13T12:00:00') });
  await p.clock.pauseAt(new Date('2026-12-13T12:00:01'));
  await p.goto('http://localhost:8765/film.html');
  await p.waitForLoadState('load');
  const step = 1000/fps; let n=0; const total = Math.round((secs)*fps); const t0=Date.now();
  const skip = Math.round(startS*fps);
  for (let i=0;i<skip+total;i++) {
    try { await p.clock.runFor(step); } catch (e) { console.log('ERR', e.message.split('\n')[0]); }
    if (i>=skip) { await p.screenshot({ path: `${process.argv[5]||'fr'}/${String(n++).padStart(5,'0')}.jpg`, type:'jpeg', quality: 92 }); }
    if (i%(fps*5)===0) console.log('t', (i/fps).toFixed(1), 'real', ((Date.now()-t0)/1000).toFixed(0));
  }
  await b.close();
})();
