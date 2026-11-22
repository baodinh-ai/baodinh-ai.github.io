import { notFound } from 'next/navigation'
import { PostList } from '@/components/post-list'
import { tagLabel } from '@/config/tags'
import { enabledLangs, type Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { getPosts, getUsedTags } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { routes } from '@/lib/urls'

export const dynamicParams = false

export function generateStaticParams() {
  return enabledLangs.flatMap((lang) => getUsedTags(lang).map(({ slug }) => ({ lang, tag: slug })))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; tag: string }> }) {
  const { lang, tag } = (await params) as { lang: Lang; tag: string }
  const dict = getDictionary(lang)
  const label = tagLabel(tag, lang)
  const translations = Object.fromEntries(
    enabledLangs.filter((l) => getUsedTags(l).some((u) => u.slug === tag)).map((l) => [l, routes.tag(l, tag)]),
  )
  return buildMetadata({
    lang,
    title: t(dict.tags.title, { tag: label }),
    description: t(dict.tags.description, { tag: label }),
    path: routes.tag(lang, tag),
    translations,
  })
}

export default async function TagPage({ params }: { params: Promise<{ lang: string; tag: string }> }) {
  const { lang, tag } = (await params) as { lang: Lang; tag: string }
  const posts = getPosts(lang).filter((post) => post.tags.includes(tag))
  if (posts.length === 0) notFound()
  const dict = getDictionary(lang)
  const label = tagLabel(tag, lang)
  return (
    <>
      <h1 className="page-title">{t(dict.tags.title, { tag: label })}</h1>
      <p className="page-lead">{t(dict.tags.count, { n: posts.length })}</p>
      <PostList posts={posts} lang={lang} />
    </>
  )
}
