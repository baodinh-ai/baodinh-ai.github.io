import Link from 'next/link'
import type { Lang } from '@/config/site'
import { getDictionary } from '@/i18n'

/** Nút chuyển ngôn ngữ: chỉ hiện trên trang có bản dịch, dẫn thẳng tới bản dịch đó. */
export function LangSwitch({ lang, href }: { lang: Lang; href?: string }) {
  if (!href) return null
  const dict = getDictionary(lang)
  const target: Lang = lang === 'vi' ? 'en' : 'vi'
  return (
    <Link href={href} hrefLang={target} lang={target} className="lang-switch">
      {dict.lang.switchTo}
    </Link>
  )
}
