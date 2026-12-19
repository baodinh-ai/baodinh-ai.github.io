import Link from 'next/link'
import type { Lang } from '@/config/site'
import { getDictionary } from '@/i18n'

/**
 * Link sang bản dịch ở đầu trang bài, chỉ dành cho khi tắt JavaScript.
 * Có JavaScript thì nút EN / VI trên header (components/lang-toggle.tsx) làm việc này.
 */
export function LangSwitch({ lang, href }: { lang: Lang; href?: string }) {
  if (!href) return null
  const dict = getDictionary(lang)
  const target: Lang = lang === 'vi' ? 'en' : 'vi'
  return (
    <noscript>
      <Link href={href} hrefLang={target} lang={target} className="lang-switch">
        {target === 'vi' ? dict.post.readTranslation : dict.post.readEnglish}
      </Link>
    </noscript>
  )
}
