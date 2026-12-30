import { ReadCount } from '@/components/bookshelf'
import { PostList } from '@/components/post-list'
import { getSeries } from '@/config/series'
import { enabledLangs, type Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { getSeriesChapters, getSeriesPages } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { roman } from '@/lib/roman'
import { chapterTone } from '@/lib/tone'
import { routes } from '@/lib/urls'
import { notFound } from 'next/navigation'

export const dynamicParams = false

export function generateStaticParams() {
  return enabledLangs.flatMap((lang) => getSeriesPages(lang).map((series) => ({ lang, series })))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; series: string }> }) {
  const { lang, series: slug } = (await params) as { lang: Lang; series: string }
  const series = getSeries(slug)
  if (!series) return {}
  return buildMetadata({
    lang,
    title: series.title[lang],
    description: series.description[lang],
    path: routes.series(lang, slug),
  })
}

export default async function SeriesPage({ params }: { params: Promise<{ lang: string; series: string }> }) {
  const { lang, series: slug } = (await params) as { lang: Lang; series: string }
  const series = getSeries(slug)
  if (!series) notFound()
  const dict = getDictionary(lang)
  const chapters = getSeriesChapters(lang, slug)
  const total = chapters.reduce((sum, c) => sum + c.posts.length, 0)

  return (
    <>
      <p className="meta" style={{ margin: '0 0 0.5rem' }}>
        {dict.series.heading} · {t(dict.series.published, { n: total })}
      </p>
      <h1 className="page-title">{series.title[lang]}</h1>
      <p className="page-lead">{series.description[lang]}</p>

      {chapters.map((chapter) => (
        <section key={chapter.number} className="chapter" data-tone={chapterTone(chapter.number)} data-read-group aria-labelledby={`chapter-${chapter.number}`}>
          <header className="chapter-head">
            <h2 id={`chapter-${chapter.number}`}>
              {t(dict.series.chapter, { n: roman(chapter.number) })}: {chapter.title[lang]}
            </h2>
            <p>{chapter.description[lang]}</p>
            <p className="meta">
              {chapter.posts.length > 0 ? t(dict.tags.count, { n: chapter.posts.length }) : dict.series.comingSoon}
              <ReadCount lang={lang} />
            </p>
          </header>
          {chapter.posts.length > 0 && <PostList posts={chapter.posts} lang={lang} headingLevel={3} numbered />}
        </section>
      ))}
    </>
  )
}
