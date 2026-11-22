/**
 * Plugin remark cho phép viết bài nhiều hình ảnh bằng cú pháp Markdown thuần
 * (gõ được ngay trong trình soạn thảo của Pages CMS, không cần JSX):
 *
 * - Ảnh đứng riêng một đoạn: ![mô tả](/images/a.png "Chú thích")  →  <Figure ... />
 * - Hộp lưu ý kiểu GitHub:    > [!NOTE] / [!TIP] / [!IMPORTANT] / [!WARNING] / [!CAUTION]  →  <Callout />
 * - Sơ đồ:                    ```mermaid ... ```  →  <Mermaid />  (vẽ thành SVG lúc build)
 * - Biểu đồ:                  ```chart ... ```    →  <Chart />    (vẽ thành SVG lúc build)
 *
 * Plugin cũng kiểm tra lỗi để build thất bại sớm (site giữ bản cũ): ảnh thiếu alt,
 * ảnh không tồn tại trong public/, sơ đồ sai cú pháp, dữ liệu biểu đồ sai.
 */
import { existsSync } from 'node:fs'
import path from 'node:path'
import type { Blockquote, Code, Image, Paragraph, Parent, PhrasingContent, Root, RootContent } from 'mdast'
import type { MdxJsxAttribute, MdxJsxFlowElement } from 'mdast-util-mdx-jsx'
import { visit, SKIP } from 'unist-util-visit'
import type { VFile } from 'vfile'
import { parseChartSource, ChartSpecError } from '../chart'
import { MermaidError, validateMermaid } from '../mermaid'

const PUBLIC_DIR = path.join(process.cwd(), 'public')

const ALERT_TYPES: Record<string, string> = {
  NOTE: 'note',
  TIP: 'tip',
  IMPORTANT: 'important',
  WARNING: 'warning',
  CAUTION: 'caution',
}

function attr(name: string, value: string | undefined): MdxJsxAttribute[] {
  return value === undefined || value === '' ? [] : [{ type: 'mdxJsxAttribute', name, value }]
}

function jsx(name: string, attributes: MdxJsxAttribute[], children: MdxJsxFlowElement['children'] = []): MdxJsxFlowElement {
  return { type: 'mdxJsxFlowElement', name, attributes, children }
}

function where(file: VFile, node: { position?: { start: { line: number } } }): string {
  const line = node.position?.start.line
  return `${file.path ?? 'MDX'}${line ? `:${line}` : ''}`
}

