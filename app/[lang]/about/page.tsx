import { existsSync } from 'node:fs'
import path from 'node:path'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
import { MDXContent } from '@/components/mdx/mdx-content'
import { SocialLinks } from '@/components/social-links'
import { siteConfig, type Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { getPage } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { absoluteUrl, routes } from '@/lib/urls'
import { langParams } from '@/lib/static-params'

/** CV chỉ hiện khi đã có file public/cv.pdf. */
const hasCv = existsSync(path.join(process.cwd(), 'public', 'cv.pdf'))

export const generateStaticParams = langParams

export async function generateMetadata({ params }: PageProps<'/[lang]/about'>) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  const page = getPage('about', lang)
  return buildMetadata({
    lang,
    title: page?.title ?? dict.about.title,
    description: page?.description ?? dict.about.description,
    path: routes.about(lang),
  })
}

export default async function AboutPage({ params }: PageProps<'/[lang]/about'>) {
  const lang = (await params).lang as Lang
  const page = getPage('about', lang)
  if (!page) notFound()
  const dict = getDictionary(lang)
  const { x, github, linkedin } = siteConfig.links

  return (
    <article>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: siteConfig.author,
          url: absoluteUrl(routes.about(lang)),
          sameAs: [
            x && `https://x.com/${x}`,
            github && `https://github.com/${github}`,
            linkedin || undefined,
          ].filter(Boolean),
        }}
      />
      <h1 className="page-title">{page.title ?? dict.about.title}</h1>
      <div className="prose">
        <MDXContent code={page.body} lang={lang} />
      </div>

      {/* Đoạn "Elsewhere" cuối about.en.mdx đã giới thiệu phần này, nên không thêm tiêu đề riêng. */}
      <section aria-label={dict.about.contact}>
        <SocialLinks lang={lang} />
        {hasCv && (
          <p>
            <a href="/cv.pdf">{dict.about.cv}</a>
          </p>
        )}
      </section>
    </article>
  )
}
