import type { Lang } from '@/config/site'
import { tagLabel } from '@/config/tags'
import { getDictionary, t } from '@/i18n'
import { getUsedTags, type Post } from '@/lib/content'

const TYPE_ORDER = ['article', 'guide', 'note'] as const

/**
 * Bộ lọc theo loại bài và chủ đề của trang Bài viết.
 * public/site.js quản lý query và trạng thái, khi tắt JS vẫn đọc được toàn bộ danh sách.
 */
export function WritingFilter({
  posts,
  lang,
}: {
  posts: Post[]
  lang: Lang
}) {
  const dict = getDictionary(lang)
  const labels = dict.writing
  const showing = t(labels.showing, { n: posts.length, total: posts.length })
  const types = TYPE_ORDER.filter((type) => posts.some((post) => post.type === type))
    .map((value) => ({ value, label: dict.types[value] }))
  const tags = getUsedTags(lang)
    .map(({ slug }) => ({ value: slug, label: tagLabel(slug, lang) }))
  if (!types.length && !tags.length) return null
  const groups = [
    { key: 'type', label: labels.filterType, options: types },
    { key: 'tag', label: labels.filterTag, options: tags },
  ].filter(({ options }) => options.length > 0)

  return (
    <>
      <div className="filters js-only" data-writing-filter>
        <label className="filter-search">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12zm4.5-1.5L18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="visually-hidden">{labels.search}</span>
          <input type="search" placeholder={labels.search} autoComplete="off" data-filter-query />
        </label>
        {groups.map(({ key, label, options }) => (
          <div className="filter-group" data-group={key} role="group" aria-label={label} key={key}>
            <span className="filter-label" aria-hidden="true">{label}</span>
            {[{ value: '', label: labels.all }, ...options].map((option) => (
              <button
                key={option.value}
                type="button"
                className="chip"
                aria-pressed={option.value === ''}
                data-filter-type={key === 'type' ? option.value : undefined}
                data-filter-tag={key === 'tag' ? option.value : undefined}
              >
                {option.label}
              </button>
            ))}
          </div>
        ))}
        <p className="filter-status" data-filter-status data-template={labels.showing} hidden>
          <span data-filter-count aria-live="polite">
            {showing}
          </span>{' '}
          <button type="button" className="chip" data-filter-clear hidden>
            {labels.clear}
          </button>
        </p>
      </div>

      <p className="muted" data-writing-empty hidden>
        {labels.empty}
      </p>
    </>
  )
}
