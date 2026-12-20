'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

/** Giống menu chính, các liên kết được ghi thẳng vào HTML khi build. */
export function LangToggle({ label, translations }: { label: string; translations: Record<string, string> }) {
  const path = usePathname()
  const other = translations[path]
  if (!other) return null
  const vi = path.startsWith('/vi/')
  return (
    <nav className="lang-toggle" aria-label={label}>
      <Link href={vi ? other : path} hrefLang="en" lang="en" aria-current={!vi ? 'true' : undefined}>
        EN
      </Link>
      <Link href={vi ? path : other} hrefLang="vi" lang="vi" aria-current={vi ? 'true' : undefined}>
        VI
      </Link>
    </nav>
  )
}
