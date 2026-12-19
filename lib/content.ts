/**
 * Truy vấn nội dung đã được Velite xử lý (.velite/). Chỉ chạy lúc build (Server Components).
 *
 * Bài nháp (draft: true) không bao giờ xuất hiện trên bản build production.
 * Khi chạy `npm run dev` (hoặc đặt INCLUDE_DRAFTS=1), bài nháp được hiện kèm nhãn "Nháp"
 * để bạn xem thử trên máy trước khi đăng.
 */
import { pages as allPages, posts as allPosts, projects as allProjects } from '#site/content'
import type { Page, Post, Project } from '#site/content'
import { getSeries, seriesList, type SeriesDef } from '@/config/series'
import { defaultLang, enabledLangs, siteConfig, type Lang } from '@/config/site'

export type { Page, Post, Project }

export const showDrafts = process.env.NODE_ENV === 'development' || process.env.INCLUDE_DRAFTS === '1'

const visible = <T extends { draft: boolean }>(item: T) => showDrafts || !item.draft

/** Mới nhất trước; cùng ngày thì bài có order lớn hơn (bài sau trong series) đứng trước. */
const byDateDesc = (a: { date: string; order?: number; title: string }, b: { date: string; order?: number; title: string }) =>
  b.date.localeCompare(a.date) || (b.order ?? 0) - (a.order ?? 0) || a.title.localeCompare(b.title)

/** Bài viết đúng bằng ngôn ngữ này (dùng cho trang bài, bản dịch, bài trước/sau). */
export function getPostsIn(lang: Lang): Post[] {
  return allPosts.filter((p) => p.lang === lang && visible(p)).sort(byDateDesc)
}

/**
 * Bài được liệt kê trên site của một ngôn ngữ. Site mặc định (/en/) liệt kê cả bài tiếng Việt
 * chưa có bản tiếng Anh; bài đã có bản dịch thì chỉ hiện bản tiếng Anh.
 */
export function getPosts(lang: Lang): Post[] {
  const own = getPostsIn(lang)
  if (lang !== defaultLang) return own
  const translated = new Set(own.flatMap((p) => (p.translationOf ? [p.translationOf] : [])))
  const others = allPosts.filter((p) => p.lang !== lang && visible(p) && !translated.has(p.slug))
  return [...own, ...others].sort(byDateDesc)
}

export function getPost(lang: Lang, slug: string): Post | undefined {
  return getPostsIn(lang).find((p) => p.slug === slug)
}

/** Dự án viết đúng bằng ngôn ngữ này (trang chi tiết, bản dịch, sitemap). Nổi bật trước, rồi mới nhất. */
export function getProjectsIn(lang: Lang): Project[] {
  if (!siteConfig.flags.projects) return []
  return allProjects
    .filter((p) => p.lang === lang && visible(p))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || byDateDesc(a, b))
}

/** Dự án được liệt kê: như getPosts, site mặc định liệt kê cả dự án tiếng Việt chưa có bản tiếng Anh. */
export function getProjects(lang: Lang): Project[] {
  const own = getProjectsIn(lang)
  if (lang !== defaultLang || !siteConfig.flags.projects) return own
  const translated = new Set(own.flatMap((p) => (p.translationOf ? [p.translationOf] : [])))
  const others = allProjects.filter((p) => p.lang !== lang && visible(p) && !translated.has(p.slug))
  return [...own, ...others].sort((a, b) => Number(b.featured) - Number(a.featured) || byDateDesc(a, b))
}

export function getProject(lang: Lang, slug: string): Project | undefined {
  return getProjectsIn(lang).find((p) => p.slug === slug)
}

export function getPage(name: string, lang: Lang): Page | undefined {
  return allPages.find((p) => p.name === name && p.lang === lang)
}

/** Các tag đang có bài (đã đăng) trong một ngôn ngữ, kèm số bài, sắp theo số bài giảm dần. */
export function getUsedTags(lang: Lang): { slug: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const post of getPosts(lang)) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug))
}

