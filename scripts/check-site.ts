/**
 * Kiểm tra bản build tĩnh trong out/ (chạy sau `npm run build`):  npm run check:site
 *
 * - Link nội bộ và neo (#heading) đều trỏ tới trang/phần tử có thật.
 * - Ảnh có alt, có width/height (trang không nhảy khi tải), file ảnh tồn tại.
 * - Nút đổi ngôn ngữ có ở mọi trang và khớp hreflang.
 * - Mỗi trang có <html lang>, <title>, meta description, canonical; ảnh xem trước tồn tại.
 * - JavaScript mỗi trang dưới 100 KB nén (SPEC: Yêu cầu phi chức năng), không còn chunk của Next.
 * - Không còn lỗi KaTeX, không còn khối ```mermaid / ```chart chưa được vẽ.
 * - RSS, sitemap, robots.txt tồn tại và chỉ trỏ tới trang có thật; bài nháp không lọt ra site.
 *
 * Thoát với mã 1 nếu có lỗi (dùng trong .github/workflows/check.yml).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { parse, type HTMLElement } from 'node-html-parser'
import { enabledLangs, siteConfig } from '../config/site'

const OUT = path.join(process.cwd(), 'out')
const JS_BUDGET = 100 * 1024
/** Ước lượng cho beacon Cloudflare Web Analytics (tải từ máy chủ Cloudflare, ~6 KB nén). */
const EXTERNAL_SCRIPT_ESTIMATE = 8 * 1024
const includeDrafts = process.env.INCLUDE_DRAFTS === '1'

const errors: string[] = []
const warnings: string[] = []
const fail = (file: string, message: string) => errors.push(`${file}: ${message}`)

function walk(dir: string, files: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) walk(full, files)
    else files.push(full)
  }
  return files
}

/** Đổi URL (tương đối, tuyệt đối theo siteUrl) thành file trong out/; null nếu là link ngoài. */
function resolveUrl(url: string, fromFile: string): { file: string | null; hash: string; external: boolean } {
  let value = url.trim()
  if (value.startsWith(siteConfig.siteUrl)) value = value.slice(siteConfig.siteUrl.length) || '/'
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return { file: null, hash: '', external: true }

  const hashIndex = value.indexOf('#')
  const hash = hashIndex >= 0 ? decodeURIComponent(value.slice(hashIndex + 1)) : ''
  let pathname = (hashIndex >= 0 ? value.slice(0, hashIndex) : value).split('?')[0]
  if (pathname === '') return { file: fromFile, hash, external: false }

  if (!pathname.startsWith('/')) {
    const fromUrl = '/' + path.relative(OUT, path.dirname(fromFile)).split(path.sep).join('/')
    pathname = path.posix.join(fromUrl, pathname)
  }
  pathname = decodeURIComponent(pathname)
  const candidates = pathname.endsWith('/')
    ? [path.join(OUT, pathname, 'index.html')]
    : [path.join(OUT, pathname), path.join(OUT, pathname, 'index.html'), path.join(OUT, `${pathname}.html`)]
  const file = candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null
  return { file: file ?? candidates[0] + '\u0000missing', hash, external: false }
}

const idCache = new Map<string, Set<string>>()
function idsOf(file: string): Set<string> {
  let ids = idCache.get(file)
  if (!ids) {
    ids = new Set(
      parse(readFileSync(file, 'utf8'))
        .querySelectorAll('[id]')
        .map((el) => el.getAttribute('id')!),
    )
    idCache.set(file, ids)
  }
  return ids
}

function checkTarget(url: string, fromFile: string, rel: string, what: string) {
  const target = resolveUrl(url, fromFile)
  if (target.external) return
  if (!target.file || target.file.endsWith('\u0000missing')) {
    fail(rel, `${what} hỏng: ${url}`)
    return
  }
  if (target.hash && /\.(html|svg)$/.test(target.file) && !idsOf(target.file).has(target.hash)) {
    fail(rel, `${what} trỏ tới neo không tồn tại: ${url}`)
  }
}

function scriptBytes(root: HTMLElement, rel: string): number {
  let total = 0
  for (const script of root.querySelectorAll('script')) {
    const type = script.getAttribute('type')
    if (type === 'application/ld+json') continue
    const src = script.getAttribute('src')
    if (!src) {
      total += gzipSync(script.textContent).length
      continue
    }
    if (src.includes('/_next/')) fail(rel, `còn script của Next.js: ${src}`)
    const target = resolveUrl(src, path.join(OUT, rel))
    if (target.external) total += EXTERNAL_SCRIPT_ESTIMATE
    else if (target.file && existsSync(target.file)) total += gzipSync(readFileSync(target.file)).length
    else fail(rel, `script không tồn tại: ${src}`)
  }
  return total
}

