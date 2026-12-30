import Link from 'next/link'
import type { Lang } from '@/config/site'
import { formatDate, getDictionary, isoDay, t } from '@/i18n'
import type { Post } from '@/lib/content'
import { chapterTone } from '@/lib/tone'
import { PostFigure } from './post-figure'
import { Thumbnail } from './thumbnail'

/** Bài chưa có bản dịch vẫn nằm trong danh sách của ngôn ngữ kia; bài tiếng Việt thì dùng tiêu đề và mô tả tiếng Anh nếu có. */
export function postHeading(post: Post, lang: Lang) {
  const foreign = post.lang !== lang
  const title = (foreign && post.englishTitle) || post.title
  const description = (foreign && post.englishDescription) || post.description
  return {
    foreign,
    title,
    description,
    attrs: { hrefLang: foreign ? post.lang : undefined, lang: foreign && title === post.title ? post.lang : undefined },
    descriptionLang: foreign && description === post.description ? post.lang : undefined,
  }
}

export function PostMeta({ post, lang }: { post: Post; lang: Lang }) {
  const dict = getDictionary(lang)
  return (
    <p className="meta">
      <time dateTime={isoDay(post.date)}>{formatDate(post.date, lang)}</time>
      <span className="meta-sep" />
      {t(dict.post.readingTime, { n: Math.max(1, post.metadata.readingTime) })}
      {post.lang !== lang && (
        <>
          <span className="meta-sep" />
          {dict.post.otherLanguage}
        </>
      )}
      {post.draft && <span className="badge badge--draft">{dict.post.draft}</span>}
      <ReadMark lang={lang} />
    </p>
  )
}

/** Hiện lên khi bài đã được đọc tới cuối trên máy này (public/site.js, lưu trong localStorage). */
export function ReadMark({ lang }: { lang: Lang }) {
  return (
    <span className="read-mark" data-read-mark hidden suppressHydrationWarning>
      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
        <path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {getDictionary(lang).post.read}
    </span>
  )
}

/** Thẻ của một bài: hình vẽ từ dữ liệu trong bài ở trên, chữ ở dưới, cả thẻ bấm được. */
export function PostItemView({
  post,
  lang,
  headingLevel,
  number,
}: {
  post: Post
  lang: Lang
  headingLevel: 2 | 3 | 4
  /** Thứ tự đọc trong chương. */
  number?: number
}) {
  const Heading = (['h2', 'h3', 'h4'] as const)[headingLevel - 2]
  const { title, description, attrs, descriptionLang } = postHeading(post, lang)
  return (
    <article className="card" data-tone={chapterTone(post.chapter)}>
      <div className="card-figure">
        {post.cover ? <Thumbnail slug={post.slug} cover={post.cover} /> : <PostFigure post={post} />}
        {number !== undefined && (
          <span className="card-number" aria-hidden="true">
            {number}
          </span>
        )}
      </div>
      <div className="card-body">
        <Heading className="post-item-title">
          <Link href={post.url} {...attrs}>
            {title}
          </Link>
        </Heading>
        <p className="post-item-desc" lang={descriptionLang}>
          {description}
        </p>
        <PostMeta post={post} lang={lang} />
      </div>
    </article>
  )
}
