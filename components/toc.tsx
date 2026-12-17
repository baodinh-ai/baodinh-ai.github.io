import type { Lang } from '@/config/site'
import { getDictionary } from '@/i18n'

type TocEntry = { title: string; url: string; items: TocEntry[] }

function countEntries(items: TocEntry[]): number {
  return items.reduce((sum, item) => sum + 1 + countEntries(item.items), 0)
}

function TocList({ items, depth, lang }: { items: TocEntry[]; depth: number; lang?: string }) {
  return (
    <ol lang={lang}>
      {items.map((item) => (
        <li key={item.url}>
          <a href={item.url}>{item.title}</a>
          {depth < 2 && item.items.length > 0 && <TocList items={item.items} depth={depth + 1} />}
        </li>
      ))}
    </ol>
  )
}

/**
 * Mục lục tự sinh từ heading cấp 2 và 3; chỉ hiện khi bài có từ 3 heading.
 * Dùng <details> nên thu gọn/mở được mà không cần JavaScript.
 */
export function TableOfContents({ toc, lang, contentLang }: { toc: TocEntry[]; lang: Lang; contentLang?: Lang }) {
  // Velite trả về cây bắt đầu từ heading cao nhất; bài dùng h2 làm cấp đầu (h1 là tiêu đề bài).
  const items = toc.length === 1 && toc[0].url === '' ? toc[0].items : toc
  if (countEntries(items) < 3) return null
  const dict = getDictionary(lang)
  return (
    <nav className="toc" aria-label={dict.post.toc}>
      <details open>
        <summary>{dict.post.toc}</summary>
        <TocList items={items} depth={1} lang={contentLang} />
      </details>
    </nav>
  )
}
