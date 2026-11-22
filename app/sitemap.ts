import type { MetadataRoute } from 'next'
import { getSeries } from '@/config/series'
import { enabledLangs } from '@/config/site'
import { getPage, getSeriesPages, getPostTranslation, getPosts, getProjects, getUsedTags } from '@/lib/content'
import { absoluteUrl, languageAlternates, routes } from '@/lib/urls'

export const dynamic = 'force-static'

/** Sitemap sinh lúc build: bỏ nháp và trang 404; cặp bản dịch có hreflang vi/en/x-default. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = []
  const allLangs = Object.fromEntries(enabledLangs.map((l) => [l, '']))

  const add = (path: string, lastModified?: string, translations?: Record<string, string>) => {
    const languages = translations ? languageAlternates(translations) : undefined
    entries.push({
      url: absoluteUrl(path),
      ...(lastModified ? { lastModified } : {}),
      ...(languages ? { alternates: { languages } } : {}),
    })
  }

  for (const lang of enabledLangs) {
    const posts = getPosts(lang).filter((p) => !p.draft)
    const latest = posts[0]?.updated ?? posts[0]?.date
    const each = (fn: (l: typeof lang) => string) => Object.fromEntries(Object.keys(allLangs).map((l) => [l, fn(l as typeof lang)]))

    add(routes.home(lang), latest, each(routes.home))
    add(routes.writing(lang), latest, each(routes.writing))
    if (getPage('about', lang)) {
      const aboutLangs = enabledLangs.filter((l) => getPage('about', l))
      add(routes.about(lang), undefined, Object.fromEntries(aboutLangs.map((l) => [l, routes.about(l)])))
    }
    for (const post of posts) {
      const translation = getPostTranslation(post)
      add(
        post.url,
        post.updated ?? post.date,
        translation && !translation.draft ? { [lang]: post.url, [translation.lang]: translation.url } : undefined,
      )
    }
    for (const slug of getSeriesPages(lang)) {
      if (getSeries(slug)) add(routes.series(lang, slug))
    }
    for (const { slug } of getUsedTags(lang)) add(routes.tag(lang, slug))
    for (const project of getProjects(lang).filter((p) => !p.draft)) add(project.url, project.date)
    if (getProjects(lang).length > 0) add(routes.projects(lang))
  }
  return entries
}
