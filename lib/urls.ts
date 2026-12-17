import { defaultLang, enabledLangs, siteConfig, type Lang } from '@/config/site'

/** URL tuyệt đối theo siteUrl (dùng cho canonical, Open Graph, RSS, sitemap). */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  return `${siteConfig.siteUrl}${path.startsWith('/') ? path : `/${path}`}`
}

/*
 * Trang danh sách (trang chủ, bài viết, series, chủ đề, About, RSS) chỉ có ở ngôn ngữ mặc định (/en/),
 * nên các hàm này bỏ qua tham số lang. Bài và dự án giữ URL theo ngôn ngữ của chính nó.
 */
const site = `/${defaultLang}`

export const routes = {
  home: (_lang?: Lang) => `${site}/`,
  writing: (_lang?: Lang) => `${site}/writing/`,
  post: (lang: Lang, slug: string) => `/${lang}/writing/${slug}/`,
  series: (_lang: Lang | undefined, slug: string) => `${site}/series/${slug}/`,
  tag: (_lang: Lang | undefined, slug: string) => `${site}/tags/${slug}/`,
  about: (_lang?: Lang) => `${site}/about/`,
  projects: (_lang?: Lang) => `${site}/projects/`,
  project: (lang: Lang, slug: string) => `/${lang}/projects/${slug}/`,
  rss: (_lang?: Lang) => `${site}/rss.xml`,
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
