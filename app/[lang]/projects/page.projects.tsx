/**
 * Trang Dự án. File tên page.projects.tsx: chỉ thành route khi cờ projects bật
 * (next.config.ts thêm đuôi "projects.tsx" vào pageExtensions).
 */
import Link from 'next/link'
import { TagLinks } from '@/components/post-list'
import { ProjectLinks } from '@/components/project-links'
import { enabledLangs, type Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { getProjects } from '@/lib/content'
import { buildMetadata } from '@/lib/metadata'
import { routes } from '@/lib/urls'
import { langParams } from '@/lib/static-params'

export const generateStaticParams = langParams

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  return buildMetadata({
    lang,
    title: dict.projects.title,
    description: dict.projects.description,
    path: routes.projects(lang),
    translations: Object.fromEntries(enabledLangs.map((l) => [l, routes.projects(l)])),
  })
}

export default async function ProjectsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  const projects = getProjects(lang)

  return (
    <>
      <h1 className="page-title">{dict.projects.title}</h1>
      <p className="page-lead">{dict.projects.description}</p>
      {projects.length === 0 ? (
        <p className="muted">{dict.projects.empty}</p>
      ) : (
        <ul className="post-list">
          {projects.map((project) => (
            <li key={project.slug}>
              <article>
                <h2 className="post-item-title">
                  <Link href={project.url}>{project.title}</Link>
                </h2>
                <p className="meta" style={{ margin: 0 }}>
                  <span className="badge">{dict.projects.status[project.status]}</span>
                  {project.draft && (
                    <>
                      {' '}
                      <span className="badge badge--draft">{dict.post.draft}</span>
                    </>
                  )}{' '}
                  <TagLinks tags={project.tags} lang={lang} />
                </p>
                <p className="post-item-desc">{project.description}</p>
                <ProjectLinks links={project.links} lang={lang} />
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
