import Link from 'next/link'
import { tagLabel } from '@/config/tags'
import type { Lang } from '@/config/site'
import { formatDate, getDictionary, isoDay, t } from '@/i18n'
import type { Post } from '@/lib/content'
import { Thumbnail } from './thumbnail'

export function PostItemView({
  post,
  lang,
  headingLevel,
  card,
}: {
  post: Post
  lang: Lang
  headingLevel: 2 | 3 | 4
  card: boolean
}) {
  const dict = getDictionary(lang)
  const Heading = (['h2', 'h3', 'h4'] as const)[headingLevel - 2]
  // Bài tiếng Việt liệt kê trên site /en/: dùng tiêu đề/mô tả tiếng Anh nếu có, kèm ghi chú "In Vietnamese".
  const foreign = post.lang !== lang
  const title = (foreign && post.englishTitle) || post.title
  const description = (foreign && post.englishDescription) || post.description
  const textLang = title === post.title ? post.lang : lang
  return (
    <article className="post-item">
      {(card || post.cover) && <Thumbnail slug={post.slug} cover={post.cover} />}
      {card && <span className="post-topic">{post.tags.length ? tagLabel(post.tags[0], lang) : dict.types[post.type]}</span>}
      <Heading className="post-item-title">
        <Link href={post.url} hrefLang={foreign ? post.lang : undefined} lang={textLang !== lang ? textLang : undefined}>
          {title}
        </Link>
      </Heading>
      <p className="post-item-desc" lang={(description === post.description ? post.lang : lang) !== lang ? post.lang : undefined}>
        {description}
      </p>
      <p className="meta">
        {card && (
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" fill="none">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M7 2v6m10-6v6M3 11h18m-14 4h2m2 0h2m2 0h2" />
          </svg>
        )}
        <time dateTime={isoDay(post.date)}>{formatDate(post.date, lang)}</time>
        {!card && (
          <>
            <span className="meta-sep" />
            {dict.types[post.type]}
            {post.tags.length > 0 && (
              <span className="post-topic">
                <span className="meta-sep" />
                {tagLabel(post.tags[0], lang)}
              </span>
            )}
          </>
        )}
        <span className="reading-time">
          <span className="meta-sep" />
          {card && (
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" fill="none">
              <circle cx="12" cy="12" r="9.5" />
              <path d="M12 6v6l4 3" />
            </svg>
          )}
          {t(dict.post.readingTime, { n: Math.max(1, post.metadata.readingTime) })}
        </span>
        {foreign && (
          <span className="post-lang">
            <span className="meta-sep" />
            {dict.post.inVietnamese}
          </span>
        )}
        {post.draft && <span className="badge badge--draft">{dict.post.draft}</span>}
      </p>
    </article>
  )
}
