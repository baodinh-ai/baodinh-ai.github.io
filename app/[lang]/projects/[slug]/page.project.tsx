import { TableOfContents } from '@/components/toc'
import { notFound } from 'next/navigation'
import { LangSwitch } from '@/components/lang-switch'
import { MDXContent } from '@/components/mdx/mdx-content'
import type { VisualBlock } from '@/components/mdx/visual'
import { PostList } from '@/components/post-list'
import { ProjectActions, ProjectStatus, ProjectTags, projectCover } from '@/components/project-card'
import { enabledLangs, type Lang } from '@/config/site'
import { formatDate, getDictionary, isoDay } from '@/i18n'
import { getProject, getProjectsIn, getProjectTranslation, getPostsRelatedTo } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'

export const dynamicParams = false

export function generateStaticParams() {
  return enabledLangs.flatMap((lang) => getProjectsIn(lang).map((project) => ({ lang, slug: project.slug })))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = (await params) as { lang: Lang; slug: string }
  const project = getProject(lang, slug)
  if (!project) return {}
  const translation = getProjectTranslation(project)
  return buildMetadata({
    lang,
    title: project.title,
    description: project.description,
    path: project.url,
    image: projectCover(project),
    translations: translation ? { [lang]: project.url, [translation.lang]: translation.url } : undefined,
    noindex: project.draft,
  })
}

/** Case study dự án theo khung 4 mục: Bài toán, Cách làm, Kết quả và giới hạn, Code và demo. */
export default async function ProjectPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = (await params) as { lang: Lang; slug: string }
  const project = getProject(lang, slug)
  if (!project) notFound()
  const dict = getDictionary(lang)
  const relatedPosts = getPostsRelatedTo(lang, project.slug)
  const translation = getProjectTranslation(project)
  const cover = projectCover(project)

  return (
    <article className="reading">
      <header className="post-header">
        <LangSwitch lang={lang} href={translation?.url} />
        <h1 className="page-title">{project.title}</h1>
        <p className="page-lead" style={{ marginBottom: '0.5rem' }}>
          {project.description}
        </p>
        <div className="post-meta meta">
          <ProjectStatus status={project.status} lang={lang} />
          <span className="meta-sep" />
          <time dateTime={isoDay(project.date)}>{formatDate(project.date, lang)}</time>
        </div>
        <ProjectTags tags={project.tags} />
        <ProjectActions links={project.links} lang={lang} />
      </header>
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element -- WebP tĩnh, tỉ lệ khung ảnh do CSS quyết định.
        <img className="project-hero" src={cover} width="896" height="504" alt="" aria-hidden="true" />
      )}
      <TableOfContents toc={project.toc} lang={lang} contentLang={project.lang} />
      <div className="prose">
        <MDXContent code={project.body} lang={lang} visuals={project.visuals as VisualBlock[]} />
      </div>
      {relatedPosts.length > 0 && (
        <section aria-labelledby="project-posts">
          <h2 id="project-posts" className="section-title">
            {dict.projects.relatedPosts}
          </h2>
          <PostList posts={relatedPosts} lang={lang} headingLevel={3} />
        </section>
      )}
    </article>
  )
}
