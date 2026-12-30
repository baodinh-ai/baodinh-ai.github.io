import Link from 'next/link'
import { tagLabel } from '@/config/tags'
import type { Lang } from '@/config/site'
import { chapterPostNumber, type Post } from '@/lib/content'
import { routes } from '@/lib/urls'
import { postKey } from './post-figure'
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
  numbered = false,
}: {
  posts: Post[]
  lang: Lang
  /** true: danh sách lọc được; 'items': chỉ gắn dữ liệu lọc cho từng bài, vùng lọc nằm ở thẻ bao ngoài. */
  filterable?: boolean | 'items'
  headingLevel?: 2 | 3 | 4
  /** Đánh số theo thứ tự đọc (các bài của một chương). */
  numbered?: boolean
}) {
  return (
    <ul className="post-cards" data-writing-list={filterable === true || undefined}>
      {posts.map((post, i) => (
        <li
          key={post.slug}
          data-post={postKey(post)}
          data-type={filterable ? post.type : undefined}
          data-tags={filterable ? post.tags.join(' ') : undefined}
          data-search={filterable ? post.tags.map((tag) => tagLabel(tag, lang)).join(' ') : undefined}
        >
          <PostItemView post={post} lang={lang} headingLevel={headingLevel} number={numbered ? chapterPostNumber(posts, i) : undefined} />
        </li>
      ))}
    </ul>
  )
}
