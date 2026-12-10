#!/usr/bin/env node
/**
 * Exports every product shot as PNG and WebP, dark and light, at 2x, plus a
 * 16:10 slide crop for the console-window shots (PROD-5352).
 *
 *   npm run export:product-shots
 *   npm run export:product-shots -- --only window   # ids containing "window"
 *
 * Uses a dev server that already serves the gallery (PRODUCT_SHOTS_URL, or
 * http://localhost:3004), otherwise starts `next dev` on a free port and stops
 * it afterwards. Opens /internal/product-shots?static=1 so every shot shows
 * its finished state, and writes to product-shots/ (gitignored).
 *
 * First run: `npx playwright install chromium`. See docs/product-shots.md.
 */
import { spawn } from 'node:child_process'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = path.join(ROOT, 'product-shots')
const GALLERY_PATH = '/internal/product-shots?static=1'
const SCALE = 2
const WEBP_QUALITY = 0.92

const onlyIndex = process.argv.indexOf('--only')
const only = onlyIndex > -1 ? process.argv[onlyIndex + 1] : undefined

async function servesGallery(baseUrl) {
  try {
    const res = await fetch(new URL(GALLERY_PATH, baseUrl), {
      signal: AbortSignal.timeout(60_000),
    })
    return res.ok && (await res.text()).includes('data-shots-ready')
  } catch {
    return false
  }
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.unref()
    server.on('error', reject)
    server.listen(0, () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

async function startDevServer() {
  const port = await freePort()
  const baseUrl = `http://localhost:${port}`
  console.log(`Starting next dev on ${baseUrl} …`)
  const child = spawn('npx', ['next', 'dev', '-p', String(port)], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: true,
  })
  let log = ''
  child.stdout.on('data', (d) => (log += d))
  child.stderr.on('data', (d) => (log += d))

  const deadline = Date.now() + 180_000
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`next dev exited early:\n${log}`)
    }
    if (await servesGallery(baseUrl)) return { baseUrl, child }
    await new Promise((r) => setTimeout(r, 1000))
  }
  stop(child)
  throw new Error(`next dev did not serve the gallery in time:\n${log}`)
}

function stop(child) {
  try {
    process.kill(-child.pid, 'SIGTERM')
  } catch {
    // Already gone.
  }
}

async function main() {
  let baseUrl = process.env.PRODUCT_SHOTS_URL ?? 'http://localhost:3004'
  let child
  if (await servesGallery(baseUrl)) {
    console.log(`Using the dev server at ${baseUrl}`)
  } else {
    ;({ baseUrl, child } = await startDevServer())
  }

  const browser = await chromium.launch().catch((err) => {
    if (child) stop(child)
    throw new Error(
      `${err.message}\n\nInstall the browser once with: npx playwright install chromium`
    )
  })
  try {
    const context = await browser.newContext({
      viewport: { width: 1600, height: 1000 },
      deviceScaleFactor: SCALE,
      reducedMotion: 'reduce',
    })
    // Only the gallery's own host: no consent banner, analytics or pixels.
    const { host } = new URL(baseUrl)
    await context.route('**/*', (route) =>
      new URL(route.request().url()).host === host
        ? route.continue()
        : route.abort()
    )

    const page = await context.newPage()
    await page.goto(new URL(GALLERY_PATH, baseUrl).href, {
      waitUntil: 'networkidle',
    })
    // Transparent page so rounded stage corners export as transparent PNG;
    // hide the Next dev indicator so it never lands in a capture.
    await page.addStyleTag({
      content: `html, body, [data-shots-ready] { background: transparent !important; }
        nextjs-portal { display: none !important; }`,
    })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1200)

    const ids = await page.$$eval('[data-shot]', (els) =>
      els.map((el) => el.getAttribute('data-shot'))
    )
    const selected = only ? ids.filter((id) => id.includes(only)) : ids
    if (selected.length === 0) throw new Error('No shots matched.')

    await rm(OUT_DIR, { recursive: true, force: true })
    await mkdir(path.join(OUT_DIR, 'png'), { recursive: true })
    await mkdir(path.join(OUT_DIR, 'webp'), { recursive: true })

    const written = []
    for (const id of selected) {
      const el = page.locator(`[data-shot="${id}"]`)
      // Center it so the whole frame is inside the viewport.
      await el.evaluate((node) =>
        node.scrollIntoView({ block: 'center', inline: 'center' })
      )
      // Clip to the frame's exact CSS size, snapped to the device-pixel grid,
      // so a fractional page offset never adds a stray row or column.
      const box = await el.boundingBox()
      const size = await el.evaluate((node) => ({
        width: node.offsetWidth,
        height: node.offsetHeight,
      }))
      const snap = (v) => Math.round(v * SCALE) / SCALE
      const png = await page.screenshot({
        clip: { x: snap(box.x), y: snap(box.y), ...size },
        omitBackground: true,
        animations: 'disabled',
      })
      const pngPath = path.join(OUT_DIR, 'png', `${id}.png`)
      await writeFile(pngPath, png)

      // Encode WebP in the browser, so there's no image dependency.
      const webpBase64 = await page.evaluate(
        async ({ data, quality }) => {
          const img = new Image()
          img.src = `data:image/png;base64,${data}`
          await img.decode()
          const canvas = document.createElement('canvas')
          canvas.width = img.naturalWidth
          canvas.height = img.naturalHeight
          canvas.getContext('2d').drawImage(img, 0, 0)
          return canvas.toDataURL('image/webp', quality).split(',')[1]
        },
        { data: png.toString('base64'), quality: WEBP_QUALITY }
      )
      const webpPath = path.join(OUT_DIR, 'webp', `${id}.webp`)
      await writeFile(webpPath, Buffer.from(webpBase64, 'base64'))

      written.push(pngPath, webpPath)
      console.log(`  ${path.relative(ROOT, pngPath)}`)
      console.log(`  ${path.relative(ROOT, webpPath)}`)
    }
    console.log(
      `\nExported ${selected.length} shots (${written.length} files) to ${OUT_DIR}`
    )
  } finally {
    await browser.close()
    if (child) stop(child)
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
