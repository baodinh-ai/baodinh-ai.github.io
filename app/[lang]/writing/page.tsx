import { toPostItemData } from '@/components/post-list'
import { WritingFilter } from '@/components/writing-filter'
import { tagLabel } from '@/config/tags'
import { enabledLangs, type Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { getPosts, getUsedTags } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { routes } from '@/lib/urls'
import { langParams } from '@/lib/static-params'

const TYPE_ORDER = ['article', 'guide', 'note'] as const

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
  const presentTypes = new Set(posts.map((p) => p.type))
  const types = TYPE_ORDER.filter((type) => presentTypes.has(type)).map((type) => ({
    value: type,
    label: dict.types[type],
  }))
  const tags = getUsedTags(lang).map(({ slug }) => ({ value: slug, label: tagLabel(slug, lang) }))

  return (
    <>
      <h1 className="page-title">{dict.writing.title}</h1>
      <p className="page-lead">{dict.writing.description}</p>
      {posts.length === 0 ? (
        <p className="muted">{dict.writing.noPosts}</p>
      ) : (
        <WritingFilter
          items={posts.map((post) => toPostItemData(post, lang))}
          types={types}
          tags={tags}
          labels={{
            type: dict.writing.filterType,
            tag: dict.writing.filterTag,
            all: dict.writing.all,
            showing: dict.writing.showing,
            empty: dict.writing.empty,
            clear: dict.writing.clear,
          }}
        />
      )}
    </>
  )
}
