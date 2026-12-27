/**
 * Mỗi trang đều có bản ở ngôn ngữ kia: trang danh sách giữ nguyên đường dẫn sau /en/ và /vi/,
 * còn bài viết và dự án nối với nhau bằng translationOf (slug hai bản có thể khác nhau).
 * Nút đổi ngôn ngữ ở header, hreflang và sitemap cùng đọc bản đồ này.
 */
import { enabledLangs, siteConfig, type Lang } from '@/config/site'
import { getPage, getSeriesPages, getUsedTags, itemTranslationUrls } from './content'
import { routes } from './urls'

/** Đường dẫn các trang danh sách của một ngôn ngữ. */
export function listingPaths(lang: Lang): string[] {
  return [
    routes.home(lang),
    routes.writing(lang),
    ...(getPage('about', lang) ? [routes.about(lang)] : []),
    ...(siteConfig.flags.projects ? [routes.projects(lang)] : []),
    ...getSeriesPages(lang).map((slug) => routes.series(lang, slug)),
    ...getUsedTags(lang).map(({ slug }) => routes.tag(lang, slug)),
  ]
}

function buildTranslationUrls(): Record<string, string> {
  if (enabledLangs.length < 2) return {}
  const urls: Record<string, string> = { ...itemTranslationUrls }
  const vi = new Set(listingPaths('vi'))
  for (const en of listingPaths('en')) {
    const other = en.replace(/^\/en\//, '/vi/')
    if (!vi.has(other)) continue
    urls[en] = other
    urls[other] = en
  }
  return urls
}

/** Đường dẫn trang → đường dẫn bản ngôn ngữ kia. */
export const translationUrls = buildTranslationUrls()

/** Cả hai bản của một trang, theo ngôn ngữ; undefined khi trang chưa có bản dịch. */
export function pageTranslations(lang: Lang, path: string): Record<Lang, string> | undefined {
  const other = translationUrls[path]
  if (!other) return undefined
  return lang === 'en' ? { en: path, vi: other } : { en: other, vi: path }
}
