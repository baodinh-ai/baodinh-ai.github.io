/** Hoàn thiện bản xuất tĩnh cho GitHub Pages, bao gồm RSS, ảnh chia sẻ và URL cũ. */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { parse } from 'node-html-parser'
import sharp from 'sharp'
import { getSeries } from '../config/series'
import { defaultLang, enabledLangs, siteConfig, type Lang } from '../config/site'
import { getDictionary, t } from '../i18n'
import { getPosts, getPostsIn, type Post } from '../lib/content'
import { thumbnailVariants } from '../lib/images'
import { pngToIco, renderFavicon, renderOgImage } from './og-image'

const OUT = path.join(process.cwd(), 'out')

function walk(dir: string, files: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) walk(full, files)
    else files.push(full)
  }
  return files
}

function absolute(url: string) {
  return `${siteConfig.siteUrl}${url}`
}

/* ------------------------------------------------------------------ */
/* 1. Bỏ runtime Next.js khỏi HTML                                     */
/* ------------------------------------------------------------------ */
function stripNextRuntime(html: string): string {
  return (
    html
      // Mọi <script> trừ script của site (data-keep) và dữ liệu cấu trúc JSON-LD.
      .replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, (tag, attrs: string) =>
        /\bdata-keep\b/.test(attrs) || /type="application\/ld\+json"/.test(attrs) ? tag : '',
      )
      // Preload JS của Next.
      .replace(/<link\b[^>]*>/gi, (tag) =>
        /rel="(?:modulepreload|preload)"/.test(tag) && /as="script"/.test(tag) ? '' : tag,
      )
      .replace(/<link\b[^>]*rel="modulepreload"[^>]*>/gi, '')
      // Thuộc tính đánh dấu không còn cần.
      .replace(/\sdata-keep(?:="[^"]*")?/g, '')
  )
}