/** Kiểm tra đường dẫn ảnh/video nội bộ: phải bắt đầu bằng / và file phải có trong public/. */
export function checkLocalMedia(src: string, location: string): void {
  if (/^https?:\/\//.test(src)) return
  if (!src.startsWith('/')) {
    throw new Error(
      `${location}: đường dẫn "${src}" phải bắt đầu bằng "/" (ví dụ /images/ten-anh.png). Ảnh tải lên qua Pages CMS nằm trong public/images và có đường dẫn /images/...`,
    )
  }
  const file = path.join(PUBLIC_DIR, decodeURIComponent(src.split(/[?#]/)[0]))
  if (!file.startsWith(PUBLIC_DIR) || !existsSync(file)) {
    throw new Error(`${location}: không tìm thấy file "${src}" trong thư mục public/.`)
  }
}

/** Đọc caption="..." hoặc title="..." trong meta của khối code: ```mermaid caption="Hình 1" */
function metaCaption(meta: string | null | undefined): string | undefined {
  if (!meta) return undefined
  const match = meta.match(/(?:caption|title)=(?:"([^"]*)"|'([^']*)')/)
  return match ? (match[1] ?? match[2]) : undefined
}

function isWhitespaceText(node: PhrasingContent): boolean {
  return node.type === 'text' && node.value.trim() === ''
}

function transformAlert(node: Blockquote): MdxJsxFlowElement | null {
  const first = node.children[0]
  if (!first || first.type !== 'paragraph') return null
  const head = first.children[0]
  if (!head || head.type !== 'text') return null
  const match = head.value.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*([^\n]*)\n?/)
  if (!match) return null

  const type = ALERT_TYPES[match[1]]
  const title = match[2].trim()
  head.value = head.value.slice(match[0].length)
  if (head.value === '') first.children.shift()
  const children = first.children.length === 0 ? node.children.slice(1) : node.children
  return jsx('Callout', [...attr('type', type), ...attr('title', title)], children as MdxJsxFlowElement['children'])
}

export default function remarkVisuals() {
  return (tree: Root, file: VFile) => {
    // 1. Ảnh: mọi ảnh phải có alt và tồn tại; ảnh đứng riêng một đoạn thành <Figure>.
    visit(tree, 'image', (node: Image) => {
      const location = where(file, node)
      if (!node.alt || node.alt.trim() === '') {
        throw new Error(`${location}: ảnh "${node.url}" thiếu mô tả (alt). Viết ![mô tả ảnh](${node.url}).`)
      }
      checkLocalMedia(node.url, location)
    })

    visit(tree, 'paragraph', (node: Paragraph, index, parent: Parent | undefined) => {
      if (!parent || index === undefined) return
      const content = node.children.filter((child) => !isWhitespaceText(child))
      if (content.length !== 1 || content[0].type !== 'image') return
      const image = content[0]
      parent.children[index] = jsx('Figure', [
        ...attr('src', image.url),
        ...attr('alt', image.alt ?? ''),
        ...attr('caption', image.title ?? undefined),
      ]) as RootContent
      return SKIP
    })

    // Ảnh/video viết bằng JSX (<Figure src="..." alt="..." />, <Video src="..." />) cũng được kiểm tra.
    visit(tree, 'mdxJsxFlowElement', (node: MdxJsxFlowElement) => {
      if (node.name !== 'Figure' && node.name !== 'Video') return
      const location = where(file, node)
      const literal = (name: string) => {
        const found = node.attributes.find(
          (a): a is MdxJsxAttribute => a.type === 'mdxJsxAttribute' && a.name === name,
        )
        return typeof found?.value === 'string' ? found.value : undefined
      }
      for (const name of ['src', 'srcDark', 'poster']) {
        const value = literal(name)
        if (value) checkLocalMedia(value, location)
      }
      if (node.name === 'Figure' && !literal('alt')?.trim()) {
        throw new Error(`${location}: <Figure> cần thuộc tính alt mô tả nội dung ảnh.`)
      }
    })

    // 2. Hộp lưu ý kiểu GitHub.
    visit(tree, 'blockquote', (node: Blockquote, index, parent: Parent | undefined) => {
      if (!parent || index === undefined) return
      const callout = transformAlert(node)
      if (callout) parent.children[index] = callout as RootContent
    })

    // 3. Sơ đồ và biểu đồ viết bằng chữ.
    visit(tree, 'code', (node: Code, index, parent: Parent | undefined) => {
      if (!parent || index === undefined) return
      const location = where(file, node)
      if (node.lang === 'mermaid') {
        try {
          validateMermaid(node.value)
        } catch (error) {
          if (error instanceof MermaidError) throw new Error(`${location}: ${error.message}`)
          throw error
        }
        parent.children[index] = jsx('Mermaid', [
          ...attr('code', node.value),
          ...attr('caption', metaCaption(node.meta)),
        ]) as RootContent
        return SKIP
      }
      if (node.lang === 'chart') {
        try {
          parseChartSource(node.value)
        } catch (error) {
          if (error instanceof ChartSpecError) throw new Error(`${location}: biểu đồ lỗi — ${error.message}`)
          throw error
        }
        parent.children[index] = jsx('Chart', [...attr('source', node.value)]) as RootContent
        return SKIP
      }
    })
  }
}
