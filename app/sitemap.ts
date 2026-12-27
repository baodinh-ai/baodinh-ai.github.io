import type { MetadataRoute } from 'next'
import { enabledLangs, type Lang } from '@/config/site'
import { getPosts, getPostsIn, getProjectsIn } from '@/lib/content'
import { listingPaths, pageTranslations } from '@/lib/languages'
import { absoluteUrl, languageAlternates, routes } from '@/lib/urls'

export const dynamic = 'force-static'

/** Sitemap sinh lúc build cho cả /en/ và /vi/: bỏ nháp và trang 404, mỗi trang kèm link tới bản ngôn ngữ kia. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = []
  const add = (lang: Lang, path: string, lastModified?: string) => {
    const translations = pageTranslations(lang, path)
    const languages = translations ? languageAlternates(translations) : undefined
    entries.push({
      url: absoluteUrl(path),
      ...(lastModified ? { lastModified } : {}),
      ...(languages ? { alternates: { languages } } : {}),
    })
  }

  for (const lang of enabledLangs) {
    const newest = getPosts(lang).find((p) => !p.draft)
    const latest = newest?.updated ?? newest?.date
    const dated = [routes.home(lang), routes.writing(lang)]
    for (const path of listingPaths(lang)) add(lang, path, dated.includes(path) ? latest : undefined)
    for (const post of getPostsIn(lang).filter((p) => !p.draft)) add(lang, post.url, post.updated ?? post.date)
    for (const project of getProjectsIn(lang).filter((p) => !p.draft)) add(lang, project.url, project.date)
  }
  return entries
}
