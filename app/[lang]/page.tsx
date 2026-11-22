import Link from 'next/link'
import { PostList } from '@/components/post-list'
import { SocialLinks } from '@/components/social-links'
import { getSeries } from '@/config/series'
import { enabledLangs, siteConfig, type Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { getPosts, getSeriesPages, getSeriesPosts } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { routes } from '@/lib/urls'
import { langParams } from '@/lib/static-params'

export const generateStaticParams = langParams

export async function generateMetadata({ params }: PageProps<'/[lang]'>) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  return buildMetadata({
    lang,
    description: `${dict.tagline} ${dict.home.intro}`.slice(0, 300),
    path: routes.home(lang),
    translations: Object.fromEntries(enabledLangs.map((l) => [l, routes.home(l)])),
  })
}

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  const latest = getPosts(lang).slice(0, siteConfig.homePostCount)
  const seriesToShow = getSeriesPages(lang)
    .map((slug) => getSeries(slug))
    .filter((s) => s !== undefined)

  return (
    <>
      <section aria-labelledby="intro-title">
        <h1 id="intro-title" className="page-title">
          {dict.tagline}
        </h1>
        <p className="page-lead">{dict.home.intro}</p>
      </section>

      {seriesToShow.length > 0 && (
        <section aria-labelledby="series-title">
          <h2 id="series-title" className="section-title">
            {dict.home.seriesHeading}
          </h2>
          {seriesToShow.map((series) => {
            const count = getSeriesPosts(lang, series.slug).length
            return (
              <div className="card" key={series.slug}>
                <h3>
                  <Link href={routes.series(lang, series.slug)}>{series.title[lang]}</Link>
                </h3>
                <p className="muted">{series.description[lang]}</p>
                <p className="meta">
                  {t(dict.series.published, { n: count })}
                  <span className="meta-sep" />
                  {t(dict.series.chapterCount, { n: series.chapters.length })}
                </p>
                <p>
                  <Link href={routes.series(lang, series.slug)}>{dict.series.viewSeries} →</Link>
                </p>
              </div>
            )
          })}
        </section>
      )}

      <section aria-labelledby="latest-title">
        <h2 id="latest-title" className="section-title">
          {dict.home.latestHeading}
        </h2>
        {latest.length > 0 ? (
          <PostList posts={latest} lang={lang} compact headingLevel={3} />
        ) : (
          <p className="muted">{dict.writing.noPosts}</p>
        )}
        <p>
          <Link href={routes.writing(lang)}>{dict.home.allPosts} →</Link>
        </p>
      </section>

      <section aria-labelledby="follow-title">
        <h2 id="follow-title" className="section-title">
          {dict.home.followHeading}
        </h2>
        <SocialLinks lang={lang} />
      </section>
    </>
  )
}
