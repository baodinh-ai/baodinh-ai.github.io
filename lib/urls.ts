import { defaultLang, enabledLangs, siteConfig, type Lang } from '@/config/site'

/** URL tuyệt đối theo siteUrl (dùng cho canonical, Open Graph, RSS, sitemap). */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  return `${siteConfig.siteUrl}${path.startsWith('/') ? path : `/${path}`}`
}

/** Mọi trang đều nằm dưới tiền tố ngôn ngữ /en/ hoặc /vi/. */
export const routes = {
  home: (lang: Lang) => `/${lang}/`,
  writing: (lang: Lang) => `/${lang}/writing/`,
  post: (lang: Lang, slug: string) => `/${lang}/writing/${slug}/`,
  series: (lang: Lang, slug: string) => `/${lang}/series/${slug}/`,
  tag: (lang: Lang, slug: string) => `/${lang}/tags/${slug}/`,
  about: (lang: Lang) => `/${lang}/about/`,
  projects: (lang: Lang) => `/${lang}/projects/`,
  project: (lang: Lang, slug: string) => `/${lang}/projects/${slug}/`,
  rss: (lang: Lang) => `/${lang}/rss.xml`,
  ogImage: (lang: Lang, name: string) => `/og/${lang}/${name}.png`,
}

/**
 * Bản đồ hreflang cho một trang có bản dịch: { vi: url, en: url, 'x-default': url en }.
 * Trả về undefined khi trang không có bản dịch hoặc nhánh /en đang tắt.
 */
export function languageAlternates(paths: Partial<Record<Lang, string>>): Record<string, string> | undefined {
  const available = enabledLangs.filter((lang) => paths[lang])
  if (available.length < 2) return undefined
  const result: Record<string, string> = {}
  for (const lang of available) result[lang] = absoluteUrl(paths[lang]!)
  result['x-default'] = absoluteUrl(paths[defaultLang] ?? paths[available[0]]!)
  return result
}