function checkHtml(file: string) {
  const rel = path.relative(OUT, file)
  const html = readFileSync(file, 'utf8')
  const root = parse(html)
  // Trang chuyển hướng tĩnh (trang gốc /, hoặc trang giữ ở slug cũ sau khi đổi slug) chỉ cần lang, title, đích đến.
  const isRedirect = Boolean(root.querySelector('meta[http-equiv="refresh"]'))

  // Thẻ trong <head>
  const htmlLang = root.querySelector('html')?.getAttribute('lang')
  if (!htmlLang) fail(rel, 'thiếu <html lang>')
  const folder = rel.split(path.sep)[0]
  if ((enabledLangs as string[]).includes(folder) && htmlLang !== folder) fail(rel, `<html lang="${htmlLang}"> không khớp thư mục /${folder}/`)
  if (!root.querySelector('title')?.text.trim()) fail(rel, 'thiếu <title>')
  if (!isRedirect && rel !== '404.html') {
    if (!root.querySelector('meta[name="description"]')?.getAttribute('content')?.trim()) fail(rel, 'thiếu meta description')
    if (!root.querySelector('link[rel="canonical"]')) fail(rel, 'thiếu link canonical')
    const ogImage = root.querySelector('meta[property="og:image"]')?.getAttribute('content')
    if (!ogImage) fail(rel, 'thiếu og:image')
    else checkTarget(ogImage, file, rel, 'og:image')
    if (root.querySelectorAll('h1').length !== 1) fail(rel, `cần đúng 1 thẻ <h1>, có ${root.querySelectorAll('h1').length}`)
  }
  if (!isRedirect && !root.querySelector('link[rel="alternate"][type="application/rss+xml"]')) {
    fail(rel, 'thiếu link RSS trong <head>')
  }

  // Đích của trang chuyển hướng
  const refresh = root.querySelector('meta[http-equiv="refresh"]')?.getAttribute('content')
  const refreshUrl = refresh?.match(/url=(.+)$/i)?.[1]?.trim()
  if (refresh && !refreshUrl) fail(rel, `meta refresh thiếu url: ${refresh}`)
  if (refreshUrl) checkTarget(refreshUrl, file, rel, 'chuyển hướng')

  // Link và neo
  for (const a of root.querySelectorAll('a[href]')) checkTarget(a.getAttribute('href')!, file, rel, 'link')
  for (const use of root.querySelectorAll('use[href]')) checkTarget(use.getAttribute('href')!, file, rel, 'SVG')
  const languages = root.querySelectorAll('link[hreflang]').filter((el) => el.getAttribute('hreflang') !== 'x-default')
  const toggle = root.querySelectorAll('.lang-toggle a')
  // Nút đổi ngôn ngữ có ở mọi trang, kể cả trang chưa có bản dịch và trang 404.
  if (!isRedirect && enabledLangs.length > 1 && toggle.length !== enabledLangs.length) fail(rel, 'thiếu nút đổi ngôn ngữ ở header')
  for (const lang of languages) {
    const code = lang.getAttribute('hreflang')
    const link = toggle.find((a) => a.getAttribute('hreflang') === code)
    const url = new URL(lang.getAttribute('href')!, siteConfig.siteUrl)
    if (link?.getAttribute('href') !== url.pathname) fail(rel, `liên kết đổi ngôn ngữ ${code} không khớp hreflang`)
  }
  if (!isRedirect) {
    const expected = rel.startsWith('vi' + path.sep) ? 6 : 3
    if (root.querySelectorAll('link[rel="preload"][as="font"]').length !== expected) {
      fail(rel, `cần tải trước ${expected} font cho ngôn ngữ của trang`)
    }
  }
  for (const link of root.querySelectorAll('link[href]')) {
    const relAttr = link.getAttribute('rel') ?? ''
    if (/preconnect|dns-prefetch/.test(relAttr)) continue
    checkTarget(link.getAttribute('href')!, file, rel, `<link rel="${relAttr}">`)
  }

  // Ảnh
  for (const img of root.querySelectorAll('img')) {
    const src = img.getAttribute('src') ?? ''
    const decorative = img.getAttribute('aria-hidden') === 'true' || img.getAttribute('role') === 'presentation'
    if (img.getAttribute('alt') === undefined) fail(rel, `ảnh thiếu alt: ${src}`)
    else if (!decorative && !img.getAttribute('alt')!.trim()) fail(rel, `ảnh có alt rỗng: ${src}`)
    if (!img.getAttribute('width') || !img.getAttribute('height')) fail(rel, `ảnh thiếu width/height: ${src}`)
    checkTarget(src, file, rel, 'ảnh')
    const srcset = img.getAttribute('srcset')
    if (srcset && !srcset.startsWith('data:')) {
      for (const candidate of srcset.split(/,\s+/)) {
        checkTarget(candidate.trim().split(/\s+/)[0], file, rel, 'ảnh srcset')
      }
    }
  }
  for (const media of root.querySelectorAll('video[src], video[poster], source[src]')) {
    for (const attr of ['src', 'poster']) {
      const value = media.getAttribute(attr)
      if (value) checkTarget(value, file, rel, attr === 'poster' ? 'ảnh poster' : 'video')
    }
  }

  // Nội dung chưa được xử lý
  if (html.includes('katex-error')) fail(rel, 'có công thức KaTeX lỗi (class katex-error)')
  if (/language-(?:mermaid|chart)\b/.test(html)) fail(rel, 'còn khối ```mermaid hoặc ```chart chưa được vẽ')

  // JavaScript
  const bytes = scriptBytes(root, rel)
  if (bytes > JS_BUDGET) fail(rel, `JavaScript ${(bytes / 1024).toFixed(1)} KB nén, vượt ngưỡng 100 KB`)
  return bytes
}

