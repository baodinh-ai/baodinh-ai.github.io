import Link from 'next/link'
import { PostList } from '@/components/post-list'
import { SocialLinks } from '@/components/social-links'
import { Thumbnail } from '@/components/thumbnail'
import { WritingFilter } from '@/components/writing-filter'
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
    <div className="home">
      <section aria-labelledby="intro-title" className="intro">
        <div>
          <h1 id="intro-title" className="page-title">
            {dict.tagline}
          </h1>
          <p className="page-lead">{dict.home.intro}</p>
        </div>
        <div className="intro-art" aria-hidden="true">
          <svg width="0" height="0" focusable="false">
            <defs>
              <clipPath id="study-window" clipPathUnits="objectBoundingBox">
                <path d="M.075 0H1V1H.05Q-.006 1 .004 .85L.035 .14Q.04 .033 .075 0Z" />
              </clipPath>
            </defs>
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element -- Ảnh WebP tối ưu sẵn cho bản xuất tĩnh. */}
          <img
            alt=""
            aria-hidden="true"
            src="/images/study-1152.webp"
            srcSet="/images/study-768.webp 768w, /images/study-1152.webp 1152w, /images/study-1911.webp 1911w"
            sizes="(max-width: 899px) 120vw, (max-width: 1199px) 76vw, min(55vw, 922px)"
            width="1911"
            height="823"
            fetchPriority="high"
          />
        </div>
      </section>

      <WritingFilter posts={latest} lang={lang} topicsOnly />
      <section aria-labelledby="latest-title" className="latest">
        <div className="section-heading">
          <h2 id="latest-title" className="section-title">
            {dict.home.latestHeading}
          </h2>
          <Link className="more-link" href={routes.writing(lang)}>
            {dict.home.allPosts} →
          </Link>
        </div>
        {!latest.length && <p className="muted">{dict.writing.noPosts}</p>}
        <PostList posts={latest} lang={lang} filterable headingLevel={3} cards>
          {seriesToShow.map((series) => (
            <li key={`series-${series.slug}`}>
              <article className="post-item series-entry">
                <Thumbnail series slug={series.slug} />
                <span className="post-topic">{dict.home.seriesHeading}</span>
                <h3 className="post-item-title">
                  <Link href={routes.series(lang, series.slug)}>{series.title[lang]}</Link>
                </h3>
                <p className="post-item-desc">{series.description[lang]}</p>
                <Link className="more-link" href={routes.series(lang, series.slug)}>
                  {dict.series.viewSeries} →
                </Link>
                <details className="meta">
                  <summary>
                    {t(dict.series.published, { n: getSeriesPosts(lang, series.slug).length })}
                    <span className="meta-sep" />
                    {t(dict.series.chapterCount, { n: series.chapters.length })}
                  </summary>
                  <ol className="chapter-index">
                    {series.chapters.map((chapter) => (
                      <li key={chapter.number} value={chapter.number}>
                        <Link href={`${routes.series(lang, series.slug)}#chapter-${chapter.number}`}>
                          {chapter.title[lang]}
                        </Link>
                      </li>
                    ))}
                  </ol>
                </details>
              </article>
            </li>
          ))}
        </PostList>
      </section>

      <section className="follow" aria-labelledby="follow-title">
        <h2 id="follow-title" className="section-title">
          {dict.home.followHeading}
        </h2>
        <SocialLinks lang={lang} />
      </section>
    </div>
  )
}
