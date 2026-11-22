import { PostItemView, type PostItemData } from './post-item-view'

type Option = { value: string; label: string }

type Labels = {
  type: string
  tag: string
  all: string
  showing: string
  empty: string
  clear: string
}

/**
 * Danh sách bài có bộ lọc theo loại và chủ đề. HTML tĩnh luôn chứa toàn bộ danh sách
 * (tắt JavaScript vẫn đọc đủ); public/site.js thêm bộ lọc và giữ trạng thái trên URL
 * (?type=guide&tag=ml) để chia sẻ được.
 */
export function WritingFilter({
  items,
  types,
  tags,
  labels,
}: {
  items: PostItemData[]
  types: Option[]
  tags: Option[]
  labels: Labels
}) {
  const showing = labels.showing.replace('{n}', String(items.length)).replace('{total}', String(items.length))
  return (
    <>
      <div className="filters js-only" data-writing-filter>
        <div className="filter-group" role="group" aria-labelledby="filter-type-label">
          <span className="filter-label" id="filter-type-label">
            {labels.type}
          </span>
          <button type="button" className="chip" aria-pressed="true" data-filter-type="">
            {labels.all}
          </button>
          {types.map((option) => (
            <button key={option.value} type="button" className="chip" aria-pressed="false" data-filter-type={option.value}>
              {option.label}
            </button>
          ))}
        </div>
        {tags.length > 0 && (
          <div className="filter-group" role="group" aria-labelledby="filter-tag-label">
            <span className="filter-label" id="filter-tag-label">
              {labels.tag}
            </span>
            <button type="button" className="chip" aria-pressed="true" data-filter-tag="">
              {labels.all}
            </button>
            {tags.map((option) => (
              <button key={option.value} type="button" className="chip" aria-pressed="false" data-filter-tag={option.value}>
                {option.label}
              </button>
            ))}
          </div>
        )}
        <p className="filter-status" data-filter-status data-template={labels.showing}>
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
      <ul className="post-list" data-writing-list>
        {items.map((item) => (
          <li key={item.slug} data-type={item.type} data-tags={item.tags.join(' ')}>
            <PostItemView item={item} />
          </li>
        ))}
      </ul>
    </>
  )
}
