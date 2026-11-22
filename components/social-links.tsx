import { siteConfig, type Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { routes } from '@/lib/urls'

/** Liên kết X, GitHub, LinkedIn, email, RSS — mục nào chưa điền trong config/site.ts thì ẩn. */
export function SocialLinks({ lang, className }: { lang: Lang; className?: string }) {
  const dict = getDictionary(lang)
  const { x, github, email, linkedin } = siteConfig.links
  const items = [
    x && { href: `https://x.com/${x}`, label: dict.social.x, rel: 'me noopener' },
    github && { href: `https://github.com/${github}`, label: dict.social.github, rel: 'me noopener' },
    linkedin && { href: linkedin, label: dict.social.linkedin, rel: 'me noopener' },
    email && { href: `mailto:${email}`, label: dict.social.email },
    { href: routes.rss(lang), label: dict.social.rss },
  ].filter(Boolean) as { href: string; label: string; rel?: string }[]
  return (
    <ul className={`social-links ${className ?? ''}`}>
      {items.map((item) => (
        <li key={item.href}>
          <a href={item.href} rel={item.rel}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
