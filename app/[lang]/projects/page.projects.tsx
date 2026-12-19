/**
 * Trang Dự án. File tên page.projects.tsx: chỉ thành route khi cờ projects bật
 * (next.config.ts thêm đuôi "projects.tsx" vào pageExtensions).
 */
import { ProjectCard } from '@/components/project-card'
import type { Lang } from '@/config/site'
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
  })
}

export default async function ProjectsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang
  const dict = getDictionary(lang)
  const projects = getProjects(lang)

  return (
    <div className="projects-page">
      <h1 className="page-title">{dict.projects.title}</h1>
      <p className="page-lead">{dict.projects.description}</p>
      {projects.length === 0 ? (
        <p className="muted">{dict.projects.empty}</p>
      ) : (
        <ul className="project-grid">
          {projects.map((project, i) => (
            <li key={project.url} className={i === 0 && project.featured ? 'project-grid-wide' : undefined}>
              <ProjectCard project={project} lang={lang} featured={i === 0 && project.featured} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
