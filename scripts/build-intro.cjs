// Run with `node scripts/build-intro.cjs` from the site checkout.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {execFileSync} = require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));

// Use the private PptxGenJS installation and the existing global browser tools.
// A checkout with local npm dependencies works without the private folder too.
if (!process.env.INTRO_BUILD_CHILD) {
  const NODE_PATH = [
    path.resolve('.intro/tools/node_modules'),
    process.env.NODE_PATH,
    execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim()
  ].filter(Boolean).join(path.delimiter);
  execFileSync(process.execPath, [__filename], {
    stdio:'inherit', env:{...process.env, NODE_PATH, INTRO_BUILD_CHILD:'1'}
  });
  return;
}

const {chromium} = require('playwright');
const sharp = require('sharp');
const {pageHTML} = require('./intro-page.cjs');
const {deckHTML} = require('./deck-shell.cjs');
const {writePptx} = require('./slide-renderer.cjs');
const slides = require('./intro-deck.cjs');

async function build() {
  const stem = 'assets/intro/gennaro-landi';
  fs.writeFileSync('short-version.html',pageHTML());
  fs.writeFileSync('intro-slides.html',deckHTML(slides));
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
    await page.emulateMedia({media:'print'});
    // Skia stores WebP photographs uncompressed in PDFs. Supply JPEG bytes
    // for printing only, keeping the type, native links and transparent logo.
    await page.route('**/*.webp',async route=>{
      const file = require('node:url').fileURLToPath(route.request().url());
      const image = sharp(file);
      if ((await image.metadata()).hasAlpha) return route.continue();
      await route.fulfill({contentType:'image/jpeg',body:await image.jpeg({quality:90}).toBuffer()});
    });
    await page.goto(pathToFileURL(path.resolve('intro-slides.html')).href);
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].map(image=>image.decode()));
    });
    const overflow = await page.locator('.slide [data-kind=text]').evaluateAll(items =>
      items.filter(el=>el.scrollHeight>el.clientHeight+2 || el.scrollWidth>el.clientWidth+2)
        .map(el=>[el.parentElement.id,el.textContent,el.scrollHeight,el.clientHeight,el.scrollWidth,el.clientWidth]));
    if (overflow.length) throw new Error('Resize overflowing text boxes: '+JSON.stringify(overflow));
    await page.pdf({path:stem+'.pdf',printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false,tagged:true});
  } finally {
    await browser.close();
  }
  await writePptx(slides,stem+'.pptx');
  console.log(`Built short-version.html, intro-slides.html and ${slides.length} slides in ${stem}.{pdf,pptx}`);
}
build().catch(error=>{console.error(error);process.exitCode=1});
