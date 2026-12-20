import Link from 'next/link'
import { siteConfig, type Lang } from '@/config/site'
import { getDictionary } from '@/i18n'
import { translationUrls } from '@/lib/content'
import { routes } from '@/lib/urls'
import { NavLinks, type NavItem } from './nav-links'
import { ThemeToggle } from './theme-toggle'
import { LangToggle } from './lang-toggle'
import { SocialLinks } from './social-links'

export function SiteHeader({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang)
  const items: NavItem[] = [
    { href: routes.home(lang), label: dict.nav.home, exact: true },
    { href: routes.writing(lang), label: dict.nav.writing },
    ...(siteConfig.flags.projects ? [{ href: routes.projects(lang), label: dict.nav.projects }] : []),
    { href: routes.about(lang), label: dict.nav.about },
  ]
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href={routes.home(lang)} className="site-name">
          {siteConfig.name}
        </Link>
        <NavLinks items={items} label={dict.nav.label} />
        <div className="header-tools">
          <LangToggle label={dict.nav.language} translations={translationUrls} />
          <ThemeToggle label={dict.theme.toggle} />
          <SocialLinks lang={lang} compact />
        </div>
      </div>
    </header>
  )
}
