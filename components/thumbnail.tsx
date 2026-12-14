import { existsSync } from 'node:fs'
import path from 'node:path'

/** Ảnh dành riêng cho thẻ bài viết, ưu tiên ảnh bìa đã khai báo trong bài. */
export function Thumbnail({ slug, cover, series = false }: { slug: string; cover?: string; series?: boolean }) {
  const src = cover || `/images/thumbnails/${series ? 'series' : 'posts'}/${slug}.webp`
  if (!cover && !existsSync(path.join(process.cwd(), 'public', src))) return null

  // eslint-disable-next-line @next/next/no-img-element -- WebP tĩnh, tỉ lệ khung ảnh do CSS quyết định.
  return <img className="post-cover" src={src} width="896" height="358" alt="" aria-hidden="true" loading="lazy" />
}
