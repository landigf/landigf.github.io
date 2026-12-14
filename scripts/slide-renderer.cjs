'use strict';

const PptxGenJS = require('pptxgenjs');
const sharp = require('sharp');

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const points = px => px * 72 / 96;
const hex = color => color.slice(1).toUpperCase();

const slideCSS = `
@font-face { font-family: Kalam; src: url("assets/intro/kalam.woff2") format("woff2"); font-display:swap }
.slide {
  position: relative;
  width: 1280px;
  height: 720px;
  overflow: hidden;
  isolation: isolate;
  margin: 0;
  padding: 0;
  border: 0;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.slide > [data-kind] {
  position: absolute;
  display: block;
  box-sizing: border-box;
  padding: 0;
  margin: 0;
  border: 0;
  transform-origin: center;
}
.slide [data-kind="rect"] { pointer-events: none }
.slide [data-kind="text"] { white-space: pre-wrap; text-decoration: none; font-synthesis: none }
.slide [data-kind="image"] img { display: block; width: 100%; height: 100%; max-width: none }
.slide a:focus-visible { outline: 4px solid currentColor; outline-offset: 2px; box-shadow: 0 0 0 6px white }
.slide a[data-kind="text"]:hover { text-decoration: underline }
`;

function defaults(element) {
  return {
    font: 'Arial', size: 24, align: 'left', color: '#000000',
    tracking: 0, rotate: 0, opacity: 1, fit: 'cover', fx: 0.5, fy: 0.5,
    ...element,
    line: element.line ?? (element.size ?? 24) * 1.16
  };
}

function renderElement(element) {
  const e = defaults(element);
  const style = [
    `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px`
  ];
  if (e.rotate) style.push(`transform:rotate(${e.rotate}deg)`);
  let body = '';
  switch (e.type) {
    case 'text':
      style.push(
        `font-family:"${e.font}",${e.font === 'Bradley Hand' ? 'Kalam,' : ''}Arial,sans-serif`, `font-size:${e.size}px`, `line-height:${e.line}px`,
        `font-weight:${e.font === 'Arial Black' ? 900 : e.bold ? 700 : 400}`, `font-style:${e.italic ? 'italic' : 'normal'}`,
        `text-align:${e.align}`, `letter-spacing:${e.tracking}px`, `color:${e.color}`
      );
      body = escape(e.text);
      break;
    case 'image':
      body = `<img src="${escape(e.src)}" alt="${escape(e.alt)}" style="object-fit:${e.fit};object-position:${e.fx * 100}% ${e.fy * 100}%">`;
      break;
    case 'rect':
      style.push(`background:${e.color}`, `opacity:${e.opacity}`);
      break;
    default:
      throw new Error(`Unknown slide element: ${e.type}`);
  }
  const tag = e.href ? 'a' : 'div';
  const href = e.href ? ` href="${escape(e.href)}"` : '';
  const aria = e.type === 'rect' ? ' aria-hidden="true"' : '';
  return `<${tag} data-kind="${e.type}"${href}${aria} style="${escape(style.join(';'))}">${body}</${tag}>`;
}

function renderSlide(slide) {
  return `<section class="slide" id="${escape(slide.id)}" aria-label="${escape(slide.title)}" style="background:${slide.bg}">
${slide.elements.map(renderElement).join('\n')}
</section>`;
}

function box({ x, y, w, h, rotate, name }) {
  return { x: x / 96, y: y / 96, w: w / 96, h: h / 96, rotate, objectName: name };
}

// CSS splits leading above and below the text. Impress puts it before the
// first baseline. Match the visible origin using measurements in both engines.
function textBox(e) {
  const em = { 'Arial Black': 1.18, 'Bradley Hand': 0.83, Georgia: 1.08, Arial: 1.08 };
  const offset = ((em[e.font] ?? em.Arial) * e.size - e.line) / 2;
  const angle = e.rotate * Math.PI / 180;
  return box({ ...e, x: e.x - offset * Math.sin(angle), y: e.y + offset * Math.cos(angle) });
}

// Match CSS object-position, which places a fraction of the *spare* width
// and height before the image. Only visible pixels belong in the file.
async function addPicture(slide, e) {
  const image = sharp(e.src);
  const { width, height, hasAlpha } = await image.metadata();
  const contain = e.fit === 'contain';
  const scale = (contain ? Math.min : Math.max)(e.w / width, e.h / height);
  const bounds = { ...e };
  if (contain) {
    bounds.w = width * scale;
    bounds.h = height * scale;
    bounds.x += (e.w - bounds.w) * e.fx;
    bounds.y += (e.h - bounds.h) * e.fy;
  } else {
    const w = Math.round(e.w / scale);
    const h = Math.round(e.h / scale);
    image.extract({
      width: w, height: h,
      left: Math.round((width - w) * e.fx), top: Math.round((height - h) * e.fy)
    });
  }
  const bytes = await (hasAlpha ? image.png() : image.jpeg({ quality: 94 })).toBuffer();
  slide.addImage({
    ...box(bounds), altText: e.alt,
    data: `data:image/${hasAlpha ? 'png' : 'jpeg'};base64,${bytes.toString('base64')}`,
    // PptxGenJS 4 escapes text URLs but writes picture URLs verbatim.
    hyperlink: e.href ? { url: escape(e.href) } : undefined
  });
}

async function writePptx(slides, outputPath) {
  const deck = new PptxGenJS();
  deck.layout = 'LAYOUT_WIDE';
  deck.author = 'Gennaro Francesco Landi';
  deck.title = 'The short version';
  deck.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial', lang: 'en-US' };

  for (const spec of slides) {
    const slide = deck.addSlide();
    slide.background = { color: hex(spec.bg) };
    for (const element of spec.elements) {
      const e = defaults(element);
      switch (e.type) {
        case 'text':
          slide.addText(e.text, {
            ...textBox(e), isTextBox: true, margin: 0, valign: 'top', align: e.align,
            fit: 'none', wrap: true, paraSpaceAfter: 0, paraSpaceBefore: 0,
            fontFace: e.font, fontSize: points(e.size), lineSpacing: points(e.line),
            charSpacing: points(e.tracking), color: hex(e.color),
            bold: !!e.bold, italic: !!e.italic, underline: { style: 'none' },
            hyperlink: e.href ? { url: e.href } : undefined
          });
          break;
        case 'image':
          await addPicture(slide, e);
          break;
        case 'rect':
          slide.addShape(deck.ShapeType.rect, {
            ...box(e), line: { type: 'none' },
            fill: { color: hex(e.color), transparency: Math.round(100 * (1 - e.opacity)) }
          });
          break;
        default:
          throw new Error(`Unknown slide element: ${e.type}`);
      }
    }
    if (spec.notes) slide.addNotes(spec.notes);
  }
  await deck.writeFile({ fileName: outputPath, compression: true });
}

module.exports = { renderSlide, slideCSS, writePptx };
