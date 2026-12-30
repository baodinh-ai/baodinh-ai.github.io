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
import { enabledLangs, siteConfig, type Lang } from '@/config/site'

export type { Page, Post, Project }

export const showDrafts = process.env.NODE_ENV === 'development' || process.env.INCLUDE_DRAFTS === '1'

/** Mới nhất trước; cùng ngày thì bài có order lớn hơn (bài sau trong series) đứng trước. */
const byDateDesc = (a: { date: string; order?: number; title: string }, b: { date: string; order?: number; title: string }) =>
  b.date.localeCompare(a.date) || (b.order ?? 0) - (a.order ?? 0) || a.title.localeCompare(b.title)

/** Lọc và sắp xếp một lần khi nạp nội dung. Mỗi bộ có không gian slug riêng. */
function indexContent<T extends Post | Project>(items: T[], compare: (a: T, b: T) => number) {
  const sorted = items.filter((item) => enabledLangs.includes(item.lang) && (showDrafts || !item.draft)).sort(compare)
  const bySlug = new Map(sorted.map((item) => [item.lang + '/' + item.slug, item]))
  const find = (lang: Lang, slug: string) => bySlug.get(lang + '/' + slug)
  const translations = new Map<string, T>()
  for (const item of sorted) {
    if (!item.translationOf) continue
    const other = find(item.lang === 'vi' ? 'en' : 'vi', item.translationOf)
    if (!other) continue
    translations.set(item.url, other)
    translations.set(other.url, item)
  }

  const byLang = {
    en: sorted.filter((item) => item.lang === 'en'),
    vi: sorted.filter((item) => item.lang === 'vi'),
  }
  // Danh sách của mỗi ngôn ngữ kèm cả mục chưa có bản dịch (có ghi chú ngôn ngữ), nên hai bản luôn đủ bài như nhau.
  const listed = {
    en: sorted.filter((item) => item.lang === 'en' || !translations.has(item.url)),
    vi: sorted.filter((item) => item.lang === 'vi' || !translations.has(item.url)),
  }
  return {
    find,
    inLang: (lang: Lang) => byLang[lang],
    list: (lang: Lang) => listed[lang],
    translation: (item: T) => translations.get(item.url),
    translations,
  }
}

const posts = indexContent(allPosts, byDateDesc)
const projects = indexContent(siteConfig.flags.projects ? allProjects : [], (a, b) =>
  Number(b.featured) - Number(a.featured) || byDateDesc(a, b),
)

export const { find: getPost, inLang: getPostsIn, list: getPosts, translation: getPostTranslation } = posts
export const { find: getProject, inLang: getProjectsIn, list: getProjects, translation: getProjectTranslation } = projects

/** Bài và dự án → bản dịch. Bản đồ của cả site (gồm trang danh sách) nằm ở lib/languages.ts. */
export const itemTranslationUrls = Object.fromEntries(
  [...posts.translations, ...projects.translations].map(([url, other]) => [url, other.url]),
)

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

/** Số của bài thứ i trong chương: 1, 2, 3… Riêng chương có bài mở đầu series (order 0) thì đếm từ 0. */
export function chapterPostNumber(posts: Post[], i: number): number {
  return posts[0]?.order === 0 ? i : i + 1
}

/** Số của một bài trong chương của nó, trùng với số trên thẻ bài. */
export function getPostNumber(post: Post): number | undefined {
  const posts = getSeriesChapters(post.lang, post.series ?? '').find((c) => c.number === post.chapter)?.posts ?? []
  const i = posts.indexOf(post)
  return i === -1 ? undefined : chapterPostNumber(posts, i)
}

/** "Bài 0. …": tiêu đề đã ghi số thì không in thêm số bên cạnh. */
export function titleHasNumber(title: string): boolean {
  return /^(Bài|Part) \d+\./.test(title)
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
 * Series được sinh trang trong một ngôn ngữ: series có bài; chưa đăng bài nào thì lấy series
 * đầu tiên để trang chủ có chỗ trỏ tới.
 */
export function getSeriesPages(lang: Lang): string[] {
  const active = getActiveSeries(lang)
  if (active.length === 0 && seriesList.length > 0) return [seriesList[0].slug]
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
