import type { Metadata } from 'next'
import { siteConfig, type Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { absoluteUrl, languageAlternates, routes } from './urls'

type BuildMetadataOptions = {
  lang: Lang
  /** Tiêu đề trang; tự thêm " — Tên blog". Bỏ trống cho trang chủ. */
  title?: string
  description: string
  /** Đường dẫn trang (bắt đầu và kết thúc bằng /). */
  path: string
  /** Ảnh xem trước (đường dẫn trong site); mặc định là ảnh chung của site. */
  image?: string
  /** Đường dẫn bản dịch theo ngôn ngữ, để khai báo hreflang. */
  translations?: Partial<Record<Lang, string>>
  article?: {
    publishedTime: string
    modifiedTime?: string
    tags?: string[]
  }
  noindex?: boolean
}

/**
 * Metadata đầy đủ cho một trang: title, description, canonical tuyệt đối, hreflang,
 * link RSS, Open Graph và thẻ X (summary_large_image).
 *
 * Next.js ghi đè (không gộp sâu) các object openGraph/alternates/twitter giữa layout và page,
 * nên mỗi trang dựng lại toàn bộ bằng hàm này.
 */
export function buildMetadata({
  lang,
  title,
  description,
  path,
  image,
  translations,
  article,
  noindex,
}: BuildMetadataOptions): Metadata {
  const dict = getDictionary(lang)
  const url = absoluteUrl(path)
  const ogImage = absoluteUrl(image ?? routes.ogImage(lang, 'site'))
  const fullTitle = title ? `${title} — ${siteConfig.name}` : dict.site.homeTitle
  const languages = translations ? languageAlternates(translations) : undefined
  const xHandle = siteConfig.links.x ? `@${siteConfig.links.x}` : undefined

  return {
    title: { absolute: fullTitle },
    description,
    alternates: {
      canonical: url,
      languages,
      types: {
        'application/rss+xml': [{ url: absoluteUrl(routes.rss(lang)), title: t(dict.rss.title, { site: siteConfig.name }) }],
      },
    },
    openGraph: {
      type: article ? 'article' : 'website',
      url,
      title: fullTitle,
      description,
      siteName: siteConfig.name,
      // Bài tiếng Việt giữ locale vi_VN; mọi trang khác là en_US.
      locale: lang === 'vi' ? 'vi_VN' : dict.locale,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title ?? siteConfig.name }],
      ...(article
        ? {
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime ?? article.publishedTime,
            authors: [absoluteUrl(routes.about(lang))],
            tags: article.tags,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage],
      ...(xHandle ? { creator: xHandle, site: xHandle } : {}),
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
