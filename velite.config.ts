/**
 * Lớp nội dung: Velite đọc MDX + frontmatter trong content/, kiểm tra schema (Zod)
 * và xuất dữ liệu vào .velite/. Sai schema → build thất bại → site giữ bản cũ.
 */
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeKatex from 'rehype-katex'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeSlug from 'rehype-slug'
import remarkMath from 'remark-math'
import { defineCollection, defineConfig, s } from 'velite'
import { validateContent } from './lib/content-checks'
import rehypeA11y from './lib/mdx/rehype-a11y'
import rehypeMathNowrap from './lib/mdx/rehype-math-nowrap'
import remarkVisuals from './lib/mdx/remark-visuals'

// Pages CMS có thể ghi trường để trống thành "" hoặc null; coi như không có giá trị.
const empty = (value: unknown) => (value === '' || value === null ? undefined : value)
const emptyNumber = (value: unknown) => {
  if (value === '' || value === null || value === undefined) return undefined
  return typeof value === 'string' ? Number(value) : value
}
const emptyList = (value: unknown) => (value === '' || value === null || value === undefined ? [] : value)

const optionalString = () => s.preprocess(empty, s.string().optional())
const optionalDate = () => s.preprocess(empty, s.isodate().optional())
const optionalInt = (min: number, max?: number) =>
  s.preprocess(emptyNumber, (max === undefined ? s.number().int().min(min) : s.number().int().min(min).max(max)).optional())
const stringList = () => s.preprocess(emptyList, s.array(s.string()))

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const slug = () =>
  s.string().regex(slugPattern, 'slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang (ví dụ: ml-la-gi)')

/* ------------------------------------------------------------------ */
/* Khối hình minh họa (visuals): soạn bằng form trong Pages CMS,       */
/* chèn vào bài bằng <Visual id="..." />.                              */
/* ------------------------------------------------------------------ */
const visualId = () =>
  s.string().regex(slugPattern, 'Mã (id) của hình chỉ gồm chữ thường không dấu, số và gạch ngang (ví dụ: so-do-1)')

const visualImage = s.object({
  kind: s.literal('image'),
  id: visualId(),
  src: s.string().min(1, 'Khối Ảnh cần chọn một ảnh'),
  srcDark: optionalString(),
  alt: s.string().trim().min(1, 'Khối Ảnh cần mô tả ảnh (alt)'),
  caption: optionalString(),
  size: s.preprocess(empty, s.enum(['small', 'medium', 'full']).optional()),
})

const visualGallery = s.object({
  kind: s.literal('gallery'),
  id: visualId(),
  images: s
    .array(
      s.object({
        src: s.string().min(1),
        alt: s.string().trim().min(1, 'Mỗi ảnh trong Bộ ảnh cần mô tả (alt)'),
        caption: optionalString(),
      }),
    )
    .min(2, 'Bộ ảnh cần ít nhất 2 ảnh')
    .max(6, 'Bộ ảnh tối đa 6 ảnh'),
  columns: s.preprocess(emptyNumber, s.number().int().min(2).max(3).optional()),
  caption: optionalString(),
})

const visualChart = s.object({
  kind: s.literal('chart'),
  id: visualId(),
  type: s.preprocess(empty, s.enum(['line', 'scatter', 'bar']).default('line')),
  title: optionalString(),
  x: optionalString(),
  y: optionalString(),
  lines: optionalString(),
  yMin: s.preprocess(emptyNumber, s.number().optional()),
  yMax: s.preprocess(emptyNumber, s.number().optional()),
  data: s.string().min(1, 'Khối Biểu đồ cần dữ liệu (data)'),
  caption: optionalString(),
})

const visualDiagram = s.object({
  kind: s.literal('diagram'),
  id: visualId(),
  code: s.string().min(1, 'Khối Sơ đồ cần mã Mermaid'),
  caption: optionalString(),
})

const visualVideo = s.object({
  kind: s.literal('video'),
  id: visualId(),
  src: s.string().min(1, 'Khối Video cần chọn file video'),
  poster: optionalString(),
  alt: s.string().trim().min(1, 'Khối Video cần mô tả nội dung video'),
  caption: optionalString(),
  autoplay: s.preprocess(empty, s.boolean().default(false)),
})

export const visualSchema = s.discriminatedUnion('kind', [
  visualImage,
  visualGallery,
  visualChart,
  visualDiagram,
  visualVideo,
])

const visuals = () => s.preprocess(emptyList, s.array(visualSchema))

/** Ngôn ngữ lấy từ thư mục (posts/vi/..., posts/en/...); trường lang nếu có phải khớp. */
function langFromPath(path: string): 'vi' | 'en' {
  const match = path.match(/(?:^|\/)(vi|en)(?:\/|$)|\.(vi|en)$/)
  return (match?.[1] ?? match?.[2] ?? 'vi') as 'vi' | 'en'
}

