import 'katex/dist/katex.min.css'
import '../globals.css'
import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { SiteShell } from '@/components/site-shell'
import { defaultLang, isLang, siteConfig } from '@/config/site'

export const dynamicParams = false

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.name,
    template: `%s — ${siteConfig.name}`,
  },
  authors: [{ name: siteConfig.author }],
  creator: siteConfig.author,
  formatDetection: { telephone: false, email: false, address: false },
  // Favicon sinh lúc build trong scripts/postbuild.ts (chữ cái đầu của tên blog).
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
    apple: '/apple-touch-icon.png',
  },
  // Xác minh Google Search Console bằng thẻ meta (đặt biến GOOGLE_SITE_VERIFICATION trong GitHub Actions).
  ...(siteConfig.googleSiteVerification ? { verification: { google: siteConfig.googleSiteVerification } } : {}),
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#263e34' },
    { media: '(prefers-color-scheme: dark)', color: '#111b16' },
  ],
}

export default async function LangLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  // Giao diện luôn là tiếng Anh nên <html lang="en">; trang bài tiếng Việt tự đặt lang="vi" cho phần bài.
  return <SiteShell lang={defaultLang}>{children}</SiteShell>
}
