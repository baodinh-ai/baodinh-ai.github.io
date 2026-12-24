/**
 * Vẽ sơ đồ Mermaid thành SVG lúc build bằng beautiful-mermaid (không cần trình duyệt,
 * không cần JavaScript phía người đọc).
 *
 * SVG gốc của thư viện có ba điểm không hợp với trang tĩnh nhiều sơ đồ, nên được xử lý lại:
 * 1. @import font từ Google Fonts → bỏ, dùng font của site.
 * 2. CSS trong <style> áp cho mọi <svg>/<text> trên trang → gắn phạm vi vào id riêng của sơ đồ.
 * 3. id (marker mũi tên, node) trùng nhau giữa các sơ đồ → thêm tiền tố riêng.
 */
import { createHash } from 'node:crypto'
import { renderMermaidSVG } from 'beautiful-mermaid'

/** Hệ số phóng khi hiển thị sơ đồ. */
const DISPLAY_SCALE = 1.25
/** Bề rộng tối thiểu (px) khi khung hẹp, để chữ trong sơ đồ không quá nhỏ trên điện thoại. */
const MIN_WIDTH = 480

export class MermaidError extends Error {}

const SUPPORTED = /^(graph|flowchart|stateDiagram(-v2)?|sequenceDiagram|classDiagram|erDiagram|xychart-beta)\b/

/** Màu lấy từ biến CSS của site nên đổi theo theme sáng/tối mà không cần vẽ lại. */
const THEME = {
  bg: 'var(--color-bg)',
  fg: 'var(--color-fg)',
  accent: 'var(--color-accent)',
  transparent: true,
  font: 'Be Vietnam Pro',
} as const

function scopeCss(css: string, scope: string): string {
  return (
    css
      // Bỏ @import (font từ Google Fonts).
      .replace(/@import[^;]+;/g, '')
      // Dùng font của site thay cho font thư viện chọn.
      .replace(/font-family:[^;}]+;?/g, 'font-family: var(--font-sans), system-ui, sans-serif;')
      // Gắn phạm vi cho từng selector: "svg" → "#scope", ".a, path.b" → "#scope .a, #scope path.b".
      .replace(/(^|})\s*([^{}@][^{}]*)\{/g, (_match, close: string, selectorList: string) => {
        const scoped = selectorList
          .split(',')
          .map((selector) => selector.trim())
          .filter(Boolean)
          .map((selector) => {
            if (selector === 'svg') return `#${scope}`
            if (selector.startsWith('svg ')) return `#${scope} ${selector.slice(4)}`
            if (selector.startsWith(':root')) return `#${scope}`
            return `#${scope} ${selector}`
          })
          .join(', ')
        return `${close}\n${scoped} {`
      })
  )
}

function prefixIds(svg: string, prefix: string): string {
  const ids = new Set<string>()
  for (const match of svg.matchAll(/\sid="([^"]+)"/g)) ids.add(match[1])
  let out = svg.replace(/\sid="([^"]+)"/g, (_m, id: string) => ` id="${prefix}-${id}"`)
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    out = out
      .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${prefix}-${id})`)
      .replace(new RegExp(`href="#${escaped}"`, 'g'), `href="#${prefix}-${id}"`)
  }
  return out
}

const seenScopes = new Map<string, number>()

export type RenderedMermaid = {
  svg: string
  width: number
  height: number
}

/** Kiểm tra cú pháp; dùng trong plugin remark để build thất bại sớm với thông báo rõ ràng. */
export function validateMermaid(code: string): void {
  renderMermaid(code)
}

export function renderMermaid(code: string, label = 'Sơ đồ'): RenderedMermaid {
  const source = code.replace(/\r\n?/g, '\n').trim()
  if (!SUPPORTED.test(source)) {
    throw new MermaidError(
      'Sơ đồ Mermaid phải bắt đầu bằng một trong: graph/flowchart, sequenceDiagram, stateDiagram-v2, classDiagram, erDiagram, xychart-beta.',
    )
  }
  let raw: string
  try {
    raw = renderMermaidSVG(source, THEME)
  } catch (error) {
    throw new MermaidError(`Sơ đồ Mermaid lỗi cú pháp: ${(error as Error).message}`)
  }

  const hash = createHash('sha1').update(source).digest('hex').slice(0, 10)
  // Cùng một sơ đồ xuất hiện hai lần trên một trang vẫn có id khác nhau.
  const seen = seenScopes.get(hash) ?? 0
  seenScopes.set(hash, seen + 1)
  const scope = seen === 0 ? `mmd-${hash}` : `mmd-${hash}-${seen}`
  let svg = prefixIds(raw, scope)
  svg = svg.replace(/<style>([\s\S]*?)<\/style>/g, (_m, css: string) => `<style>${scopeCss(css, scope)}</style>`)

  const open = svg.match(/<svg\b[^>]*>/)
  if (!open) throw new MermaidError('Không đọc được SVG do beautiful-mermaid tạo ra.')
  const width = Number(open[0].match(/\swidth="([\d.]+)"/)?.[1] ?? 0)
  const height = Number(open[0].match(/\sheight="([\d.]+)"/)?.[1] ?? 0)
  // Thẻ <svg> gốc: thêm id phạm vi, bỏ width/height cố định để co giãn theo khung.
  const escapedLabel = label.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  let newOpen = open[0]
    .replace(/\swidth="[^"]*"/, '')
    .replace(/\sheight="[^"]*"/, '')
    .replace('<svg', `<svg id="${scope}" role="img" aria-label="${escapedLabel}"`)
  // Hiển thị lớn hơn kích thước gốc 25% (chữ gốc của beautiful-mermaid ~11–13px, nhỏ so với chữ bài 18px);
  // vẫn co lại khi khung hẹp hơn nhờ max-width: 100% trong CSS.
  // Trên màn hình hẹp không co nhỏ hơn MIN_WIDTH (chữ sẽ không đọc được) — khung .diagram cuộn ngang.
  const displayWidth = Math.round(width * DISPLAY_SCALE)
  const sizeStyle = `width:${displayWidth}px;min-width:${Math.min(Math.round(width), MIN_WIDTH)}px;`
  newOpen = /\sstyle="/.test(newOpen)
    ? newOpen.replace(/\sstyle="/, ` style="${sizeStyle}`)
    : newOpen.replace('<svg', `<svg style="${sizeStyle}"`)
  svg = svg.replace(open[0], newOpen)

  return { svg, width, height }
}
