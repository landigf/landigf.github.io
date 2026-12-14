// Serve the site on loopback with python3 -m http.server 8765 --bind 127.0.0.1
// NODE_PATH=.intro/tools/node_modules:$(npm root -g) node scripts/check-intro.cjs [--allow-todo]
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');
const sharp = require('sharp');
const JSZip = require('jszip');

process.chdir(path.resolve(__dirname, '..'));
const base = 'http://127.0.0.1:8765/';
const out = '.intro/review';
const stem = 'assets/intro/gennaro-landi';
const run = (command, ...args) => execFileSync(command, args, {encoding: 'utf8'});
const numbered = (kind, n) => `${out}/${kind}-${String(n).padStart(2, '0')}.jpg`;
const errors = new Set();
function check(ok, message) {
  if (!ok) errors.add(message);
}

async function inspectPage(root, label) {
  const {overflow, images, todos} = await root.evaluate(async el => {
    await document.fonts.ready;
    const images = [...el.querySelectorAll('img')].filter(i => i.getClientRects().length);
    await Promise.allSettled(images.map(i => i.decode()));
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      images: images.filter(i => !i.naturalWidth || !i.alt.trim()).map(i => i.src),
      todos: el.innerText.match(/\[TODO[^\]]*\]/gi) || []
    };
  });
  check(overflow <= 1, `${label}: horizontal overflow by ${overflow}px`);
  for (const src of images) check(false, `${label}: missing image or alt text ${src}`);
  for (const todo of todos) {
    console.log(label, todo);
    check(process.argv.includes('--allow-todo'), `${label}: ${todo}`);
  }
}

async function captureSite(page, width, height) {
  await page.setViewportSize({width, height});
  await page.goto(base + 'short-version.html');
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * .75) {
      scrollTo({top: y, behavior: 'instant'});
      await new Promise(requestAnimationFrame);
    }
    scrollTo({top: 0, behavior: 'instant'});
  });
  await inspectPage(page.locator('body'), `page ${width}`);
  await page.screenshot({path: `${out}/page-${width}.jpg`, fullPage: true, animations: 'disabled', quality: 92});
  check(await page.locator('a[href$="index.html"]').count(), 'Missing home link');
  check(await page.locator('a[href*="intro-slides.html"]').count(), 'Missing web deck link');
  for (const ext of ['pdf', 'pptx']) {
    const file = `${stem}.${ext}`;
    const link = page.locator(`a[download][href*="${file}"]:visible`).first();
    if (!await link.count()) {
      errors.add(`${width}: missing download link for ${file}`);
      continue;
    }
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
    const copy = fs.readFileSync(await download.path());
    check(copy.equals(fs.readFileSync(file)), `${width}: download mismatch for ${file}`);
    await download.delete();
  }
  console.log(`Checked page at ${width}x${height}`);
}

async function captureSlides(page) {
  await page.setViewportSize({width: 1280, height: 720});
  await page.goto(base + 'intro-slides.html?preview=1');
  const slides = page.locator('.slide');
  const count = await slides.count();
  if (!count) throw Error('No slides found');
  const pictures = [];
  for (let i = 0; i < count; i++) {
    if (i) await page.keyboard.press('ArrowRight');
    const current = page.locator('.slide.active');
    await page.waitForFunction(n => document.querySelectorAll('.slide')[n].matches('.active'), i);
    await inspectPage(current, `slide ${i + 1}`);
    pictures.push(await current.locator('[data-kind="image"]').count());
    await page.screenshot({path: numbered('web', i + 1), animations: 'disabled', quality: 95});
  }
  if (count > 1) {
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction(n => document.querySelectorAll('.slide')[n].matches('.active'), count - 2);
  }
  return pictures;
}

