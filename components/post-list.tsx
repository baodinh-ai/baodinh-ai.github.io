import Link from 'next/link'
import { tagLabel } from '@/config/tags'
import type { Lang } from '@/config/site'
import { formatDate, getDictionary, isoDay } from '@/i18n'
import type { Post } from '@/lib/content'
import { routes } from '@/lib/urls'
import { PostItemView, type PostItemData } from './post-item-view'

export function toPostItemData(post: Post, lang: Lang): PostItemData {
  const dict = getDictionary(lang)
  return {
    slug: post.slug,
    url: post.url,
    title: post.title,
    description: post.description,
    type: post.type,
    typeLabel: dict.types[post.type],
    tags: post.tags,
    dateIso: isoDay(post.date),
    dateLabel: formatDate(post.date, lang),
    draftLabel: post.draft ? dict.post.draft : undefined,
  }
}

export function TagLinks({ tags, lang }: { tags: string[]; lang: Lang }) {
  return (
    <ul className="tag-list">
      {tags.map((tag) => (
        <li key={tag}>
          <Link href={routes.tag(lang, tag)}>{tagLabel(tag, lang)}</Link>
        </li>
      ))}
    </ul>
  )
}

export function PostList({
  posts,
  lang,
  compact = false,
  headingLevel = 2,
}: {
  posts: Post[]
  lang: Lang
  compact?: boolean
  headingLevel?: 2 | 3
}) {
  return (
    <ul className={`post-list${compact ? ' post-list--compact' : ''}`}>
      {posts.map((post) => (
        <li key={post.slug}>
          <PostItemView item={toPostItemData(post, lang)} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}
