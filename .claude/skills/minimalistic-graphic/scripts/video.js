#!/usr/bin/env node
// Uso: node video.js input.svg output.(mp4|gif) --durata 6 [--fps 30] [--audio file]
// Esporta un SVG animato (CSS @keyframes o SMIL) fotogramma per fotogramma:
// il tempo è impostato a mano, quindi il risultato non dipende dalla velocità della macchina.
const fs = require('fs');
const { spawn } = require('child_process');
const { once } = require('events');
const { parseArgs } = require('util');

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      durata: { type: 'string' },
      fps: { type: 'string' },
      audio: { type: 'string' },
    },
  });
  const [input, output] = positionals;
  const gif = /\.gif$/i.test(output || '');
  if (!input || !(gif || /\.mp4$/i.test(output || ''))) {
    throw new Error('Uso: node video.js input.svg output.(mp4|gif) --durata 6 [--fps 30] [--audio file]');
  }
  const duration = Number(values.durata);
  const fps = Number(values.fps || (gif ? 20 : 30));
  if (!(duration > 0) || !(fps > 0)) throw new Error('--durata e --fps devono essere numeri positivi');
  if (values.audio && gif) throw new Error("Una GIF non può contenere audio: usa .mp4");
  if (values.audio && !fs.existsSync(values.audio)) throw new Error(`Audio non trovato: ${values.audio}`);
  const frames = Math.max(1, Math.round(duration * fps));

  const svg = fs.readFileSync(input, 'utf8').replace(/^\s*<\?xml[^>]*\?>/, '');
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(`<style>*{margin:0}svg{display:block}</style>${svg}`);
    const info = await page.evaluate(() => {
      const el = document.querySelector('svg');
      if (!el || !el.hasAttribute('width') || !el.hasAttribute('height')) return null;
      const r = el.getBoundingClientRect();
      window.__anims = document.getAnimations();
      window.__anims.forEach((a) => a.pause());
      el.pauseAnimations();
      const smil = el.querySelectorAll('animate,animateTransform,animateMotion,set').length;
      return { width: Math.ceil(r.width), height: Math.ceil(r.height), count: window.__anims.length + smil };
    });
    if (!info) throw new Error("L'SVG deve avere width e height espliciti");
    if (!info.count) throw new Error("L'SVG non contiene animazioni");
    if (!gif && (info.width % 2 || info.height % 2)) throw new Error('Per un MP4 larghezza e altezza devono essere pari');
    await page.setViewportSize({ width: info.width, height: info.height });

    const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', 'pipe:0'];
    if (gif) {
      args.push('-vf', 'split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none', '-loop', '0');
    } else {
      if (values.audio) args.push('-i', values.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad');
      args.push('-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-movflags', '+faststart',
        '-t', String(frames / fps));
    }
    const ff = spawn('ffmpeg', [...args, output], { stdio: ['pipe', 'inherit', 'inherit'] });
    let failed = null;
    const closed = new Promise((resolve) => {
      ff.on('error', (e) => { failed = new Error(`ffmpeg non disponibile: ${e.message}`); resolve(); });
      ff.on('close', (code) => { if (code) failed = failed || new Error(`ffmpeg è terminato con codice ${code}`); resolve(); });
    });
    ff.stdin.on('error', () => {}); // l'errore vero arriva da 'close'

    for (let i = 0; i < frames && !failed; i++) {
      await page.evaluate((s) => {
        window.__anims.forEach((a) => { a.currentTime = s * 1000; });
        document.querySelector('svg').setCurrentTime(s);
      }, i / fps);
      const png = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(png)) await Promise.race([once(ff.stdin, 'drain').catch(() => {}), closed]);
    }
    ff.stdin.end();
    await closed;
    if (failed) throw failed;
    console.log(`${output} (${info.width}×${info.height}, ${(frames / fps).toFixed(2)} s, ${fps} fps)`);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
