#!/usr/bin/env node
// Uso: node render.js input.svg [output.png] [scala]
// Esporta un SVG in PNG alle sue dimensioni (width/height) moltiplicate per la scala.
const fs = require('fs');
const path = require('path');

async function main() {
  const [input, outArg, scaleArg] = process.argv.slice(2);
  if (!input) throw new Error('Uso: node render.js input.svg [output.png] [scala]');
  const output = outArg || path.join(path.dirname(input), path.parse(input).name + '.png');
  const scale = Number(scaleArg || 1);
  if (!(scale > 0)) throw new Error('La scala deve essere un numero positivo');

  const svg = fs.readFileSync(input, 'utf8');
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ deviceScaleFactor: scale });
    await page.setContent(
      `<style>*{margin:0}body{background:transparent}svg{display:block}</style>${svg.replace(/^\s*<\?xml[^>]*\?>/, '')}`
    );
    const size = await page.evaluate(() => {
      const el = document.querySelector('svg');
      if (!el || !el.hasAttribute('width') || !el.hasAttribute('height')) return null;
      const r = el.getBoundingClientRect();
      return { width: Math.ceil(r.width), height: Math.ceil(r.height) };
    });
    if (!size) throw new Error("L'SVG deve avere width e height espliciti");
    await page.setViewportSize(size);
    await page.screenshot({ path: output, omitBackground: true });
    console.log(`${output} (${size.width * scale}×${size.height * scale})`);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
