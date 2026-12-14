import { siteConfig, type Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { routes } from '@/lib/urls'

const icons = {
  x: <path d="M3 3h5.7l5.05 6.76L19.6 3H22l-7.13 8.23L22.2 21h-5.72l-5.54-7.42L4.52 21H2.1l7.72-8.88zm4.78 1.7H6.37l10.99 14.6h1.46z" />,
  github: <path d="M12 .9a11.3 11.3 0 0 0-3.57 22c.56.1.77-.24.77-.54v-2.1c-3.15.69-3.81-1.34-3.81-1.34-.51-1.31-1.25-1.66-1.25-1.66-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.73 2.65 1.23 3.3.94.1-.73.39-1.23.72-1.51-2.52-.28-5.16-1.26-5.16-5.6 0-1.23.44-2.24 1.16-3.03-.12-.29-.5-1.44.11-3 0 0 .95-.3 3.11 1.16a10.8 10.8 0 0 1 5.66 0c2.16-1.46 3.11-1.16 3.11-1.16.62 1.56.23 2.71.12 3 .72.79 1.16 1.8 1.16 3.03 0 4.35-2.65 5.31-5.18 5.59.41.35.77 1.04.77 2.1v3.1c0 .3.21.65.78.54A11.3 11.3 0 0 0 12 .9" />,
  linkedin: <path fillRule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2m2.6 2.7a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4M5.1 9.5v9.4h3V9.5zm4.9 0v9.4h3v-5.1c0-2.5 3.1-2.6 3.1 0v5.1h3v-5.7c0-4.7-4.7-4.7-6.2-2.5V9.5z" />,
}

export function SocialLinks({ lang, compact = false, className }: { lang: Lang; compact?: boolean; className?: string }) {
  const dict = getDictionary(lang)
  const { x, github, email, linkedin } = siteConfig.links
  const profiles = [
    { href: github && `https://github.com/${github}`, label: dict.social.github, icon: icons.github },
    { href: x && `https://x.com/${x}`, label: dict.social.x, icon: icons.x },
    { href: linkedin, label: dict.social.linkedin, icon: icons.linkedin },
  ].filter(({ href }) => href)
  if (compact && !profiles.length) return null

  return (
    <ul className={`social-links ${className ?? ''}`}>
      {profiles.map(({ href, label, icon }) => (
        <li key={href}>
          <a href={href} rel="me noopener" title={compact ? label : undefined}>
            {compact && (
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                {icon}
              </svg>
            )}
            <span className={compact ? 'visually-hidden' : undefined}>{label}</span>
          </a>
        </li>
      ))}
      {!compact && email && <li><a href={`mailto:${email}`}>{dict.social.email}</a></li>}
      {!compact && <li><a href={routes.rss(lang)}>{dict.social.rss}</a></li>}
    </ul>
  )
}
