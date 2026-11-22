import { existsSync } from 'node:fs'
import path from 'node:path'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
import { LangSwitch } from '@/components/lang-switch'
import { MDXContent } from '@/components/mdx/mdx-content'
import { SocialLinks } from '@/components/social-links'
import { enabledLangs, siteConfig, type Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { getPage } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { absoluteUrl, routes } from '@/lib/urls'
import { langParams } from '@/lib/static-params'

/** CV chỉ hiện khi đã có file public/cv.pdf. */
const hasCv = existsSync(path.join(process.cwd(), 'public', 'cv.pdf'))

function translationPaths() {
  return Object.fromEntries(enabledLangs.filter((l) => getPage('about', l)).map((l) => [l, routes.about(l)]))
}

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
    translations: translationPaths(),
  })
}

export default async function AboutPage({ params }: PageProps<'/[lang]/about'>) {
  const lang = (await params).lang as Lang
  const page = getPage('about', lang)
  if (!page) notFound()
  const dict = getDictionary(lang)
  const { x, github, linkedin } = siteConfig.links
  const other = enabledLangs.find((l) => l !== lang && getPage('about', l))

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
      <LangSwitch lang={lang} href={other ? routes.about(other) : undefined} />
      <h1 className="page-title">{page.title ?? dict.about.title}</h1>
      <div className="prose">
        <MDXContent code={page.body} lang={lang} />
      </div>

      <section aria-labelledby="contact-title">
        <h2 id="contact-title" className="section-title">
          {dict.about.contact}
        </h2>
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
