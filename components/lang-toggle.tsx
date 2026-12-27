'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Lang } from '@/config/site'

const NAMES: Record<Lang, string> = { en: 'English', vi: 'Tiếng Việt' }

/**
 * Đổi ngôn ngữ của cả site, có mặt ở mọi trang. Giống menu chính, liên kết được ghi thẳng vào HTML khi build
 * nên không cần JavaScript. Trang chưa có bản dịch thì dẫn về danh sách tương ứng của ngôn ngữ kia.
 * public/site.js nhớ lựa chọn để trang gốc / mở đúng ngôn ngữ.
 */
export function LangToggle({ lang, label, translations }: { lang: Lang; label: string; translations: Record<string, string> }) {
  const pathname = usePathname() ?? ''
  // Trang 404 không thuộc ngôn ngữ nào: coi như đang ở trang chủ.
  const path = pathname.startsWith(`/${lang}/`) ? pathname : `/${lang}/`
  const other = lang === 'vi' ? 'en' : 'vi'
  const section = path.match(/^\/\w+\/(writing|projects)\//)?.[1]
  const hrefs = { [lang]: path, [other]: translations[path] ?? (section ? `/${other}/${section}/` : `/${other}/`) }
  return (
    <nav className="lang-toggle" aria-label={label}>
      {(['en', 'vi'] as const).map((code) => (
        <Link key={code} href={hrefs[code]} hrefLang={code} lang={code} title={NAMES[code]} aria-current={code === lang ? 'true' : undefined}>
          {code.toUpperCase()}
        </Link>
      ))}
    </nav>
  )
}
