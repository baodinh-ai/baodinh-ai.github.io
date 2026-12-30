import Link from 'next/link'
import { PostList } from '@/components/post-list'
import { ReadCount } from '@/components/bookshelf'
import { WritingFilter } from '@/components/writing-filter'
import { getSeries } from '@/config/series'
import type { Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { getActiveSeries, getPosts, getSeriesChapters } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { roman } from '@/lib/roman'
import { chapterTone } from '@/lib/tone'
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
  })
}

/** Bài trong series xếp theo chương và thứ tự đọc; bài ngoài series để cuối, mới nhất trước. */
export default async function WritingPage({ params }: PageProps<'/[lang]/writing'>) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  const posts = getPosts(lang)
  const series = getActiveSeries(lang).flatMap((slug) => {
    const def = getSeries(slug)
    return def ? [{ def, chapters: getSeriesChapters(lang, slug) }] : []
  })
  const others = posts.filter((post) => !post.series || !series.some(({ def }) => def.slug === post.series))

  return (
    <>
      <h1 className="page-title">{dict.writing.title}</h1>
      <p className="page-lead">{dict.writing.description}</p>
      {posts.length === 0 ? (
        <p className="muted">{dict.writing.noPosts}</p>
      ) : (
        <>
          <WritingFilter posts={posts} lang={lang} />
          <div className="writing-groups" data-writing-list>
            {series.map(({ def, chapters }) => {
              const written = chapters.filter((chapter) => chapter.posts.length > 0)
              const planned = chapters.length - written.length
              return (
                <section key={def.slug} className="writing-series" data-writing-group aria-labelledby={`series-${def.slug}`}>
                  <h2 className="section-title" id={`series-${def.slug}`}>
                    <Link href={routes.series(lang, def.slug)}>{def.title[lang]}</Link>
                  </h2>
                  {written.map((chapter) => (
                    <section
                      key={chapter.number}
                      className="chapter"
                      data-tone={chapterTone(chapter.number)}
                      data-read-group
                      data-writing-group
                      aria-labelledby={`${def.slug}-chapter-${chapter.number}`}
                    >
                      <header className="chapter-head">
                        <h3 className="chapter-title" id={`${def.slug}-chapter-${chapter.number}`}>
                          {t(dict.series.chapter, { n: roman(chapter.number) })}: {chapter.title[lang]}
                        </h3>
                        <p>{chapter.description[lang]}</p>
                        <p className="meta">
                          {t(dict.tags.count, { n: chapter.posts.length })}
                          <ReadCount lang={lang} />
                        </p>
                      </header>
                      <PostList posts={chapter.posts} lang={lang} filterable="items" headingLevel={4} numbered />
                    </section>
                  ))}
                  {planned > 0 && (
                    <p className="muted writing-more">
                      {t(dict.writing.moreChapters, { n: planned })}{' '}
                      <Link href={routes.series(lang, def.slug)}>{dict.writing.outline}</Link>
                    </p>
                  )}
                </section>
              )
            })}
            {others.length > 0 && (
              <section className="writing-series" data-writing-group aria-labelledby="other-posts">
                <h2 className="section-title" id="other-posts">
                  {dict.writing.otherPosts}
                </h2>
                <PostList posts={others} lang={lang} filterable="items" headingLevel={3} />
              </section>
            )}
          </div>
        </>
      )}
    </>
  )
}
