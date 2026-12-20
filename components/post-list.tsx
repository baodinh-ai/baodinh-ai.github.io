import Link from 'next/link'
import { tagLabel } from '@/config/tags'
import type { Lang } from '@/config/site'
import type { Post } from '@/lib/content'
import { routes } from '@/lib/urls'
import { PostItemView } from './post-item-view'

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
  filterable = false,
  headingLevel = 2,
  cards = false,
  children,
}: {
  posts: Post[]
  lang: Lang
  /** true: danh sách lọc được; 'items': chỉ gắn dữ liệu lọc cho từng bài, vùng lọc nằm ở thẻ bao ngoài. */
  filterable?: boolean | 'items'
  headingLevel?: 2 | 3 | 4
  cards?: boolean
  children?: React.ReactNode
}) {
  return (
    <ul className="post-list" data-writing-list={filterable === true || undefined}>
      {posts.map((post) => (
        <li key={post.slug} data-type={filterable ? post.type : undefined} data-tags={filterable ? post.tags.join(' ') : undefined}>
          <PostItemView post={post} lang={lang} headingLevel={headingLevel} card={cards} />
        </li>
      ))}
      {children}
    </ul>
  )
}
