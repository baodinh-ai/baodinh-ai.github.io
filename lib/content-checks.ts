/**
 * Kiểm tra chéo giữa các bài (chạy trong hook prepare của Velite).
 * Lỗi → build thất bại, site giữ bản cũ, thông báo hiện trong tab Actions.
 * Cảnh báo → chỉ in ra log, không chặn build.
 */
import { seriesList } from '../config/series'
import { getTag } from '../config/tags'
import { normalizeChart, ChartSpecError } from './chart'
import { MermaidError, validateMermaid } from './mermaid'
import { checkLocalMedia } from './mdx/remark-visuals'

type Visual = { kind: string; id: string; [key: string]: unknown }

type Doc = {
  slug?: string
  lang: 'vi' | 'en'
  path: string
  draft?: boolean
  tags?: string[]
  related?: string[]
  translationOf?: string
  cover?: string
  visuals?: Visual[]
  raw?: string
  series?: string
  chapter?: number
  order?: number
}

type Page = Omit<Doc, 'slug'>
type Data = { posts: (Doc & { slug: string })[]; projects: (Doc & { slug: string })[]; pages: Page[] }

function fileOf(doc: Doc) {
  return `content/${doc.path}.mdx`
}

/** Tìm mọi <Visual id="..."> trong thân bài (bỏ qua khối code). */
function referencedVisualIds(raw: string): string[] {
  // Bỏ khối code và code nội dòng (ví dụ `<Visual id="mã" />` trong bài hướng dẫn).
  const withoutCode = raw.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '')
  return [...withoutCode.matchAll(/<Visual\s+[^>]*?id\s*=\s*(?:"([^"]+)"|'([^']+)'|\{\s*["']([^"']+)["']\s*\})/g)].map(
    (m) => m[1] ?? m[2] ?? m[3],
  )
}

function checkVisuals(doc: Doc, errors: string[], warnings: string[]) {
  const file = fileOf(doc)
  const visuals = doc.visuals ?? []
  const ids = new Set<string>()
  for (const visual of visuals) {
    const where = `${file} · hình "${visual.id}"`
    if (ids.has(visual.id)) errors.push(`${where}: mã (id) bị trùng trong cùng bài.`)
    ids.add(visual.id)
    try {
      if (visual.kind === 'image') {
        checkLocalMedia(String(visual.src), where)
        if (visual.srcDark) checkLocalMedia(String(visual.srcDark), where)
      } else if (visual.kind === 'gallery') {
        for (const image of visual.images as { src: string }[]) checkLocalMedia(image.src, where)
      } else if (visual.kind === 'video') {
        checkLocalMedia(String(visual.src), where)
        if (visual.poster) checkLocalMedia(String(visual.poster), where)
      } else if (visual.kind === 'chart') {
        normalizeChart(visual as Parameters<typeof normalizeChart>[0])
      } else if (visual.kind === 'diagram') {
        validateMermaid(String(visual.code))
      }
    } catch (error) {
      if (error instanceof ChartSpecError) errors.push(`${where}: biểu đồ lỗi — ${error.message}`)
      else if (error instanceof MermaidError) errors.push(`${where}: ${error.message}`)
      else errors.push((error as Error).message)
    }
  }

  const referenced = referencedVisualIds(doc.raw ?? '')
  for (const id of referenced) {
    if (!ids.has(id)) {
      errors.push(`${file}: <Visual id="${id}" /> nhưng bài không có hình minh họa nào mang mã "${id}".`)
    }
  }
  for (const id of ids) {
    if (!referenced.includes(id)) {
      warnings.push(`${file}: hình minh họa "${id}" chưa được chèn vào bài (thêm <Visual id="${id}" /> vào nội dung).`)
    }
  }
}

export function validateContent(data: Data): void {
  const errors: string[] = []
  const warnings: string[] = []

  const all = [...data.posts, ...data.projects]
  const bySlug = new Map<string, Doc>()

  for (const [kind, docs] of [
    ['bài viết', data.posts],
    ['dự án', data.projects],
  ] as const) {
    const seen = new Map<string, Doc>()
    for (const doc of docs) {
      const key = `${doc.lang}:${doc.slug}`
      const previous = seen.get(key)
      if (previous) {
        errors.push(`slug "${doc.slug}" bị trùng giữa hai ${kind}: ${fileOf(previous)} và ${fileOf(doc)}.`)
      }
      seen.set(key, doc)
    }
  }
  for (const doc of all) bySlug.set(`${doc.lang}:${doc.slug}`, doc)

  for (const doc of all) {
    const file = fileOf(doc)
    for (const tag of doc.tags ?? []) {
      if (!getTag(tag)) warnings.push(`${file}: tag "${tag}" không có trong config/tags.ts.`)
    }
    for (const slug of doc.related ?? []) {
      if (!bySlug.has(`${doc.lang}:${slug}`)) {
        errors.push(`${file}: related trỏ tới "${slug}" nhưng không có bài hoặc dự án nào (cùng ngôn ngữ) mang slug này.`)
      }
    }
    if (doc.translationOf) {
      const other = doc.lang === 'vi' ? 'en' : 'vi'
      if (!bySlug.has(`${other}:${doc.translationOf}`)) {
        errors.push(`${file}: translationOf trỏ tới "${doc.translationOf}" nhưng không có bản ${other} nào mang slug này.`)
      }
    }
    if (doc.cover) {
      try {
        checkLocalMedia(doc.cover, `${file} · cover`)
      } catch (error) {
        errors.push((error as Error).message)
      }
    }
    checkVisuals(doc, errors, warnings)
  }

  for (const page of data.pages) checkVisuals(page, errors, warnings)

  // Series: series phải tồn tại, chapter nằm trong danh sách chương, order không trùng.
  const orderSeen = new Map<string, Doc>()
  for (const post of data.posts) {
    if (!post.series) continue
    const file = fileOf(post)
    const series = seriesList.find((s) => s.slug === post.series)
    if (!series) {
      errors.push(`${file}: series "${post.series}" chưa được khai báo trong config/series.ts.`)
      continue
    }
    if (!series.chapters.some((c) => c.number === post.chapter)) {
      errors.push(`${file}: series "${post.series}" không có chương ${post.chapter}.`)
    }
    const key = `${post.lang}:${post.series}:${post.order}`
    const previous = orderSeen.get(key)
    if (previous) warnings.push(`${file}: order ${post.order} trùng với ${fileOf(previous)} trong cùng series.`)
    orderSeen.set(key, post)
  }

  for (const warning of warnings) console.warn(`⚠️  ${warning}`)
  if (errors.length > 0) {
    throw new Error(`Nội dung có ${errors.length} lỗi:\n${errors.map((e) => `  ✗ ${e}`).join('\n')}`)
  }

  // Bỏ nội dung thô khỏi dữ liệu xuất ra (chỉ cần cho bước kiểm tra ở trên).
  for (const doc of [...data.posts, ...data.projects, ...data.pages]) delete doc.raw
}
