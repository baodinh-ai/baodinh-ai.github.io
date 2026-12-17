import 'katex/dist/katex.min.css'
import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteShell } from '@/components/site-shell'
import { defaultLang, siteConfig } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { absoluteUrl, routes } from '@/lib/urls'

const dict = getDictionary(defaultLang)

export const metadata: Metadata = {
  title: `${dict.notFound.title} — ${siteConfig.name}`,
  description: dict.notFound.description,
  robots: { index: false },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
    apple: '/apple-touch-icon.png',
  },
  alternates: {
    types: {
      'application/rss+xml': [{ url: absoluteUrl(routes.rss(defaultLang)), title: t(dict.rss.title, { site: siteConfig.name }) }],
    },
  },
}

/** Trang 404 (tiếng Anh) cho mọi đường dẫn không tồn tại (GitHub Pages phục vụ file 404.html). */
export default function GlobalNotFound() {
  return (
    <SiteShell lang={defaultLang}>
      <div className="not-found">
        <p className="meta">404</p>
        <h1 className="page-title">{dict.notFound.title}</h1>
        <p className="muted">{dict.notFound.description}</p>
        <ul>
          <li>
            <Link href={routes.home(defaultLang)}>{dict.notFound.goHome}</Link>
          </li>
          <li>
            <Link href={routes.writing(defaultLang)}>{dict.notFound.goWriting}</Link>
          </li>
        </ul>
      </div>
    </SiteShell>
  )
}
