import type { Lang } from '@/config/site'
import { tagLabel } from '@/config/tags'
import { getDictionary, t } from '@/i18n'
import { getUsedTags, type Post } from '@/lib/content'

const TYPE_ORDER = ['article', 'guide', 'note'] as const

/**
 * Trang chủ chỉ lọc chủ đề trong các bài mới. Trang Bài viết có cả bộ lọc loại bài.
 * public/site.js quản lý query và trạng thái, khi tắt JS vẫn đọc được toàn bộ danh sách.
 */
export function WritingFilter({
  posts,
  lang,
  topicsOnly = false,
}: {
  posts: Post[]
  lang: Lang
  topicsOnly?: boolean
}) {
  const dict = getDictionary(lang)
  const labels = dict.writing
  const showing = t(labels.showing, { n: posts.length, total: posts.length })
  const types = topicsOnly
    ? []
    : TYPE_ORDER.filter((type) => posts.some((post) => post.type === type))
        .map((value) => ({ value, label: dict.types[value] }))
  const tags = getUsedTags(lang)
    .filter(({ slug }) => !topicsOnly || posts.some((post) => post.tags.includes(slug)))
    .map(({ slug }) => ({ value: slug, label: tagLabel(slug, lang) }))
  if (!types.length && !tags.length) return null
  const groups = [
    { key: 'type', label: labels.filterType, options: types },
    { key: 'tag', label: labels.filterTag, options: tags },
  ].filter(({ options }) => options.length > 0)

  return (
    <>
      <div className="filters js-only" data-writing-filter>
        {groups.map(({ key, label, options }) => (
          <div className="filter-group" role="group" aria-label={label} key={key}>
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
        <p className={topicsOnly ? 'visually-hidden' : 'filter-status'} data-filter-status data-template={labels.showing}>
          <span data-filter-count aria-live="polite">
            {showing}
          </span>{' '}
          {!topicsOnly && (
            <button type="button" className="chip" data-filter-clear hidden>
              {labels.clear}
            </button>
          )}
        </p>
      </div>

      <p className="muted" data-writing-empty hidden>
        {labels.empty}
      </p>
    </>
  )
}
