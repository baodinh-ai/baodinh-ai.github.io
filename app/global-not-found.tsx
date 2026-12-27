import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteShell } from '@/components/site-shell'
import { defaultLang, enabledLangs, siteConfig } from '@/config/site'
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

/** GitHub Pages dùng một file 404.html cho mọi đường dẫn không tồn tại, nên trang này viết bằng cả hai ngôn ngữ. */
export default function GlobalNotFound() {
  return (
    <SiteShell lang={defaultLang}>
      <div className="not-found">
        <p className="meta">404</p>
        {enabledLangs.map((lang, i) => {
          const { title, description, goHome, goWriting } = getDictionary(lang).notFound
          const Heading = i === 0 ? 'h1' : 'h2'
          return (
            <section key={lang} lang={lang}>
              <Heading className="page-title">{title}</Heading>
              <p className="muted">{description}</p>
              <ul>
                <li>
                  <Link href={routes.home(lang)}>{goHome}</Link>
                </li>
                <li>
                  <Link href={routes.writing(lang)}>{goWriting}</Link>
                </li>
              </ul>
            </section>
          )
        })}
      </div>
    </SiteShell>
  )
}
