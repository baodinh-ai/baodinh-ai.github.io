import { readFileSync } from 'node:fs'
import path from 'node:path'
import { imageSize } from 'image-size'

const cache = new Map<string, { width: number; height: number } | null>()

/**
 * Đọc kích thước ảnh trong public/ lúc build để khai báo width/height
 * (trang không bị nhảy khi ảnh tải xong). Ảnh ngoài (http...) trả về null.
 */
export function getImageSize(src: string): { width: number; height: number } | null {
  if (!src.startsWith('/')) return null
  if (cache.has(src)) return cache.get(src)!
  const file = path.join(process.cwd(), 'public', decodeURIComponent(src.split(/[?#]/)[0]))
  let result: { width: number; height: number } | null = null
  try {
    const size = imageSize(readFileSync(file))
    if (size.width && size.height) result = { width: size.width, height: size.height }
  } catch {
    throw new Error(`Không đọc được ảnh "${src}" (cần nằm trong thư mục public/).`)
  }
  cache.set(src, result)
  return result
}

/** Biến thể WebP chỉ sinh cho thumbnail quy ước của site, giữ nguyên ảnh bìa tùy chỉnh. */
export function thumbnailVariants(src: string) {
  if (!/^\/images\/thumbnails\/(posts|series|projects)\/[\w-]+\.webp$/.test(src)) return []
  const size = getImageSize(src)
  if (!size) return []
  return [384, 640]
    .filter((width) => width < size.width)
    .map((width) => ({ width, url: src.replace('/images/thumbnails/', `/thumbs/${width}/`) }))
}

export function thumbnailProps(src: string, sizes: string) {
  if (process.env.NODE_ENV !== 'production') return {}
  const variants = thumbnailVariants(src)
  if (!variants.length) return {}
  const candidates = [...variants, { width: getImageSize(src)!.width, url: src }]
  return { srcSet: candidates.map(({ width, url }) => `${url} ${width}w`).join(', '), sizes }
}