export type SeriesChapter = SeriesDef['chapters'][number] & { posts: Post[] }

export function getSeriesPosts(lang: Lang, seriesSlug: string): Post[] {
  return getPosts(lang)
    .filter((p) => p.series === seriesSlug)
    .sort((a, b) => (a.chapter ?? 0) - (b.chapter ?? 0) || (a.order ?? 0) - (b.order ?? 0))
}

export function getSeriesChapters(lang: Lang, seriesSlug: string): SeriesChapter[] {
  const series = getSeries(seriesSlug)
  if (!series) return []
  const posts = getSeriesPosts(lang, seriesSlug)
  return series.chapters.map((chapter) => ({
    ...chapter,
    posts: posts.filter((p) => p.chapter === chapter.number),
  }))
}

/** Bài trước và bài sau trong cùng series (theo chương rồi order). */
export function getSeriesNeighbors(post: Post): { prev?: Post; next?: Post } {
  if (!post.series) return {}
  const list = getPostsIn(post.lang)
    .filter((p) => p.series === post.series)
    .sort((a, b) => (a.chapter ?? 0) - (b.chapter ?? 0) || (a.order ?? 0) - (b.order ?? 0))
  const index = list.findIndex((p) => p.slug === post.slug)
  if (index === -1) return {}
  return { prev: list[index - 1], next: list[index + 1] }
}

/**
 * Series được sinh trang trong một ngôn ngữ: series có bài; riêng bản mặc định luôn có series
 * đầu tiên (để trang chủ có chỗ trỏ tới ngay cả khi chưa đăng bài nào).
 */
export function getSeriesPages(lang: Lang): string[] {
  const active = getActiveSeries(lang)
  if (lang === defaultLang && active.length === 0 && seriesList.length > 0) return [seriesList[0].slug]
  return active
}

/** Series có ít nhất một bài trong ngôn ngữ này. */
export function getActiveSeries(lang: Lang): string[] {
  const slugs = new Set(getPosts(lang).flatMap((p) => (p.series ? [p.series] : [])))
  return [...slugs].filter((slug) => getSeries(slug))
}

export type RelatedItem = { kind: 'post' | 'project'; title: string; url: string; description: string }

/** Bài/dự án liên quan đã đăng (bỏ qua mục nháp hoặc dự án khi cờ projects tắt). */
export function getRelated(lang: Lang, slugs: string[]): RelatedItem[] {
  const items: RelatedItem[] = []
  for (const slug of slugs) {
    const post = getPost(lang, slug)
    if (post) {
      items.push({ kind: 'post', title: post.title, url: post.url, description: post.description })
      continue
    }
    const project = getProject(lang, slug)
    if (project) items.push({ kind: 'project', title: project.title, url: project.url, description: project.description })
  }
  return items
}

/** Bài viết có related trỏ đến một dự án. */
export function getPostsRelatedTo(lang: Lang, slug: string): Post[] {
  return getPosts(lang).filter((p) => p.related.includes(slug))
}

/**
 * Bản dịch của một bài: hoặc bài này khai báo translationOf, hoặc bài bên kia khai báo
 * translationOf trỏ về bài này. Chỉ trả về khi nhánh ngôn ngữ kia đang bật.
 */
export function getPostTranslation(post: Post): Post | undefined {
  const other: Lang = post.lang === 'vi' ? 'en' : 'vi'
  if (!enabledLangs.includes(other)) return undefined
  if (post.translationOf) return getPost(other, post.translationOf)
  return getPostsIn(other).find((p) => p.translationOf === post.slug)
}

export function getProjectTranslation(project: Project): Project | undefined {
  const other: Lang = project.lang === 'vi' ? 'en' : 'vi'
  if (!enabledLangs.includes(other)) return undefined
  if (project.translationOf) return getProject(other, project.translationOf)
  return getProjectsIn(other).find((p) => p.translationOf === project.slug)
}
