/**
 * Sửa hai chỗ HTML sinh tự động chưa đạt chuẩn truy cập (axe-core, WCAG 2.1 AA):
 *
 * 1. Danh sách việc của GFM (`- [ ] việc cần làm`) sinh <input type="checkbox"> không có nhãn.
 *    → Bọc checkbox và chữ ngay sau nó trong <label>.
 * 2. Công thức khối (.katex-display) cuộn ngang khi dài hơn màn hình điện thoại nhưng không nhận
 *    focus, nên người dùng bàn phím không cuộn được. → Thêm tabindex="0" (như khối code).
 */
import type { Element, ElementContent, Root } from 'hast'

const BLOCK_TAGS = new Set(['p', 'ul', 'ol', 'pre', 'div', 'blockquote', 'table', 'figure', 'details'])

function hasClass(node: ElementContent, name: string): node is Element {
  if (node.type !== 'element') return false
  const className = node.properties?.className
  return Array.isArray(className) && className.includes(name)
}

function isCheckbox(node: ElementContent | undefined): node is Element {
  return node?.type === 'element' && node.tagName === 'input' && node.properties?.type === 'checkbox'
}

/** Trong `parent`, bọc checkbox đầu tiên + các nút nội dòng theo sau vào <label>. */
function labelCheckbox(parent: Element) {
  const index = parent.children.findIndex((child) => isCheckbox(child as ElementContent))
  if (index === -1) return false
  let end = index + 1
  while (end < parent.children.length) {
    const child = parent.children[end] as ElementContent
    if (child.type === 'element' && BLOCK_TAGS.has(child.tagName)) break
    end++
  }
  const label: Element = {
    type: 'element',
    tagName: 'label',
    properties: {},
    children: parent.children.slice(index, end) as ElementContent[],
  }
  parent.children.splice(index, end - index, label)
  return true
}

function walk(node: Root | Element) {
  for (const child of node.children as ElementContent[]) {
    if (child.type === 'element') {
      if (hasClass(child, 'task-list-item')) {
        // Danh sách thưa: <li><p><input> chữ</p></li>; danh sách liền: <li><input> chữ</li>.
        const paragraph = child.children.find(
          (c): c is Element => c.type === 'element' && c.tagName === 'p' && c.children.some((n) => isCheckbox(n)),
        )
        labelCheckbox(paragraph ?? child)
      }
      if (hasClass(child, 'katex-display')) {
        child.properties = { ...child.properties, tabIndex: 0 }
        continue
      }
      walk(child)
    } else if ('children' in child && Array.isArray((child as { children?: unknown }).children)) {
      // Thẻ JSX của MDX (<Steps>, <Callout>…) không phải 'element' nhưng vẫn chứa nội dung.
      walk(child as unknown as Element)
    }
  }
}

export default function rehypeA11y() {
  return (tree: Root) => {
    walk(tree)
  }
}
