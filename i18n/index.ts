import type { Lang } from '@/config/site'
import en from './en.json'

export type Dictionary = typeof en

/**
 * Giao diện site chỉ còn tiếng Anh: trang của bài tiếng Việt cũng dùng chữ giao diện tiếng Anh.
 * vi.json được giữ lại để tham khảo, không còn dùng.
 */
export function getDictionary(_lang?: Lang): Dictionary {
  return en
}

/** Thay {key} trong chuỗi bằng giá trị tương ứng. */
export function t(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}

const enDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

/** Ngày kiểu Mỹ trên toàn site: "Oct 17, 2026". */
export function formatDate(iso: string, _lang?: Lang): string {
  return enDate.format(new Date(iso))
}

/** Ngày dạng YYYY-MM-DD cho thuộc tính datetime của thẻ <time>. */
export function isoDay(iso: string): string {
  return iso.slice(0, 10)
}
