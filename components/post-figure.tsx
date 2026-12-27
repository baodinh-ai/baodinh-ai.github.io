import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Lang } from '@/config/site'
import { getPostTranslation, type Post } from '@/lib/content'

const dir = path.join(process.cwd(), 'content', 'figures')

/** Khóa chung của hai bản dịch (slug tiếng Anh): dùng đặt tên file hình và đánh dấu bài đã đọc. */
export function postKey(post: Post) {
  return post.lang === 'en' ? post.slug : (getPostTranslation(post)?.slug ?? post.slug)
}

function figureMarkup(post: Post): string | undefined {
  const file = path.join(dir, `${postKey(post)}.svg`)
  return existsSync(file) ? readFileSync(file, 'utf8').trim() : undefined
}

/**
 * Hình vẽ từ chính dữ liệu của bài (tools/figures/build.py), nhúng thẳng vào HTML để lấy màu từ CSS.
 * Bài chưa có hình thì không hiện gì.
 */
export function PostFigure({ post }: { post: Post }) {
  const markup = figureMarkup(post)
  if (!markup) return null
  return (
    <svg
      className="post-figure"
      viewBox="0 0 480 300"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  )
}

/** Chú thích tiếng Anh do tools/figures/build.py ghi ra, tiếng Việt viết tay trong captions.vi.json; thiếu thì không hiện. */
export function figureCaption(post: Post, lang: Lang): string | undefined {
  const file = path.join(dir, lang === 'vi' ? 'captions.vi.json' : 'captions.json')
  if (!existsSync(file)) return undefined
  return (JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>)[postKey(post)]
}
