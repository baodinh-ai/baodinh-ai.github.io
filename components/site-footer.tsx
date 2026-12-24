import { siteConfig, type Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { DeskEdge } from './desk-scene'
import { SocialLinks } from './social-links'

export function SiteFooter({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang)
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <DeskEdge />
      <div className="site-footer-inner">
        <p>{t(dict.footer.copyright, { year, author: siteConfig.author })}</p>
        <SocialLinks lang={lang} />
      </div>
    </footer>
  )
}
