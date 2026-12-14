'use strict';

const { renderSlide, slideCSS } = require('./slide-renderer.cjs');

// The HTML is a readable stack by default. Navigation and scaling only
// apply on screen, so printing works from any slide and at any zoom level.
const shellCSS = `
@font-face {
  font-family: "Bricolage Grotesque";
  src: url("assets/intro/bricolage.woff2") format("woff2");
  font-weight: 200 800;
  font-display: swap;
}
body { margin: 0 }
@media screen {
  body {
    background: #141416;
    color: #fffaf0;
    font: 500 16px/1.3 "Bricolage Grotesque", Arial, sans-serif;
    -webkit-text-size-adjust: 100%;
  }
  main { overflow: auto }
  .slide { margin: 0 auto 16px }
  @supports (zoom: calc(100vw / 1280px)) {
    body:not(.player) .slide { zoom: min(1, calc(100vw / 1280px)) }
  }
  header, footer, header a, button, .actions {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
  }
  header, footer {
    padding: 6px clamp(12px, 3vw, 52px);
    min-height: 48px;
  }
  header { justify-content: space-between; padding-top: max(6px, env(safe-area-inset-top)) }
  .actions { gap: clamp(12px, 2vw, 32px) }
  header a, button {
    font: inherit;
    color: inherit;
    text-decoration: none;
    border: 0;
    background: none;
    cursor: pointer;
    min-height: 44px;
    min-width: 44px;
    padding: 0;
    touch-action: manipulation;
  }
  header a:hover { text-decoration: underline; text-underline-offset: 4px }
  button { border-radius: 50% }
  button[aria-disabled=true] { opacity: .38; cursor: default }
  button:not([aria-disabled=true]):hover { background: #303037 }
  #next:not([aria-disabled=true]) { color: #fff; background: #224adb }
  #next:not([aria-disabled=true]):hover { background: #345def }
  header :focus-visible, footer :focus-visible { outline: 2px solid currentColor; outline-offset: 2px }
  svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.8 }
  .actions a svg { width: 16px; height: 16px }
  footer {
    position: relative;
    gap: 18px;
    padding-bottom: max(6px, env(safe-area-inset-bottom));
  }
  #counter { min-width: 66px; font-variant-numeric: tabular-nums; text-align: center }
  #zoom { position: absolute; right: 16px; border-radius: 6px; padding: 0 8px; font-size: 15px }
  .sr-only { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden }
  [hidden] { display: none }
  .player {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    grid-template-columns: minmax(0, 1fr);
    height: 100vh;
    height: 100dvh;
  }
  .player main { display: flex; overflow: hidden; touch-action: pan-y pinch-zoom }
  .player main.zoomed { overflow: auto; touch-action: auto }
  .player .frame { margin: auto; flex: none; overflow: clip }
  .player .slide { display: none; margin: 0; transform-origin: 0 0; transform: scale(var(--scale)) }
  .player .active { display: block }
  .preview header, .preview footer { display: none }
  .preview main { grid-row: 1 / -1 }
}
@media screen and (max-width: 520px) {
  header { font-size: 15px }
  .actions a svg { display: none }
  .actions { gap: 4px }
  header a { gap: 6px }
  footer { gap: 8px }
  #zoom { right: 6px }
}
@media screen and (max-width: 350px) {
  header { font-size: 14px; padding-inline: 8px; gap: 4px }
}
@media screen and (max-height: 500px) and (min-width: 540px) {
  .player { grid-template-rows: minmax(0, 1fr) auto }
  .player main { grid-row: 1 }
  .player header, .player footer { grid-row: 2; grid-column: 1 }
  .player header { font-size: 15px; padding: 4px 12px }
  .player footer { justify-self: center; padding: 4px 0; gap: 8px }
  .actions { gap: 4px }
  .actions a svg { display: none }
  .player.preview main { grid-row: 1 / -1 }
}
@page { size: 1280px 720px; margin: 0 }
@media print {
  header, footer { display: none }
  .frame { width: auto !important; height: auto !important }
  .slide { break-inside: avoid }
  .slide + .slide { break-before: page }
}
`;