/** Next đặt tên WOFF2 theo hash. Dùng dải Unicode trong CSS để nhận diện tập ký tự Latin và tiếng Việt. */
function prepareFonts() {
  const latin = new Set<string>()
  const vietnamese = new Set<string>()
  for (const file of walk(path.join(OUT, '_next/static')).filter((file) => file.endsWith('.css'))) {
    const css = readFileSync(file, 'utf8')
    const dir = '/' + path.relative(OUT, path.dirname(file)).split(path.sep).join('/')
    // Latin Extended cũng chứa ă, đ, ơ, ư. Khai báo bộ tiếng Việt sau cùng để
    // trình duyệt ưu tiên nó và tránh tải thêm Latin Extended cho cùng ký tự.
    const viFaces: string[] = []
    const otherStyles = css.replace(/@font-face\s*\{[^}]+\}/g, (face) => {
      const vi = /U\+1EA0-1EF9/i.test(face)
      const src = face.match(/url\(['"]?([^'")]+\.woff2)/)?.[1]
      if (src && /font-family:\s*['"]?(Be Vietnam Pro|Newsreader)['"]?;/.test(face)) {
        const href = path.posix.resolve(dir, src)
        const link = `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin/>`
        if (/U\+(?:\?\?|0+-0*FF)[,}]/i.test(face)) latin.add(link)
        if (vi) vietnamese.add(link)
      }
      if (!vi) return face
      viFaces.push(face)
      return ''
    })
    if (viFaces.length) writeFileSync(file, otherStyles + viFaces.join(''))
  }
  if (latin.size !== 3 || vietnamese.size !== 3) throw new Error('Không tìm thấy đủ font Be Vietnam Pro (hai độ đậm) và Newsreader trong CSS.')
  return { en: [...latin].join(''), vi: [...latin, ...vietnamese].join('') }
}

async function processHtml() {
  const fonts = prepareFonts()
  const thumbnails = new Set<string>()
  const htmlFiles = walk(OUT).filter((f) => f.endsWith('.html'))
  for (const file of htmlFiles) {
    let html = readFileSync(file, 'utf8')
    html = stripNextRuntime(html)
    const lang = path.relative(OUT, file).split(path.sep)[0] === 'vi' ? 'vi' : 'en'
    html = html.replace('<link rel="stylesheet"', `${fonts[lang]}<link rel="stylesheet"`)
    for (const [, src] of html.matchAll(/<img\b[^>]*\bsrc="(\/images\/thumbnails\/[^"]+\.webp)"/g)) thumbnails.add(src)
    writeFileSync(file, html)
  }
  for (const src of thumbnails) {
    for (const { width, url } of thumbnailVariants(src)) {
      const file = path.join(OUT, url)
      mkdirSync(path.dirname(file), { recursive: true })
      await sharp(path.join(OUT, src)).resize({ width }).webp({ quality: 82 }).toFile(file)
    }
  }
  return htmlFiles.length
}

/* ------------------------------------------------------------------ */
/* 2. RSS toàn văn                                                     */
/* ------------------------------------------------------------------ */
function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function cdata(value: string) {
  return `<![CDATA[${value.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`
}

/** Lấy nội dung bài từ HTML đã build và làm gọn cho trình đọc RSS. */
function feedContent(post: Post): string {
  const file = path.join(OUT, post.url, 'index.html')
  const root = parse(readFileSync(file, 'utf8'))
  const content = root.querySelector('[data-rss-content]')
  if (!content) throw new Error(`Không tìm thấy nội dung bài trong ${file}`)
  const postUrl = absolute(post.url)
  const seeOnSite = 'view on the site'

  // Nút copy, bảng dữ liệu ẩn của biểu đồ: không cần trong RSS.
  for (const node of content.querySelectorAll('.copy-button')) node.remove()
  // KaTeX: giữ MathML (trình đọc RSS hiển thị được), bỏ bản HTML cần CSS riêng.
  for (const node of content.querySelectorAll('.katex-html')) node.remove()
  // Sơ đồ và biểu đồ dùng CSS của site để tô màu → thay bằng liên kết tới bài.
  for (const node of content.querySelectorAll('.diagram, .chart svg, .chart-legend')) {
    const figure = node.closest('figure')
    const caption = figure?.querySelector('figcaption')?.text.trim() || figure?.querySelector('.chart-title')?.text.trim()
    const label = node.classList.contains('diagram') ? 'Diagram' : 'Chart'
    if (node.classList.contains('chart-legend')) {
      node.remove()
      continue
    }
    node.replaceWith(`<p><a href="${postUrl}">[${label}${caption ? `: ${escapeXml(caption)}` : ''} — ${seeOnSite}]</a></p>`)
  }
  // Ảnh chỉ dành cho theme tối: bỏ để không hiện hai lần.
  for (const node of content.querySelectorAll('img.theme-dark-only')) node.remove()

  // URL tuyệt đối cho liên kết và ảnh.
  for (const node of content.querySelectorAll('[href], [src], [poster]')) {
    for (const attr of ['href', 'src', 'poster']) {
      const value = node.getAttribute(attr)
      if (!value) continue
      if (value.startsWith('#')) node.setAttribute(attr, `${postUrl}${value}`)
      else if (value.startsWith('/')) node.setAttribute(attr, absolute(value))
    }
  }
  return content.innerHTML
}

function buildFeed(lang: Lang, posts: Post[]) {
  const dict = getDictionary(lang)
  const feedUrl = absolute(`/${lang}/rss.xml`)
  const items = posts.slice(0, siteConfig.rssPostCount).map((post) => {
    const url = absolute(post.url)
    return [
      '    <item>',
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `      <pubDate>${new Date(post.date).toUTCString()}</pubDate>`,
      `      <description>${escapeXml(post.description)}</description>`,
      ...post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`),
      `      <content:encoded>${cdata(feedContent(post))}</content:encoded>`,
      '    </item>',
    ].join('\n')
  })
  const lastBuild = posts[0] ? new Date(posts[0].updated ?? posts[0].date).toUTCString() : new Date().toUTCString()
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">',
    '  <channel>',
    `    <title>${escapeXml(t(dict.rss.title, { site: siteConfig.name }))}</title>`,
    `    <link>${escapeXml(absolute(`/${lang}/`))}</link>`,
    `    <description>${escapeXml(t(dict.rss.description, { site: siteConfig.name }))}</description>`,
    `    <language>${lang}</language>`,
    `    <lastBuildDate>${lastBuild}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
  mkdirSync(path.join(OUT, lang), { recursive: true })
  writeFileSync(path.join(OUT, lang, 'rss.xml'), xml)
}

/* ------------------------------------------------------------------ */
/* 3. Ảnh xem trước                                                    */
/* ------------------------------------------------------------------ */
async function buildOgImages(lang: Lang, posts: Post[]) {
  const dict = getDictionary(lang)
  const dir = path.join(OUT, 'og', lang)
  mkdirSync(dir, { recursive: true })
  writeFileSync(
    path.join(dir, 'site.png'),
    await renderOgImage({ title: dict.tagline, siteName: siteConfig.name, footer: siteConfig.siteUrl.replace(/^https?:\/\//, '') }),
  )
  let count = 1
  for (const post of posts) {
    if (post.cover) continue // Ảnh cover trong frontmatter ghi đè ảnh tự sinh.
    const series = post.series ? getSeries(post.series) : undefined
    const eyebrow = [dict.types[post.type], series ? series.title.en : null].filter(Boolean).join(' · ')
    const png = await renderOgImage({
      title: post.title.normalize('NFC'),
      eyebrow,
      siteName: siteConfig.name,
      footer: siteConfig.siteUrl.replace(/^https?:\/\//, ''),
    })
    writeFileSync(path.join(dir, `${post.slug}.png`), png)
    count++
  }
  return count
}

/* ------------------------------------------------------------------ */
/* 4. Trang gốc và chuyển hướng từ URL /vi/ cũ                         */
/* ------------------------------------------------------------------ */
function redirectHtml(target: string) {
  const url = absolute(target)
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Moved — ${siteConfig.name}</title>
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="${url}" />
    <meta http-equiv="refresh" content="0; url=${target}" />
  </head>
  <body>
    <p>This page has moved to <a href="${target}">${url}</a>.</p>
  </body>
</html>
`
}

/**
 * Trước đây site chạy ở /vi/: trang chủ, danh sách bài, About, series và chủ đề đều có bản /vi/.
 * Giờ các trang này chỉ còn ở /en/, nên giữ link cũ bằng trang chuyển hướng (GitHub Pages không có 301).
 * Bài tiếng Việt vẫn ở nguyên /vi/writing/<slug>/.
 */
function writeLegacyRedirects() {
  const viPosts = getPostsIn('vi').filter((p) => !p.draft)
  const paths = new Set(['/vi/', '/vi/writing/', '/vi/about/'])
  const series = new Set(viPosts.flatMap((p) => (p.series ? [p.series] : [])))
  for (const slug of series) if (getSeries(slug)) paths.add(`/vi/series/${slug}/`)
  if (series.size === 0) paths.add('/vi/series/ml-den-agent/')
  for (const post of viPosts) for (const tag of post.tags) paths.add(`/vi/tags/${tag}/`)

  let count = 0
  for (const from of paths) {
    const to = from.replace(/^\/vi\//, `/${defaultLang}/`)
    const target = existsSync(path.join(OUT, to, 'index.html')) ? to : `/${defaultLang}/`
    const file = path.join(OUT, from, 'index.html')
    if (existsSync(file)) continue
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, redirectHtml(target))
    count++
  }
  // Trang gốc: phục vụ thẳng trang chủ tiếng Anh (canonical vẫn trỏ về /en/).
  writeFileSync(path.join(OUT, 'index.html'), readFileSync(path.join(OUT, defaultLang, 'index.html')))
  return count
}

/* ------------------------------------------------------------------ */
/* 5. Dọn file                                                         */
/* ------------------------------------------------------------------ */
function cleanUp() {
  let removed = 0
  for (const file of walk(OUT)) {
    const rel = path.relative(OUT, file)
    // Payload RSC (dùng cho điều hướng phía client) và chunk JS của Next: không còn trang nào tải.
    if (path.basename(file) === '.gitkeep') {
      // File giữ thư mục rỗng trong git (ví dụ public/videos), không cần trên site.
      rmSync(file)
    } else if (file.endsWith('.txt') && rel !== 'robots.txt') {
      rmSync(file)
      removed++
    } else if (/^_next[\\/]static[\\/].*\.js$/.test(rel)) {
      rmSync(file)
      removed++
    }
  }
  // Bản sao trang 404 trong thư mục riêng; GitHub Pages chỉ dùng out/404.html.
  for (const dir of ['_not-found', '404']) {
    const full = path.join(OUT, dir)
    if (existsSync(full) && existsSync(path.join(OUT, '404.html'))) rmSync(full, { recursive: true })
  }
  // Thư mục rỗng (ví dụ public/videos chưa có file).
  const removeEmpty = (dir: string): boolean => {
    let empty = true
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name)
      if (statSync(full).isDirectory()) {
        if (!removeEmpty(full)) empty = false
      } else empty = false
    }
    if (empty && dir !== OUT) rmSync(dir, { recursive: true })
    return empty
  }
  removeEmpty(OUT)
  return removed
}

async function main() {
  if (!existsSync(OUT)) throw new Error('Chưa có thư mục out/ — chạy `next build` trước.')
  const pages = await processHtml()
  console.log(`✓ Bỏ runtime Next.js khỏi ${pages} trang HTML`)

  for (const lang of enabledLangs) {
    const published = getPosts(lang).filter((post) => !post.draft)
    buildFeed(lang, published)
    console.log(`✓ RSS /${lang}/rss.xml (${Math.min(published.length, siteConfig.rssPostCount)} bài)`)
    const images = await buildOgImages(lang, getPostsIn(lang))
    console.log(`✓ ${images} ảnh xem trước trong /og/${lang}/`)
  }

  const redirects = writeLegacyRedirects()
  console.log(`✓ Trang gốc / và ${redirects} trang chuyển hướng /vi/ → /${defaultLang}/`)

  const icon = await renderFavicon(siteConfig.name)
  writeFileSync(path.join(OUT, 'favicon.svg'), icon.svg)
  writeFileSync(path.join(OUT, 'favicon.ico'), pngToIco(icon.png32, 32))
  writeFileSync(path.join(OUT, 'apple-touch-icon.png'), icon.png180)
  console.log('✓ Favicon /favicon.svg, /favicon.ico, /apple-touch-icon.png')

  const removed = cleanUp()
  console.log(`✓ Dọn ${removed} file không dùng`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
