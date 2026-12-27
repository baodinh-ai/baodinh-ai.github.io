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
  { slug: 'computer-vision', label: { vi: 'Thị giác máy tính', en: 'Computer Vision' } },
  { slug: 'retrieval', label: { vi: 'Truy hồi thông tin', en: 'Information Retrieval' } },
  { slug: 'remote-sensing', label: { vi: 'Viễn thám', en: 'Remote Sensing' } },
  { slug: 'ml', label: { vi: 'Machine learning', en: 'Machine Learning' } },
  { slug: 'deep-learning', label: { vi: 'Deep learning', en: 'Deep Learning' } },
  { slug: 'nlp', label: { vi: 'Xử lý ngôn ngữ', en: 'NLP' } },
  { slug: 'llm', label: { vi: 'LLM', en: 'LLM' } },
  { slug: 'agents', label: { vi: 'Agent', en: 'Agents' } },
  { slug: 'ai-agent', label: { vi: 'AI Agent', en: 'AI Agents' } },
  { slug: 'math', label: { vi: 'Toán cho ML', en: 'Mathematics for ML' } },
  { slug: 'linear-algebra', label: { vi: 'Đại số tuyến tính', en: 'Linear algebra' } },
  { slug: 'calculus', label: { vi: 'Giải tích', en: 'Calculus' } },
  { slug: 'probability', label: { vi: 'Xác suất', en: 'Probability' } },
  { slug: 'statistics', label: { vi: 'Thống kê', en: 'Statistics' } },
  { slug: 'classification', label: { vi: 'Phân loại', en: 'Classification' } },
  { slug: 'ensemble', label: { vi: 'Ensemble', en: 'Ensemble methods' } },
  { slug: 'unsupervised', label: { vi: 'Học không giám sát', en: 'Unsupervised learning' } },
  { slug: 'interpretability', label: { vi: 'Giải thích mô hình', en: 'Interpretability' } },
  { slug: 'optimization', label: { vi: 'Tối ưu hóa', en: 'Optimization' } },
  { slug: 'evaluation', label: { vi: 'Đánh giá mô hình', en: 'Model evaluation' } },
  { slug: 'python', label: { vi: 'Python', en: 'Python' } },
  { slug: 'numpy', label: { vi: 'NumPy', en: 'NumPy' } },
  { slug: 'algorithms', label: { vi: 'Thuật toán', en: 'Algorithms' } },
  { slug: 'cs', label: { vi: 'Khoa học máy tính', en: 'Computer Science' } },
  { slug: 'tools', label: { vi: 'Công cụ', en: 'Tools' } },
  { slug: 'paper', label: { vi: 'Đọc paper', en: 'Paper notes' } },
  { slug: 'roadmap', label: { vi: 'Lộ trình học', en: 'Learning roadmap' } },
  { slug: 'blog', label: { vi: 'Chuyện viết blog', en: 'About this blog' } },
]

const tagMap = new Map(tags.map((t) => [t.slug, t]))

export function getTag(slug: string): TagDef | undefined {
  return tagMap.get(slug)
}

/** Nhãn hiển thị (giao diện chỉ còn tiếng Anh); tag lạ (không có trong danh sách) hiện nguyên slug. */
export function tagLabel(slug: string, _lang?: 'vi' | 'en'): string {
  return tagMap.get(slug)?.label.en ?? slug
}
