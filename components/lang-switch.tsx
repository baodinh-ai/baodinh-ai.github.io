import Link from 'next/link'
import type { Lang } from '@/config/site'
import { getDictionary } from '@/i18n'

/** Liên kết sang bản dịch: chỉ hiện trên trang bài có bản dịch (hiện chưa bài nào có). */
export function LangSwitch({ lang, href }: { lang: Lang; href?: string }) {
  if (!href) return null
  const dict = getDictionary(lang)
  const target: Lang = lang === 'vi' ? 'en' : 'vi'
  return (
    <Link href={href} hrefLang={target} lang={target} className="lang-switch">
      {target === 'vi' ? dict.post.readTranslation : dict.post.readEnglish}
    </Link>
  )
}
