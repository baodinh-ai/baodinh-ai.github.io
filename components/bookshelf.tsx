/**
 * Kệ sách của series ở trang chủ: mỗi chương một cuốn, chọn cuốn nào thì mục lục chương đó mở ra bên dưới.
 * Các cuốn là nút radio nên dùng được bằng bàn phím và không cần JavaScript; CSS (:has) lo phần hiện mục lục.
 */
import Link from 'next/link'
import type { SeriesDef } from '@/config/series'
import type { Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { chapterPostNumber, titleHasNumber, type SeriesChapter } from '@/lib/content'
import { roman } from '@/lib/roman'
import { chapterTone } from '@/lib/tone'
import { routes } from '@/lib/urls'
import { PostFigure, postKey } from './post-figure'
import { postHeading, ReadMark } from './post-item-view'

/** Chiều cao từng cuốn, theo % kệ. */
const HEIGHTS = [92, 84, 89, 97, 86, 95, 82, 80, 88, 93, 100, 81]

/** "3 of 10 read", public/site.js đếm trong [data-read-group] gần nhất; chưa đọc bài nào thì ẩn. */
export function ReadCount({ lang }: { lang: Lang }) {
  return <span className="read-count" data-read-count={getDictionary(lang).series.progress} hidden suppressHydrationWarning />
}

export function Bookshelf({ series, chapters, lang }: { series: SeriesDef; chapters: SeriesChapter[]; lang: Lang }) {
  const dict = getDictionary(lang)
  return (
    <section className="shelf" aria-labelledby="shelf-title">
      <div className="shelf-top">
        <div className="shelf-intro">
          <h2 id="shelf-title">
            <Link href={routes.series(lang, series.slug)}>{series.title[lang]}</Link>
          </h2>
          <p>{series.description[lang]}</p>
          <p className="shelf-hint">{dict.home.shelf}</p>
        </div>
        <fieldset className="shelf-books">
          <legend className="visually-hidden">{series.title[lang]}</legend>
          {chapters.map((chapter, i) => (
            <div className="shelf-slot" key={chapter.number}>
              <input type="radio" name="book" id={`book-${chapter.number}`} className="visually-hidden" defaultChecked={i === 0} />
              <label
                htmlFor={`book-${chapter.number}`}
                className="book"
                data-tone={chapterTone(chapter.number)}
                data-blank={chapter.posts.length === 0 || undefined}
                style={{ height: `${HEIGHTS[i % HEIGHTS.length]}%` }}
              >
                <span className="book-title">{chapter.title[lang]}</span>
                <span className="book-number" aria-hidden="true">
                  {roman(chapter.number)}
                </span>
              </label>
            </div>
          ))}
        </fieldset>
      </div>
      <div className="shelf-panels">
        {chapters.map((chapter) => (
          <section
            key={chapter.number}
            className="shelf-panel"
            data-chapter={chapter.number}
            data-tone={chapterTone(chapter.number)}
            data-read-group
            aria-labelledby={`shelf-chapter-${chapter.number}`}
          >
            <header>
              <h3 id={`shelf-chapter-${chapter.number}`}>
                {t(dict.series.chapter, { n: roman(chapter.number) })}: {chapter.title[lang]}
              </h3>
              <p>{chapter.description[lang]}</p>
              <p className="meta">
                {chapter.posts.length > 0 ? t(dict.tags.count, { n: chapter.posts.length }) : dict.series.comingSoon}
                <ReadCount lang={lang} />
              </p>
            </header>
            {chapter.posts.length > 0 && (
              <ol className="shelf-list">
                {chapter.posts.map((post, i) => {
                  const { title, attrs } = postHeading(post, lang)
                  return (
                    <li key={post.slug} data-post={postKey(post)}>
                      <Link href={post.url} {...attrs}>
                        <PostFigure post={post} />
                        <span className="shelf-list-title">
                          {!titleHasNumber(title) && <span className="shelf-list-number">{chapterPostNumber(chapter.posts, i)}. </span>}
                          {title}
                        </span>
                        <span className="meta">
                          {t(dict.post.readingTime, { n: Math.max(1, post.metadata.readingTime) })}
                          {post.draft && <span className="badge badge--draft">{dict.post.draft}</span>}
                          <ReadMark lang={lang} />
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ol>
            )}
          </section>
        ))}
      </div>
    </section>
  )
}
