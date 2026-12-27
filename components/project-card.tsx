import { existsSync } from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import type { Lang } from '@/config/site'
import { tagLabel } from '@/config/tags'
import { getDictionary } from '@/i18n'
import { thumbnailProps } from '@/lib/images'
import type { Project } from '@/lib/content'

/** Ảnh bìa dự án: cover trong frontmatter, nếu không thì public/images/thumbnails/projects/<slug>.webp nếu có. */
export function projectCover(project: Project): string | undefined {
  if (project.cover) return project.cover
  const src = `/images/thumbnails/projects/${project.slug}.webp`
  return existsSync(path.join(process.cwd(), 'public', src)) ? src : undefined
}

/** Nhãn trạng thái có chấm màu (Ongoing / Done / Archived). */
export function ProjectStatus({ status, lang }: { status: Project['status']; lang: Lang }) {
  const dict = getDictionary(lang)
  return (
    <span className="project-status" data-status={status}>
      {dict.projects.status[status]}
    </span>
  )
}

/** Chủ đề của dự án dạng nhãn, không phải link: trang chủ đề chỉ liệt kê bài viết. */
export function ProjectTags({ tags, lang }: { tags: string[]; lang: Lang }) {
  return (
    <ul className="project-tags">
      {tags.map((tag) => (
        <li key={tag}>{tagLabel(tag, lang)}</li>
      ))}
    </ul>
  )
}

/** Các nút Source code / Demo / Paper. */
export function ProjectActions({ links, lang }: { links: Project['links']; lang: Lang }) {
  const dict = getDictionary(lang)
  const items = (['repo', 'demo', 'paper'] as const).filter((key) => links[key])
  if (items.length === 0) return null
  return (
    <p className="project-actions">
      {items.map((key) => (
        <a key={key} href={links[key]} rel="noopener" data-kind={key}>
          {dict.projects.links[key]}
          <span aria-hidden="true"> ↗</span>
        </a>
      ))}
    </p>
  )
}

/** Thẻ dự án trên trang Projects. Dự án nổi bật chiếm cả hàng. */
export function ProjectCard({ project, lang, featured = false }: { project: Project; lang: Lang; featured?: boolean }) {
  const dict = getDictionary(lang)
  const cover = projectCover(project)
  const sizes = featured ? 'auto, (max-width: 899px) 100vw, min(55vw, 740px)' : 'auto, (max-width: 767px) 100vw, min(50vw, 660px)'
  const year = new Date(project.date).getFullYear()
  return (
    <article className={`project-card${featured ? ' project-card--featured' : ''}${cover ? '' : ' project-card--no-cover'}`}>
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element -- WebP tĩnh, tỉ lệ khung ảnh do CSS quyết định.
        <img className="project-cover" src={cover} {...thumbnailProps(cover, sizes)} width="896" height="504" alt="" aria-hidden="true" loading="lazy" />
      )}
      <div className="project-body">
        <p className="project-kicker">
          <ProjectStatus status={project.status} lang={lang} />
          <span className="meta-sep" />
          <span>{year}</span>
          {project.draft && <span className="badge badge--draft">{dict.post.draft}</span>}
        </p>
        <h2 className="post-item-title project-title">
          <Link href={project.url}>{project.title}</Link>
        </h2>
        <p className="post-item-desc">{project.description}</p>
        <ProjectTags tags={project.tags} lang={lang} />
        <ProjectActions links={project.links} lang={lang} />
      </div>
    </article>
  )
}
