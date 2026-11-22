import { siteConfig, type Lang } from '@/config/site'
import { getDictionary, t } from '@/i18n'
import { routes } from '@/lib/urls'

export function SiteFooter({ lang }: { lang: Lang }) {
  const dict = getDictionary(lang)
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer">
      <p>{t(dict.footer.copyright, { year, author: siteConfig.author })}</p>
      <ul>
        <li>
          <a href={routes.rss(lang)}>{dict.footer.rss}</a>
        </li>
        {siteConfig.repoUrl && (
          <li>
            <a href={siteConfig.repoUrl} rel="noopener">
              {dict.footer.source}
            </a>
          </li>
        )}
      </ul>
    </footer>
  )
}
