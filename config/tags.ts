/**
 * Danh sách tag chuẩn. Thêm tag mới ở đây rồi chạy `npm run cms:sync`
 * để cập nhật danh sách chọn trong Pages CMS (.pages.yml).
 *
 * slug: không dấu, chữ thường, nối bằng gạch ngang; xuất hiện trên URL /vi/tags/[slug]/.
 */

export type TagDef = {
  slug: string
  label: { vi: string; en: string }
}

export const tags: TagDef[] = [
  { slug: 'ml', label: { vi: 'Machine learning', en: 'Machine learning' } },
  { slug: 'deep-learning', label: { vi: 'Deep learning', en: 'Deep learning' } },
  { slug: 'nlp', label: { vi: 'Xử lý ngôn ngữ', en: 'NLP' } },
  { slug: 'llm', label: { vi: 'LLM', en: 'LLM' } },
  { slug: 'ai-agent', label: { vi: 'AI Agent', en: 'AI agents' } },
  { slug: 'math', label: { vi: 'Toán cho ML', en: 'Math for ML' } },
  { slug: 'optimization', label: { vi: 'Tối ưu hóa', en: 'Optimization' } },
  { slug: 'evaluation', label: { vi: 'Đánh giá mô hình', en: 'Model evaluation' } },
  { slug: 'python', label: { vi: 'Python', en: 'Python' } },
  { slug: 'numpy', label: { vi: 'NumPy', en: 'NumPy' } },
  { slug: 'algorithms', label: { vi: 'Thuật toán', en: 'Algorithms' } },
  { slug: 'cs', label: { vi: 'Khoa học máy tính', en: 'Computer science' } },
  { slug: 'tools', label: { vi: 'Công cụ', en: 'Tools' } },
  { slug: 'paper', label: { vi: 'Đọc paper', en: 'Paper notes' } },
  { slug: 'roadmap', label: { vi: 'Lộ trình học', en: 'Learning roadmap' } },
  { slug: 'blog', label: { vi: 'Chuyện viết blog', en: 'About this blog' } },
]

const tagMap = new Map(tags.map((t) => [t.slug, t]))

export function getTag(slug: string): TagDef | undefined {
  return tagMap.get(slug)
}

/** Nhãn hiển thị; tag lạ (không có trong danh sách) hiện nguyên slug. */
export function tagLabel(slug: string, lang: 'vi' | 'en'): string {
  return tagMap.get(slug)?.label[lang] ?? slug
}
