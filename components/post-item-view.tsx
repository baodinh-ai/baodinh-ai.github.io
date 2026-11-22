import Link from 'next/link'

/** Dữ liệu đã định dạng sẵn ở server để dùng chung cho danh sách tĩnh và bộ lọc phía trình duyệt. */
export type PostItemData = {
  slug: string
  url: string
  title: string
  description: string
  type: string
  typeLabel: string
  tags: string[]
  dateIso: string
  dateLabel: string
  draftLabel?: string
}

export function PostItemView({ item, headingLevel = 2 }: { item: PostItemData; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article>
      <Heading className="post-item-title">
        <Link href={item.url}>{item.title}</Link>
      </Heading>
      <p className="meta" style={{ margin: 0 }}>
        <span>{item.typeLabel}</span>
        <span className="meta-sep" />
        <time dateTime={item.dateIso}>{item.dateLabel}</time>
        {item.draftLabel && (
          <>
            <span className="meta-sep" />
            <span className="badge badge--draft">{item.draftLabel}</span>
          </>
        )}
      </p>
      <p className="post-item-desc">{item.description}</p>
    </article>
  )
}
