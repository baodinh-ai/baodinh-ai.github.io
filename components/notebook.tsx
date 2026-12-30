/** Bài mới nhất, như cuốn sổ trên bàn đang mở: trang trái là chữ, trang phải là hình vẽ từ dữ liệu của bài. */
import Link from 'next/link'
import type { Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { titleHasNumber, type Post } from '@/lib/content'
import { chapterTone } from '@/lib/tone'
import { figureCaption, PostFigure, postKey } from './post-figure'
import { postHeading, PostMeta } from './post-item-view'

export function Notebook({ post, chapter, number, lang }: { post: Post; chapter?: string; number?: number; lang: Lang }) {
  const { title, description, attrs, descriptionLang } = postHeading(post, lang)
  const dict = getDictionary(lang)
  const caption = figureCaption(post, lang)
  return (
    <article className="notebook" data-tone={chapterTone(post.chapter)} data-post={postKey(post)}>
      <div className="notebook-page">
        {chapter && (
          <p className="notebook-chapter">
            {chapter}
            {number !== undefined && !titleHasNumber(title) && (
              <>
                <span className="meta-sep" />
                {t(dict.series.post, { n: number })}
              </>
            )}
          </p>
        )}
        <h3>
          <Link href={post.url} {...attrs}>
            {title}
          </Link>
        </h3>
        <p className="notebook-desc" lang={descriptionLang}>
          {description}
        </p>
        <PostMeta post={post} lang={lang} />
        <span className="notebook-open" aria-hidden="true">
          {dict.home.readPost}
        </span>
      </div>
      <figure className="notebook-page notebook-figure">
        <PostFigure post={post} />
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
      <svg className="notebook-pen" viewBox="0 0 300 26" aria-hidden="true" focusable="false">
        <path fill="#14352c" d="M36 4h214q10 0 10 9t-10 9H36z" />
        <path fill="#1f6552" d="M36 4h214q8 0 9.5 5H36z" />
        <path fill="#c79a4b" d="M36 4L8 11.5v3L36 22zM150 3h8v20h-8z" />
        <path fill="#2b2f2d" d="M8 11.5L0 13l8 1.5z" />
        <path fill="#c79a4b" d="M172 1h70q5 0 5 3t-5 3h-70z" />
      </svg>
    </article>
  )
}
