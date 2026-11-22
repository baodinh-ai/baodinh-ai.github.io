import { renderMermaid } from '@/lib/mermaid'

/** Sơ đồ Mermaid vẽ thành SVG lúc build; màu theo biến CSS nên tự đổi theo theme sáng/tối. */
export function Mermaid({ code, caption, label }: { code: string; caption?: string; label?: string }) {
  const { svg, width } = renderMermaid(code, label ?? caption ?? 'Sơ đồ')
  return (
    <figure className="figure">
      {/* SVG do beautiful-mermaid tạo lúc build từ nội dung trong repo. */}
      {/* Sơ đồ rộng cuộn ngang trên điện thoại → khung nhận focus để cuộn được bằng bàn phím. */}
      <div className="diagram" tabIndex={width > 300 ? 0 : undefined} dangerouslySetInnerHTML={{ __html: svg }} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
