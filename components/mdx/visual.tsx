import type { Lang } from '@/config/site'
import { Chart } from './chart'
import { Figure, Gallery, Video } from './figure'
import { Mermaid } from './mermaid'

/** Kiểu dữ liệu của một khối "Hình minh họa" soạn trong Pages CMS (xem velite.config.ts). */
export type VisualBlock =
  | {
      kind: 'image'
      id: string
      src: string
      srcDark?: string
      alt: string
      caption?: string
      size?: 'small' | 'medium' | 'full'
    }
  | {
      kind: 'gallery'
      id: string
      images: { src: string; alt: string; caption?: string }[]
      columns?: number
      caption?: string
    }
  | {
      kind: 'chart'
      id: string
      type: 'line' | 'scatter' | 'bar'
      title?: string
      x?: string
      y?: string
      lines?: string
      yMin?: number
      yMax?: number
      data: string
      caption?: string
    }
  | { kind: 'diagram'; id: string; code: string; caption?: string }
  | { kind: 'video'; id: string; src: string; poster?: string; alt: string; caption?: string; autoplay: boolean }


/** Hiển thị một khối hình minh họa theo id: <Visual id="so-do-1" /> */
export function Visual({ id, visuals, lang }: { id: string; visuals: VisualBlock[]; lang: Lang }) {
  const visual = visuals.find((v) => v.id === id)
  // Velite đã kiểm tra mọi id lúc build; đến đây mà thiếu là lỗi lập trình.
  if (!visual) throw new Error(`Không có hình minh họa với id "${id}".`)

  switch (visual.kind) {
    case 'image':
      return <Figure src={visual.src} srcDark={visual.srcDark} alt={visual.alt} caption={visual.caption} size={visual.size} />
    case 'gallery':
      return <Gallery images={visual.images} columns={visual.columns} caption={visual.caption} />
    case 'chart':
      return <Chart spec={visual} lang={lang} />
    case 'diagram':
      return <Mermaid code={visual.code} caption={visual.caption} />
    case 'video':
      return (
        <Video src={visual.src} poster={visual.poster} alt={visual.alt} caption={visual.caption} autoplay={visual.autoplay} />
      )
  }
}
