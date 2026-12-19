import type { MetadataRoute } from 'next'
import { getSeries } from '@/config/series'
import { defaultLang, enabledLangs } from '@/config/site'
import { getPage, getSeriesPages, getPostTranslation, getPosts, getPostsIn, getProjects, getProjectsIn, getUsedTags } from '@/lib/content'
import { absoluteUrl, languageAlternates, routes } from '@/lib/urls'

export const dynamic = 'force-static'

/**
 * Sitemap sinh lúc build: bỏ nháp và trang 404. Trang danh sách chỉ có ở /en/;
 * bài viết nằm ở URL theo ngôn ngữ của bài (/en/writing/... hoặc /vi/writing/...).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = []
  const add = (path: string, lastModified?: string, translations?: Record<string, string>) => {
    const languages = translations ? languageAlternates(translations) : undefined
    entries.push({
      url: absoluteUrl(path),
      ...(lastModified ? { lastModified } : {}),
      ...(languages ? { alternates: { languages } } : {}),
    })
  }

  const lang = defaultLang
  const listed = getPosts(lang).filter((p) => !p.draft)
  const latest = listed[0]?.updated ?? listed[0]?.date
  add(routes.home(lang), latest)
  add(routes.writing(lang), latest)
  if (getPage('about', lang)) add(routes.about(lang))
  for (const slug of getSeriesPages(lang)) {
    if (getSeries(slug)) add(routes.series(lang, slug))
  }
  for (const { slug } of getUsedTags(lang)) add(routes.tag(lang, slug))
  if (getProjects(lang).length > 0) add(routes.projects(lang))

  for (const postLang of enabledLangs) {
    for (const post of getPostsIn(postLang).filter((p) => !p.draft)) {
      const translation = getPostTranslation(post)
      add(
        post.url,
        post.updated ?? post.date,
        translation && !translation.draft ? { [postLang]: post.url, [translation.lang]: translation.url } : undefined,
      )
    }
    for (const project of getProjectsIn(postLang).filter((p) => !p.draft)) add(project.url, project.date)
  }
  return entries
}
