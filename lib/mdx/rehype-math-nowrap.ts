/**
 * Giữ công thức nội dòng ($b$) dính với dấu câu ngay trước/sau nó.
 *
 * KaTeX dựng công thức bằng các inline-block; trình duyệt được phép ngắt dòng ngay sau
 * inline-block, nên "tham số $w$ và $b$)." có thể bị tách thành "… và b" / ")." ở hai dòng.
 * Plugin bọc công thức + dấu câu liền kề trong <span class="math-nowrap"> (white-space: nowrap).
 *
 * Chỉ áp dụng cho công thức ngắn: công thức dài vẫn cần ngắt được ở dấu =, + để không tràn
 * màn hình điện thoại.
 */
import type { Element, ElementContent, Root, Text } from 'hast'

const MAX_TEX_LENGTH = 24
const TRAILING = /^[)\]}.,;:!?…”’"%]+/
const LEADING = /[([{“‘"]+$/

function hasClass(node: ElementContent | Root, name: string): node is Element {
  if (node.type !== 'element') return false
  const className = node.properties?.className
  return Array.isArray(className) && className.includes(name)
}

function texSource(node: Element): string {
  let source = ''
  const walk = (n: ElementContent) => {
    if (n.type === 'element') {
      if (n.tagName === 'annotation') {
        for (const child of n.children) if (child.type === 'text') source += child.value
        return
      }
      n.children.forEach(walk)
    }
  }
  walk(node)
  return source
}

function process(parent: Root | Element) {
  const children = parent.children as ElementContent[]
  for (let i = 0; i < children.length; i++) {
    const node = children[i]
    if (node.type !== 'element') {
      // Thẻ JSX của MDX (<Steps>, <Callout>…) không phải 'element' nhưng vẫn chứa nội dung.
      if ('children' in node && Array.isArray(node.children)) process(node as unknown as Element)
      continue
    }
    if (hasClass(node, 'katex-display')) continue
    if (!hasClass(node, 'katex')) {
      process(node)
      continue
    }
    if (texSource(node).length > MAX_TEX_LENGTH) continue

    const prev = children[i - 1]
    const next = children[i + 1]
    const lead = prev?.type === 'text' ? (prev.value.match(LEADING)?.[0] ?? '') : ''
    const trail = next?.type === 'text' ? (next.value.match(TRAILING)?.[0] ?? '') : ''
    if (!lead && !trail) continue

    const wrapped: ElementContent[] = []
    if (lead) wrapped.push({ type: 'text', value: lead } satisfies Text)
    wrapped.push(node)
    if (trail) wrapped.push({ type: 'text', value: trail } satisfies Text)
    const wrapper: Element = {
      type: 'element',
      tagName: 'span',
      properties: { className: ['math-nowrap'] },
      children: wrapped,
    }

    let start = i
    let removeCount = 1
    if (lead) {
      ;(prev as Text).value = (prev as Text).value.slice(0, -lead.length)
      if ((prev as Text).value === '') {
        start = i - 1
        removeCount++
      }
    }
    if (trail) {
      ;(next as Text).value = (next as Text).value.slice(trail.length)
      if ((next as Text).value === '') removeCount++
    }
    children.splice(start, removeCount, wrapper)
    i = start
  }
}

export default function rehypeMathNowrap() {
  return (tree: Root) => {
    process(tree)
  }
}
