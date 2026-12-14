import { PostList } from '@/components/post-list'
import { WritingFilter } from '@/components/writing-filter'
import { enabledLangs, type Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { getPosts } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { routes } from '@/lib/urls'
import { langParams } from '@/lib/static-params'

export const generateStaticParams = langParams

export async function generateMetadata({ params }: PageProps<'/[lang]/writing'>) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  return buildMetadata({
    lang,
    title: dict.writing.title,
    description: dict.writing.description,
    path: routes.writing(lang),
    translations: Object.fromEntries(enabledLangs.map((l) => [l, routes.writing(l)])),
  })
}

export default async function WritingPage({ params }: PageProps<'/[lang]/writing'>) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  const posts = getPosts(lang)

  return (
    <>
      <h1 className="page-title">{dict.writing.title}</h1>
      <p className="page-lead">{dict.writing.description}</p>
      {posts.length === 0 ? (
        <p className="muted">{dict.writing.noPosts}</p>
      ) : (
        <>
          <WritingFilter posts={posts} lang={lang} />
          <PostList posts={posts} lang={lang} filterable />
        </>
      )}
    </>
  )
}
