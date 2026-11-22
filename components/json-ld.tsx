/** Dữ liệu cấu trúc schema.org (BlogPosting, Person) cho công cụ tìm kiếm. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" để chuỗi trong JSON không thể đóng thẻ <script>.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
