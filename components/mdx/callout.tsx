import type { ReactNode } from 'react'
import type { Lang } from '@/config/site'

export type CalloutType = 'note' | 'tip' | 'important' | 'warning' | 'caution'

const TITLES: Record<Lang, Record<CalloutType, string>> = {
  vi: { note: 'Ghi chú', tip: 'Mẹo', important: 'Quan trọng', warning: 'Cảnh báo', caution: 'Thận trọng' },
  en: { note: 'Note', tip: 'Tip', important: 'Important', warning: 'Warning', caution: 'Caution' },
}

const ICONS: Record<CalloutType, ReactNode> = {
  note: <path d="M12 16v-4m0-4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z" />,
  tip: <path d="M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />,
  important: <path d="M12 8v4m0 4h.01M4 4h16v12H8l-4 4V4Z" />,
  warning: <path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />,
  caution: <path d="M12 8v4m0 4h.01M7.9 2h8.2L22 7.9v8.2L16.1 22H7.9L2 16.1V7.9L7.9 2Z" />,
}

export function Callout({
  type = 'note',
  title,
  children,
  lang = 'vi',
}: {
  type?: CalloutType
  title?: string
  children?: ReactNode
  lang?: Lang
}) {
  const kind: CalloutType = type in ICONS ? type : 'note'
  return (
    <aside className={`callout callout--${kind}`} aria-label={title ?? TITLES[lang][kind]}>
      <p className="callout-title">
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {ICONS[kind]}
        </svg>
        {title ?? TITLES[lang][kind]}
      </p>
      <div className="callout-body">{children}</div>
    </aside>
  )
}

/** Trích nguồn ngay trong câu: <Cite href="https://...">Tên nguồn, năm</Cite> */
export function Cite({ href, children }: { href?: string; children?: ReactNode }) {
  return (
    <cite className="cite">
      ({href ? <a href={href}>{children}</a> : children})
    </cite>
  )
}

/** Danh sách các bước đánh số: bọc một danh sách có thứ tự (1. 2. 3.) trong <Steps>. */
export function Steps({ children }: { children?: ReactNode }) {
  return <div className="steps-wrap">{children}</div>
}