async function inspectFiles(pictures) {
  const archive = await JSZip.loadAsync(fs.readFileSync(stem + '.pptx'));
  const xmlSlides = archive.file(/^ppt\/slides\/slide\d+\.xml$/);
  check(xmlSlides.length === pictures.length, 'Slide count mismatch in PPTX');
  for (const file of xmlSlides) {
    const n = Number(file.name.match(/slide(\d+)/)[1]);
    const xml = await file.async('string');
    const pics = xml.match(/<p:pic>/g) || [];
    check(/<p:cNvSpPr txBox="1"/.test(xml) && /<a:t>[^<]+/.test(xml), `PPTX ${n}: no editable text`);
    check(pics.length === pictures[n - 1], `PPTX ${n}: expected ${pictures[n - 1]} pictures, found ${pics.length}`);
    check(!/\/Users\/|file:\/\//.test(xml), `PPTX ${n}: local path exposed`);
  }
  check(pictures.some(Boolean), 'No image objects found in web slides');
  const media = archive.file(/^ppt\/media\/.+\.(?:jpe?g|png|webp)$/i);
  check(media.length, 'No embedded pictures found');
  for (const file of media) {
    const info = await sharp(await file.async('nodebuffer')).metadata();
    check(!info.exif && !info.xmp, `PPTX: image metadata in ${file.name}`);
  }
  for (const dir of ['assets/intro', 'assets/salerno']) {
    for (const name of fs.readdirSync(dir, {recursive:true}).filter(f => /\.webp$/i.test(f))) {
      const file = path.join(dir, name);
      check(!/Chunk (EXIF|XMP )/.test(run('webpinfo', file)), `Photo metadata in ${file}`);
    }
  }
  console.log(`Checked ${xmlSlides.length} editable slides, ${media.length} embedded images and site WebPs`);
}

function render(kind, file, count) {
  const info = run('pdfinfo', file);
  const pages = Number(info.match(/^Pages:\s+(\d+)/m)?.[1]);
  if (pages !== count) throw Error(`${file} has ${pages} pages, expected ${count}`);
  run('pdftoppm', '-scale-to', '1280', '-jpeg', '-jpegopt', 'quality=95', file, `${out}/${kind}`);
  if (count < 10) {
    for (let n = 1; n <= count; n++) fs.renameSync(`${out}/${kind}-${n}.jpg`, numbered(kind, n));
  }
}

async function sheet(kind, count) {
  const tiles = [];
  for (let i = 0; i < count; i++) {
    const input = await sharp(numbered(kind, i + 1)).resize(640, 360, {fit: 'contain'}).png().toBuffer();
    tiles.push({input, left: 12 + i % 2 * 652, top: 12 + Math.floor(i / 2) * 372});
  }
  await sharp({create: {width: 1316, height: 12 + Math.ceil(count / 2) * 372, channels: 3, background: '#dedede'}})
    .composite(tiles).jpeg({quality: 93}).toFile(`${out}/${kind}-all.jpg`);
}

async function main() {
  fs.mkdirSync(out, {recursive: true});
  const browser = await chromium.launch({channel: 'chrome'});
  let pictures;
  try {
    const page = await browser.newPage({reducedMotion: 'reduce'});
    page.on('pageerror', e => errors.add(e.message));
    for (const [w, h] of [[1440,900], [768,1024], [390,844]]) await captureSite(page, w, h);
    pictures = await captureSlides(page);
  } finally {
    await browser.close();
  }
  await inspectFiles(pictures);
  // Let LibreOffice resolve the same system fonts that Chrome uses on this Mac.
  const fonts = '/opt/homebrew/etc/fonts/fonts.conf';
  if (fs.existsSync(fonts)) process.env.FONTCONFIG_FILE = fonts;
  const profile = pathToFileURL(path.resolve(out, 'lo-profile'));
  // soffice can return success even when an input file did not open.
  fs.rmSync(out + '/gennaro-landi.pdf', {force: true});
  run('soffice', `-env:UserInstallation=${profile}`, '--headless', '--convert-to', 'pdf', '--outdir', out, stem + '.pptx');
  render('pdf', stem + '.pdf', pictures.length);
  render('pptx', out + '/gennaro-landi.pdf', pictures.length);
  for (const kind of ['web', 'pdf', 'pptx']) await sheet(kind, pictures.length);
  console.log(`Previews in ${out}`);
  if (errors.size) throw Error([...errors].join('\n'));
  console.log('Intro checks passed.');
}

main().catch(err => { console.error(err); process.exitCode = 1; });