const posts = defineCollection({
  name: 'Post',
  pattern: 'posts/**/*.mdx',
  schema: s
    .object({
      title: s.string().trim().min(1).max(120, 'title tối đa 120 ký tự'),
      description: s.string().trim().min(1).max(200, 'description tối đa 200 ký tự'),
      /** Bài tiếng Việt: tiêu đề/mô tả tiếng Anh hiện trong danh sách bài trên site /en/ (tùy chọn). */
      englishTitle: s.preprocess(empty, s.string().trim().max(120).optional()),
      englishDescription: s.preprocess(empty, s.string().trim().max(200).optional()),
      slug: slug(),
      lang: s.preprocess(empty, s.enum(['vi', 'en']).optional()),
      type: s.enum(['article', 'note', 'guide']),
      date: s.isodate(),
      updated: optionalDate(),
      tags: s.array(s.string()).min(1, 'Cần ít nhất 1 tag').max(4, 'Tối đa 4 tag'),
      draft: s.preprocess(empty, s.boolean().default(false)),
      series: optionalString(),
      chapter: optionalInt(1, 12),
      order: optionalInt(0),
      related: stringList(),
      translationOf: optionalString(),
      cover: optionalString(),
      visuals: visuals(),
      path: s.path(),
      raw: s.raw(),
      metadata: s.metadata(),
      toc: s.toc({ maxDepth: 3 }),
      body: s.mdx(),
    })
    .superRefine((post, ctx) => {
      const fromPath = langFromPath(post.path)
      if (post.lang && post.lang !== fromPath) {
        ctx.addIssue({ code: 'custom', message: `lang là "${post.lang}" nhưng file nằm trong thư mục ${fromPath}` })
      }
      if (post.series && (post.chapter === undefined || post.order === undefined)) {
        ctx.addIssue({ code: 'custom', message: 'Bài thuộc series cần có chapter (1–12) và order' })
      }
      if (!post.series && (post.chapter !== undefined || post.order !== undefined)) {
        ctx.addIssue({ code: 'custom', message: 'chapter và order chỉ dùng khi bài thuộc một series' })
      }
    })
    .transform((post) => ({
      ...post,
      lang: langFromPath(post.path),
      url: `/${langFromPath(post.path)}/writing/${post.slug}/`,
    })),
})

const projects = defineCollection({
  name: 'Project',
  pattern: 'projects/**/*.mdx',
  schema: s
    .object({
      title: s.string().trim().min(1).max(120),
      description: s.string().trim().min(1).max(200),
      slug: slug(),
      lang: s.preprocess(empty, s.enum(['vi', 'en']).optional()),
      date: s.isodate(),
      status: s.enum(['done', 'ongoing', 'archived']),
      tags: s.array(s.string()).min(1).max(4),
      links: s.preprocess(
        (value) => (value === null || value === '' ? {} : value),
        s
          .object({
            repo: optionalString(),
            demo: optionalString(),
            paper: optionalString(),
          })
          .default({}),
      ),
      featured: s.preprocess(empty, s.boolean().default(false)),
      related: stringList(),
      translationOf: optionalString(),
      draft: s.preprocess(empty, s.boolean().default(false)),
      cover: optionalString(),
      visuals: visuals(),
      path: s.path(),
      raw: s.raw(),
      toc: s.toc({ maxDepth: 3 }),
      body: s.mdx(),
    })
    .transform((project) => ({
      ...project,
      lang: langFromPath(project.path),
      url: `/${langFromPath(project.path)}/projects/${project.slug}/`,
    })),
})

const pages = defineCollection({
  name: 'Page',
  pattern: 'pages/*.mdx',
  schema: s
    .object({
      title: optionalString(),
      description: optionalString(),
      path: s.path(),
      raw: s.raw(),
      body: s.mdx(),
    })
    .transform((page) => {
      // about.vi.mdx → name "about", lang "vi"
      const base = page.path.split('/').pop() ?? ''
      const [name, lang = 'vi'] = base.split('.')
      return { ...page, name, lang: lang as 'vi' | 'en', visuals: [] as never[] }
    }),
})

export default defineConfig({
  root: 'content',
  // Lưu ý: CLI `velite build` mặc định --strict=false và ghi đè dòng này, nên package.json luôn truyền --strict.
  strict: true,
  output: {
    data: '.velite',
    assets: 'public/static',
    base: '/static/',
    name: '[name]-[hash:6].[ext]',
    clean: true,
  },
  collections: { posts, projects, pages },
  mdx: {
    gfm: true,
    copyLinkedFiles: false,
    remarkPlugins: [remarkMath, remarkVisuals],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'wrap',
          properties: { className: ['heading-anchor'] },
        },
      ],
      [rehypeKatex, { strict: 'ignore', output: 'htmlAndMathml' }],
      rehypeMathNowrap,
      rehypeA11y,
      [
        rehypePrettyCode,
        {
          theme: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
          keepBackground: false,
          bypassInlineCode: true,
          defaultLang: { block: 'plaintext' },
        },
      ],
    ],
  },
  prepare: (data) => {
    validateContent(data)
  },
})