function player() {
  const el = id => document.getElementById(id);
  const main = document.querySelector('main');
  const frame = main.firstElementChild;
  const slides = [...frame.children];
  const preview = new URLSearchParams(location.search).get('preview') === '1';
  const previous = el('previous');
  const next = el('next');
  const fullscreen = el('fullscreen');
  const zoom = el('zoom');
  let current = 0;

  function fit() {
    const width = main.clientWidth;
    const height = main.clientHeight;
    zoom.hidden = preview || width >= 800 || width >= height;
    if (zoom.hidden) main.classList.remove('zoomed');
    const enlarged = main.classList.contains('zoomed');
    zoom.textContent = enlarged ? 'Fit' : 'Zoom';
    zoom.setAttribute('aria-label', enlarged ? 'Fit slide to screen' : 'Zoom in on slide');
    const scale = enlarged ? Math.min(1, height / 720) : Math.min(width / 1280, height / 720);
    frame.style.width = 1280 * scale + 'px';
    frame.style.height = 720 * scale + 'px';
    frame.style.setProperty('--scale', scale);
  }

  function show(index) {
    current = Math.max(0, Math.min(index, slides.length - 1));
    const active = slides[current];
    if (frame.contains(document.activeElement)) main.focus({ preventScroll: true });
    for (const slide of slides) slide.classList.toggle('active', slide === active);
    previous.setAttribute('aria-disabled', current === 0);
    next.setAttribute('aria-disabled', current === slides.length - 1);
    el('counter').textContent = (current + 1) + ' / ' + slides.length;
    el('announce').textContent = 'Slide ' + (current + 1) + ' of ' + slides.length +
      ', ' + active.getAttribute('aria-label');
    main.scrollLeft = 0;
  }

  previous.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  document.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const keys = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    show(keys[event.key]);
  });

  // Native pinch zoom and panning must not also advance the deck.
  let start;
  main.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !main.classList.contains('zoomed') &&
      !(window.visualViewport?.scale > 1) ? event.touches[0] : null;
  }, { passive: true });
  main.addEventListener('touchcancel', () => { start = null; });
  main.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
  zoom.onclick = () => {
    main.classList.toggle('zoomed');
    fit();
    main.scrollLeft = 0;
  };

  if (document.fullscreenEnabled) {
    fullscreen.hidden = false;
    fullscreen.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        el('announce').textContent = 'Full screen is unavailable.';
      }
    };
    document.addEventListener('fullscreenchange', () => {
      fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Exit full screen' : 'Full screen');
      fit();
    });
  }

  document.querySelector('footer').hidden = false;
  document.body.classList.toggle('preview', preview);
  document.body.classList.add('player');
  show(slides.findIndex(slide => slide.id === location.hash.slice(1)));
  fit();
  new ResizeObserver(fit).observe(main);
}

function icon(path) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
}

function deckHTML(slides) {
  const download = icon('M12 3v13m-6-6 6 6 6-6M4 20h16');
  const description = 'A few slides about me, from Salerno to Zurich. Download the PDF or the editable PowerPoint.';
  return `<!doctype html>
<!-- Generated by scripts/build-intro.cjs. Edit scripts/intro-content.cjs for copy. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The short version in slides | Gennaro Francesco Landi</title>
<meta name="description" content="${description}">
<link rel="canonical" href="https://landigf.github.io/intro-slides.html">
<meta property="og:title" content="Gennaro Francesco Landi in slides">
<meta property="og:description" content="${description}">
<meta property="og:type" content="article">
<meta property="og:url" content="https://landigf.github.io/intro-slides.html">
<meta property="og:image" content="https://landigf.github.io/assets/intro/stegosaurus.webp">
<link rel="icon" href="favicon-32x32.png">
<style>${slideCSS}${shellCSS}</style>
</head>
<body>
<header>
  <a href="short-version.html">${icon('M21 12H3m8-8-8 8 8 8')}The short version</a>
  <div class="actions">
    <a href="assets/intro/gennaro-landi.pdf" download aria-label="Download PDF">PDF ${download}</a>
    <a href="assets/intro/gennaro-landi.pptx" download aria-label="Download PowerPoint">PPTX ${download}</a>
    <button id="fullscreen" aria-label="Full screen" hidden>${icon('M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6')}</button>
  </div>
</header>
<main aria-label="Gennaro Francesco Landi, the short version" tabindex="-1">
  <div class="frame">
${slides.map(renderSlide).join('\n')}
  </div>
</main>
<footer hidden>
  <button id="previous" aria-label="Previous slide" aria-keyshortcuts="ArrowLeft">${icon('M21 12H3m8-8-8 8 8 8')}</button>
  <span id="counter" aria-hidden="true"></span>
  <span class="sr-only" id="announce" role="status" aria-atomic="true"></span>
  <button id="next" aria-label="Next slide" aria-keyshortcuts="ArrowRight">${icon('M3 12h18m-8-8 8 8-8 8')}</button>
  <button id="zoom" hidden>Zoom</button>
</footer>
<script>(${player.toString()})();</script>
</body>
</html>
`;
}

module.exports = { deckHTML };
