import Link from 'next/link'
import { Bookshelf } from '@/components/bookshelf'
import { DeskScene } from '@/components/desk-scene'
import { Notebook } from '@/components/notebook'
import { postKey } from '@/components/post-figure'
import { PostItemView } from '@/components/post-item-view'
import { projectCover } from '@/components/project-card'
import { getSeries } from '@/config/series'
import { siteConfig, type Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { getPostNumber, getPosts, getProjects, getSeriesChapters, getSeriesPages } from '@/lib/content'
import { thumbnailProps } from '@/lib/images'
import { buildMetadata } from '@/lib/metadata'
import { roman } from '@/lib/roman'
import { langParams } from '@/lib/static-params'
import { routes } from '@/lib/urls'

export const generateStaticParams = langParams

export async function generateMetadata({ params }: PageProps<'/[lang]'>) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  return buildMetadata({
    lang,
    description: dict.site.description,
    path: routes.home(lang),
  })
}

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  const [newest, ...rest] = getPosts(lang)
  const recent = rest.slice(0, siteConfig.homePostCount - 1)
  const series = getSeriesPages(lang).flatMap((slug) => getSeries(slug) ?? [])[0]
  const chapters = series ? getSeriesChapters(lang, series.slug) : []
  const chapter = newest && chapters.find(({ number }) => newest.series === series?.slug && number === newest.chapter)
  const projects = getProjects(lang).slice(0, 3)

  return (
    <div className="home">
      <section className="room">
        <div className="room-dusk" />
        <DeskScene lang={lang} chapters={chapters} />
        <div className="room-text">
          <h1>{dict.tagline}</h1>
          <p>{dict.home.intro}</p>
        </div>
      </section>
      <p className="desk-note">
        {dict.home.desk} <span className="wide-only">{dict.home.deskBooks} </span>
        <span className="js-only">{dict.home.deskLamp}</span>
      </p>

      <section className="recent" aria-labelledby="recent-title">
        <div className="section-head">
          <h2 id="recent-title">{dict.home.latestHeading}</h2>
          <Link href={routes.writing(lang)}>{dict.home.allPosts}</Link>
        </div>
        {!newest && <p className="muted">{dict.writing.noPosts}</p>}
        {newest && (
          <Notebook
            post={newest}
            chapter={chapter && `${t(dict.series.chapter, { n: roman(chapter.number) })}: ${chapter.title[lang]}`}
            number={getPostNumber(newest)}
            lang={lang}
          />
        )}
        <ul className="post-cards">
          {recent.map((post) => (
            <li key={post.slug} data-post={postKey(post)}>
              <PostItemView post={post} lang={lang} headingLevel={3} />
            </li>
          ))}
        </ul>
      </section>

      {series && <Bookshelf series={series} chapters={chapters} lang={lang} />}

      {projects.length > 0 && (
        <section className="built" aria-labelledby="built-title">
          <div className="section-head">
            <h2 id="built-title">{dict.projects.title}</h2>
            <Link href={routes.projects(lang)}>{dict.home.allProjects}</Link>
          </div>
          <ul>
            {projects.map((project) => {
              const cover = projectCover(project)
              return (
                <li key={project.slug}>
                  {cover && (
                    // eslint-disable-next-line @next/next/no-img-element -- WebP tĩnh, tỉ lệ khung ảnh do CSS quyết định.
                    <img src={cover} {...thumbnailProps(cover, '(max-width: 767px) 100vw, 380px')} width="896" height="504" alt="" aria-hidden="true" loading="lazy" />
                  )}
                  <h3>
                    <Link href={project.url}>{project.title}</Link>
                  </h3>
                  <p>{project.description}</p>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