function checkXmlLocations(file: string, pattern: RegExp, what: string) {
  const rel = path.relative(OUT, file)
  const xml = readFileSync(file, 'utf8')
  const urls = [...xml.matchAll(pattern)].map((m) => m[1].replace(/&amp;/g, '&'))
  for (const url of urls) {
    if (!url.startsWith(siteConfig.siteUrl)) fail(rel, `${what} không bắt đầu bằng siteUrl (${siteConfig.siteUrl}): ${url}`)
    else checkTarget(url, file, rel, what)
  }
  return urls.length
}

function main() {
  if (!existsSync(OUT)) {
    console.error('Chưa có thư mục out/ — chạy `npm run build` trước.')
    process.exit(1)
  }
  const files = walk(OUT)
  const htmlFiles = files.filter((f) => f.endsWith('.html'))
  let maxJs = 0
  let maxJsPage = ''
  for (const file of htmlFiles) {
    const bytes = checkHtml(file)
    if (bytes > maxJs) {
      maxJs = bytes
      maxJsPage = path.relative(OUT, file)
    }
  }

  // Chunk JS của Next không còn được dùng (postbuild đã xóa).
  const nextChunks = files.filter((f) => /[\\/]_next[\\/].*\.js$/.test(f))
  if (nextChunks.length) errors.push(`out/_next còn ${nextChunks.length} file JS không dùng`)

  // File phụ trợ
  for (const required of ['404.html', 'robots.txt', 'sitemap.xml', 'site.js', ...enabledLangs.map((l) => `${l}/rss.xml`)]) {
    if (!existsSync(path.join(OUT, required))) errors.push(`thiếu out/${required}`)
  }
  let sitemapCount = 0
  if (existsSync(path.join(OUT, 'sitemap.xml'))) {
    sitemapCount = checkXmlLocations(path.join(OUT, 'sitemap.xml'), /<loc>([^<]+)<\/loc>/g, 'sitemap <loc>')
  }
  for (const lang of enabledLangs) {
    const feed = path.join(OUT, lang, 'rss.xml')
    if (existsSync(feed)) checkXmlLocations(feed, /<link>([^<]+)<\/link>/g, 'RSS <link>')
  }

  // Bài nháp không được có trên site.
  const posts = JSON.parse(readFileSync(path.join(process.cwd(), '.velite', 'posts.json'), 'utf8')) as {
    url: string
    draft: boolean
    lang: string
  }[]
  if (!includeDrafts) {
    for (const post of posts.filter((p) => p.draft)) {
      if (existsSync(path.join(OUT, post.url, 'index.html'))) errors.push(`bài nháp bị xuất ra site: ${post.url}`)
    }
    const sitemap = existsSync(path.join(OUT, 'sitemap.xml')) ? readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8') : ''
    for (const post of posts.filter((p) => p.draft)) {
      if (sitemap.includes(post.url)) errors.push(`bài nháp có trong sitemap: ${post.url}`)
    }
  }
  if (siteConfig.siteUrl.includes('localhost')) {
    warnings.push(`siteUrl đang là ${siteConfig.siteUrl} — bản build này chỉ để thử trên máy.`)
  }

  for (const warning of warnings) console.warn(`⚠ ${warning}`)
  if (errors.length) {
    console.error(`✗ ${errors.length} lỗi:`)
    for (const error of errors) console.error(`  - ${error}`)
    process.exit(1)
  }
  console.log(
    `✓ ${htmlFiles.length} trang HTML, ${sitemapCount} URL trong sitemap: link, neo, ảnh, thẻ head đều ổn.\n` +
      `✓ JavaScript lớn nhất: ${(maxJs / 1024).toFixed(1)} KB nén (${maxJsPage}), ngưỡng 100 KB.`,
  )
}

main()
