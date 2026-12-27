import type { Lang } from '@/config/site'
import en from './en.json'
import vi from './vi.json'

export type Dictionary = typeof en

/** Hai file phải có cùng bộ khóa; thiếu khóa nào trong vi.json thì typecheck báo lỗi. */
const dictionaries: Record<Lang, Dictionary> = { en, vi }

/** Chữ trên giao diện theo ngôn ngữ của trang (/en/... hoặc /vi/...). */
export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang]
}

/** Thay {key} trong chuỗi bằng giá trị tương ứng. */
export function t(template: string, values: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}

const dates: Record<Lang, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }),
  vi: new Intl.DateTimeFormat('vi-VN', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }),
}

/** "Oct 17, 2026" trên trang tiếng Anh, "17 tháng 10, 2026" trên trang tiếng Việt. */
export function formatDate(iso: string, lang: Lang): string {
  return dates[lang].format(new Date(iso))
}

/** Ngày dạng YYYY-MM-DD cho thuộc tính datetime của thẻ <time>. */
export function isoDay(iso: string): string {
  return iso.slice(0, 10)
}
