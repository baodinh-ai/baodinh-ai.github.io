import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
import { LangSwitch } from '@/components/lang-switch'
import { MDXContent } from '@/components/mdx/mdx-content'
import type { VisualBlock } from '@/components/mdx/visual'
import { TagLinks } from '@/components/post-list'
import { TableOfContents } from '@/components/toc'
import { getSeries } from '@/config/series'
import { enabledLangs, siteConfig, type Lang } from '@/config/site'
import { formatDate, getDictionary, isoDay, t } from '@/i18n'
import { getPost, getPostsIn, getPostTranslation, getRelated, getSeriesNeighbors } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { absoluteUrl, routes } from '@/lib/urls'

export const dynamicParams = false

export function generateStaticParams() {
  return enabledLangs.flatMap((lang) => getPostsIn(lang).map((post) => ({ lang, slug: post.slug })))
}

function postImage(post: { cover?: string; lang: Lang; slug: string }) {
  return post.cover ?? routes.ogImage(post.lang, post.slug)
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = (await params) as { lang: Lang; slug: string }
  const post = getPost(lang, slug)
  if (!post) return {}
  const translation = getPostTranslation(post)
  return buildMetadata({
    lang,
    title: post.title,
    description: post.description,
    path: post.url,
    image: postImage(post),
    translations: translation ? { [lang]: post.url, [translation.lang]: translation.url } : undefined,
    article: { publishedTime: post.date, modifiedTime: post.updated, tags: post.tags },
    noindex: post.draft,
  })
}

export default async function PostPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = (await params) as { lang: Lang; slug: string }
  const post = getPost(lang, slug)
  if (!post) notFound()

  const dict = getDictionary(lang)
  const series = post.series ? getSeries(post.series) : undefined
  const { prev, next } = getSeriesNeighbors(post)
  const related = getRelated(lang, post.related)
  const translation = getPostTranslation(post)
  const url = absoluteUrl(post.url)
  const shareParams = new URLSearchParams({ text: post.title, url })
  if (siteConfig.links.x) shareParams.set('via', siteConfig.links.x)
  const shareUrl = `https://x.com/intent/tweet?${shareParams.toString()}`

  return (
    <article className="reading">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          dateModified: post.updated ?? post.date,
          inLanguage: lang,
          url,
          mainEntityOfPage: url,
          image: absoluteUrl(postImage(post)),
          keywords: post.tags.join(', '),
          author: { '@type': 'Person', name: siteConfig.author, url: absoluteUrl(routes.about(lang)) },
          ...(series ? { isPartOf: { '@type': 'CreativeWorkSeries', name: series.title.en, url: absoluteUrl(routes.series(lang, series.slug)) } } : {}),
        }}
      />

      <header className="post-header">
        <LangSwitch lang={lang} href={translation?.url} />
        {series && post.chapter && (
          <p className="post-series-line muted">
            {dict.series.heading} <Link href={routes.series(lang, series.slug)}>{series.title.en}</Link>
            <span className="meta-sep" />
            {t(dict.series.chapter, { n: post.chapter })}
          </p>
        )}
        <h1 className="page-title" lang={post.lang}>
          {post.title}
          {post.draft && (
            <>
              {' '}
              <span className="badge badge--draft">{dict.post.draft}</span>
            </>
          )}
        </h1>
        <div className="post-meta meta">
          <span>
            <span className="visually-hidden">{dict.post.published} </span>
            <time dateTime={isoDay(post.date)}>{formatDate(post.date, lang)}</time>
          </span>
          {post.updated && (
            <>
              <span className="meta-sep" />
              <span>
                {dict.post.updated}: <time dateTime={isoDay(post.updated)}>{formatDate(post.updated, lang)}</time>
              </span>
            </>
          )}
          <span className="meta-sep" />
          <span>{t(dict.post.readingTime, { n: Math.max(1, post.metadata.readingTime) })}</span>
          <span className="meta-sep" />
          <span>{dict.types[post.type]}</span>
          {post.lang === 'vi' && (
            <>
              <span className="meta-sep" />
              <span>{dict.post.inVietnamese}</span>
            </>
          )}
          <TagLinks tags={post.tags} lang={lang} />
        </div>
      </header>

      <TableOfContents toc={post.toc} lang={lang} contentLang={post.lang} />

      <div className="prose" data-rss-content lang={post.lang}>
        <MDXContent code={post.body} lang={lang} visuals={post.visuals as VisualBlock[]} />
      </div>

      <footer className="post-footer">
        {(prev || next) && (
          <nav className="series-nav" aria-label={dict.post.seriesNav}>
            {prev && (
              <Link href={prev.url} rel="prev" className="series-nav-prev">
                <small>← {dict.post.prev}</small>
                <span lang={prev.lang}>{prev.title}</span>
              </Link>
            )}
            {next && (
              <Link href={next.url} rel="next" className="series-nav-next">
                <small>{dict.post.next} →</small>
                <span lang={next.lang}>{next.title}</span>
              </Link>
            )}
          </nav>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related-title">
            <h2 id="related-title" className="section-title" style={{ marginTop: 0 }}>
              {dict.post.related}
            </h2>
            <ul className="post-list" lang={lang}>
              {related.map((item) => (
                <li key={item.url}>
                  <p className="post-item-title">
                    <Link href={item.url}>{item.title}</Link>
                  </p>
                  <p className="post-item-desc">{item.description}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="share-row">
          <a href={shareUrl} rel="noopener" target="_blank">
            {dict.post.shareOnX}
            <span className="visually-hidden"> ({dict.post.newTab})</span>
          </a>
          {translation && (
            <Link href={translation.url} hrefLang={translation.lang} lang={translation.lang}>
              {translation.lang === 'vi' ? dict.post.readTranslation : dict.post.readEnglish}
            </Link>
          )}
        </div>
      </footer>
    </article>
  )
}
