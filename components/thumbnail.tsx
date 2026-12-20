import { existsSync } from 'node:fs'
import path from 'node:path'
import { thumbnailProps } from '@/lib/images'

/** Ảnh dành riêng cho thẻ bài viết, ưu tiên ảnh bìa đã khai báo trong bài. */
export function Thumbnail({ slug, cover, series = false }: { slug: string; cover?: string; series?: boolean }) {
  const src = cover || `/images/thumbnails/${series ? 'series' : 'posts'}/${slug}.webp`
  if (!cover && !existsSync(path.join(process.cwd(), 'public', src))) return null

  const sizes = 'auto, (max-width: 767px) calc(100vw - 84px), (max-width: 1023px) calc(50vw - 89px), min(29vw, 413px)'
  // eslint-disable-next-line @next/next/no-img-element -- WebP tĩnh, tỉ lệ khung ảnh do CSS quyết định.
  return <img className="post-cover" src={src} {...thumbnailProps(src, sizes)} width="896" height="358" alt="" aria-hidden="true" loading="lazy" />
}
