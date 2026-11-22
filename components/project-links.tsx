import type { Lang } from '@/config/site'
import { getDictionary } from '@/i18n'

export function ProjectLinks({ links, lang }: { links: { repo?: string; demo?: string; paper?: string }; lang: Lang }) {
  const dict = getDictionary(lang)
  const items = (['repo', 'demo', 'paper'] as const).filter((key) => links[key])
  if (items.length === 0) return null
  return (
    <p className="share-row" style={{ marginTop: '0.4rem' }}>
      {items.map((key) => (
        <a key={key} href={links[key]} rel="noopener">
          {dict.projects.links[key]}
        </a>
      ))}
    </p>
  )
}
