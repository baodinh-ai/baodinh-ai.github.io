import type { Lang } from '@/config/site'
import en from './en.json'
import vi from './vi.json'

export type Dictionary = typeof vi

const dictionaries: Record<Lang, Dictionary> = { vi, en }

export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang]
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

/**
 * Định dạng ngày theo ngôn ngữ (SPEC, mục Song ngữ, ý 6):
 * vi → "17 tháng 10, 2026", en → "Oct 17, 2026".
 */
export function formatDate(iso: string, lang: Lang): string {
  const date = new Date(iso)
  if (lang === 'en') return enDate.format(date)
  return `${date.getUTCDate()} tháng ${date.getUTCMonth() + 1}, ${date.getUTCFullYear()}`
}

/** Ngày dạng YYYY-MM-DD cho thuộc tính datetime của thẻ <time>. */
export function isoDay(iso: string): string {
  return iso.slice(0, 10)
}
