import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google'
import type { ReactNode } from 'react'
import { siteConfig, type Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'

/*
 * Font tự host (next/font tải về lúc build, phục vụ từ chính site), chỉ subset latin + vietnamese,
 * font-display: swap. Chỉ 2 độ đậm (400 cho chữ thường, 600 cho tiêu đề/in đậm) để trang nhẹ.
 */
const sans = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '600'],
  style: ['normal'],
  display: 'swap',
  variable: '--font-be-vietnam',
})

const mono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-jetbrains',
  preload: false,
})

/**
 * Đặt theme trước khi trang hiện ra (không nhấp nháy): lựa chọn đã lưu, nếu không thì theo hệ thống.
 * Nút đổi theme và việc theo dõi thay đổi của hệ thống nằm trong public/site.js.
 */
const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;if(d)r.classList.add('dark');r.style.colorScheme=d?'dark':'light'}catch(e){}})()`

/** Khung HTML chung cho mọi trang (kể cả trang 404). */
export function SiteShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const dict = getDictionary(lang)
  const beacon = siteConfig.cloudflareBeaconToken
  return (
    <html lang={lang} className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      {/* App Router: <head> trong root layout là cách chuẩn; quy tắc no-head-element chỉ dành cho Pages Router. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script data-keep dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript>
          <style>{'.js-only{display:none!important}'}</style>
        </noscript>
      </head>
      <body>
        <a href="#main" className="skip-link">
          {dict.skipToContent}
        </a>
        <div className="site">
          <SiteHeader lang={lang} />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter lang={lang} />
        </div>
        <script data-keep src="/site.js" defer />
        {beacon && process.env.NODE_ENV === 'production' && (
          <script data-keep defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: beacon })} />
        )}
      </body>
    </html>
  )
}
