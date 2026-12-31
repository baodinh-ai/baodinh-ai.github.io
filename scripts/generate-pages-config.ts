/**
 * Sinh .pages.yml (cấu hình Pages CMS) từ config/tags.ts, config/series.ts và cờ trong config/site.ts,
 * để danh sách chọn trong form luôn khớp schema Velite (SPEC: "Trường type, tags, series dùng danh sách
 * chọn có sẵn khớp với schema").
 *
 *   npm run cms:sync    ghi lại .pages.yml (chạy sau khi thêm tag, series hoặc bật cờ)
 *   npm run cms:check   chỉ kiểm tra .pages.yml có đang khớp không (dùng trong CI)
 *
 * Tài liệu cấu hình: https://pagescms.org/docs/configuration/
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { stringify } from 'yaml'
import { seriesList } from '../config/series'
import { siteConfig, type Lang } from '../config/site'
import { tags } from '../config/tags'

const FILE = path.join(process.cwd(), '.pages.yml')

type Field = Record<string, unknown>

const SLUG_PATTERN = {
  regex: '^[a-z0-9]+(-[a-z0-9]+)*$',
  message: 'Chỉ gồm chữ thường không dấu, số và dấu gạch ngang, ví dụ: ml-la-gi',
}

/* ------------------------------------------------------------------ */
/* Khối hình minh họa — khớp visualSchema trong velite.config.ts        */
/* ------------------------------------------------------------------ */
const idField: Field = {
  name: 'id',
  label: 'Mã hình',
  type: 'string',
  required: true,
  pattern: {
    regex: SLUG_PATTERN.regex,
    message: 'Chữ thường không dấu, số, gạch ngang, ví dụ: so-do-1',
  },
  description: 'Chèn hình vào nội dung bằng một dòng riêng: <Visual id="mã-hình" />',
}
const captionField: Field = {
  name: 'caption',
  label: 'Chú thích',
  type: 'string',
  description: 'Hiện dưới hình, ví dụ: "Hình 1. Đường hồi quy khớp với dữ liệu."',
}

const visualBlocks: Field[] = [
  {
    name: 'image',
    label: 'Ảnh',
    fields: [
      idField,
      { name: 'src', label: 'Ảnh', type: 'image', required: true, options: { media: 'images' } },
      {
        name: 'srcDark',
        label: 'Ảnh cho chế độ tối (tùy chọn)',
        type: 'image',
        options: { media: 'images' },
        description: 'Dùng khi ảnh có nền trắng hoặc chữ tối, khó nhìn trên nền tối.',
      },
      {
        name: 'alt',
        label: 'Mô tả ảnh (alt)',
        type: 'text',
        required: true,
        description: 'Tả nội dung ảnh cho người không nhìn thấy, ví dụ: "Biểu đồ loss giảm dần qua 10 epoch".',
      },
      captionField,
      {
        name: 'size',
        label: 'Kích thước',
        type: 'select',
        options: {
          values: [
            { name: 'full', label: 'Rộng bằng cột chữ (mặc định)' },
            { name: 'medium', label: 'Vừa (khoảng 2/3)' },
            { name: 'small', label: 'Nhỏ (khoảng 1/2)' },
          ],
        },
      },
    ],
  },
  {
    name: 'gallery',
    label: 'Bộ ảnh (2–6 ảnh cạnh nhau)',
    fields: [
      idField,
      {
        name: 'images',
        label: 'Các ảnh',
        type: 'object',
        list: { min: 2, max: 6 },
        fields: [
          { name: 'src', label: 'Ảnh', type: 'image', required: true, options: { media: 'images' } },
          { name: 'alt', label: 'Mô tả ảnh (alt)', type: 'text', required: true },
          { name: 'caption', label: 'Chú thích nhỏ', type: 'string' },
        ],
      },
      {
        name: 'columns',
        label: 'Số cột',
        type: 'select',
        options: {
          values: [
            { name: '2', label: '2 cột' },
            { name: '3', label: '3 cột' },
          ],
        },
      },
      captionField,
    ],
  },
  {
    name: 'chart',
    label: 'Biểu đồ (vẽ từ số liệu)',
    fields: [
      idField,
      {
        name: 'type',
        label: 'Loại biểu đồ',
        type: 'select',
        required: true,
        default: 'line',
        options: {
          values: [
            { name: 'line', label: 'Đường — xu hướng theo thời gian/bước (loss theo epoch)' },
            { name: 'scatter', label: 'Phân tán — quan hệ giữa hai đại lượng' },
            { name: 'bar', label: 'Cột — so sánh giữa các nhóm' },
          ],
        },
      },
      { name: 'title', label: 'Tiêu đề biểu đồ', type: 'string' },
      { name: 'x', label: 'Tên trục ngang', type: 'string', description: 'Ví dụ: Epoch' },
      { name: 'y', label: 'Tên trục dọc', type: 'string', description: 'Ví dụ: Loss' },
      {
        name: 'data',
        label: 'Số liệu (CSV)',
        type: 'text',
        required: true,
        description:
          'Dòng đầu là tiêu đề: cột 1 là trục ngang, mỗi cột sau là một đường/nhóm (tối đa 6). ' +
          'Số thập phân dùng dấu chấm. Ô trống = không có điểm. Ví dụ:\n' +
          'epoch, Train, Test\n1, 0.92, 0.95\n2, 0.61, 0.70\n3, 0.44, 0.58',
      },
      {
        name: 'lines',
        label: 'Cột vẽ thành đường (chỉ cho biểu đồ phân tán)',
        type: 'string',
        description: 'Tên cột, cách nhau bởi dấu phẩy. Ví dụ: Mô hình — để vẽ đường hồi quy trên các điểm.',
      },
      { name: 'yMin', label: 'Trục dọc bắt đầu từ (tùy chọn)', type: 'number' },
      { name: 'yMax', label: 'Trục dọc kết thúc ở (tùy chọn)', type: 'number' },
      captionField,
    ],
  },
  {
    name: 'diagram',
    label: 'Sơ đồ (Mermaid)',
    fields: [
      idField,
      {
        name: 'code',
        label: 'Mã Mermaid',
        type: 'text',
        required: true,
        description:
          'Hỗ trợ: graph/flowchart, sequenceDiagram, stateDiagram-v2, classDiagram, erDiagram. Ví dụ:\n' +
          'graph LR\n  A[Dữ liệu] --> B[Mô hình]\n  B --> C[Dự đoán]\n' +
          'Thử trước tại https://mermaid.live',
      },
      captionField,
    ],
  },
  {
    name: 'video',
    label: 'Video ngắn',
    fields: [
      idField,
      {
        name: 'src',
        label: 'File video (.mp4, .webm)',
        type: 'file',
        required: true,
        options: { media: 'videos' },
        description: 'Nên dưới 10 MB. Video dài hơn: đăng YouTube rồi dán link vào nội dung.',
      },
      { name: 'poster', label: 'Ảnh bìa (tùy chọn)', type: 'image', options: { media: 'images' } },
      {
        name: 'alt',
        label: 'Mô tả nội dung video',
        type: 'text',
        required: true,
        description: 'Cho người không xem được video: video cho thấy điều gì.',
      },
      captionField,
      {
        name: 'autoplay',
        label: 'Tự phát, lặp lại, không tiếng (kiểu ảnh động)',
        type: 'boolean',
        default: false,
      },
    ],
  },
]

const visualsField: Field = {
  name: 'visuals',
  label: 'Hình minh họa',
  description: 'Thêm ảnh, biểu đồ, sơ đồ hoặc video rồi chèn `<Visual id="mã-hình" />` vào bài.',
  type: 'block',
  list: { collapsible: { collapsed: true, summary: '{index}. {id}' } },
  blockKey: 'kind',
  blocks: visualBlocks,
}

/* ------------------------------------------------------------------ */
/* Trường chung                                                       */
/* ------------------------------------------------------------------ */
const bodyField = (description: string): Field => ({
  name: 'body',
  label: 'Nội dung',
  type: 'code',
  options: { format: 'mdx' },
  description,
})

const BODY_HELP =
  'Viết bằng Markdown hoặc MDX. Để chèn hình, đặt `<Visual id="mã-hình" />` trên một dòng riêng. ' +
  `[Xem cách viết bài](${siteConfig.repoUrl}/blob/main/docs/huong-dan-viet-bai.md)`

const tagField: Field = {
  name: 'tags',
  label: 'Chủ đề',
  type: 'select',
  required: true,
  description: 'Chọn từ 1 đến 4 chủ đề. Chủ đề đầu tiên sẽ hiện trên thẻ bài viết ở trang chủ.',
  options: {
    multiple: true,
    min: 1,
    max: 4,
    values: tags.map((tag) => ({ name: tag.slug, label: tag.label.vi })),
  },
}

const slugField: Field = {
  name: 'slug',
  label: 'Đường dẫn (slug)',
  type: 'string',
  required: true,
  pattern: SLUG_PATTERN,
  description: 'Phần cuối của đường dẫn. Sau khi đăng, giữ nguyên để các link cũ vẫn mở được.',
}

const coverField: Field = {
  name: 'cover',
  label: 'Ảnh xem trước khi chia sẻ (tùy chọn)',
  type: 'image',
  options: { media: 'images' },
  description: 'Ảnh 1200×630 hiện khi chia sẻ lên X. Bỏ trống thì site tự tạo ảnh từ tiêu đề.',
}

function relatedField(collection: string): Field {
  return {
    name: 'related',
    label: 'Bài liên quan',
    type: 'reference',
    options: { collection, multiple: true, max: 5, value: '{fields.slug}', label: '{fields.title}' },
  }
}

function postFields(lang: Lang): Field[] {
  const fields: Field[] = [
    { name: 'title', label: 'Tiêu đề', type: 'string', required: true, options: { maxlength: 120 } },
    {
      name: 'date',
      label: 'Ngày đăng',
      type: 'date',
      required: true,
      options: { format: 'yyyy-MM-dd' },
      description: 'Bạn có thể sửa ngày này sau khi đăng. Blog và RSS xếp bài mới nhất lên đầu.',
    },
    {
      name: 'updated',
      label: 'Ngày cập nhật',
      type: 'date',
      default: '',
      options: { format: 'yyyy-MM-dd' },
      description: 'Để trống nếu chưa sửa bài. Đổi ngày này vẫn giữ nguyên ngày đăng.',
    },
    {
      name: 'draft',
      label: 'Nháp',
      type: 'boolean',
      default: true,
      description: 'Bật để ẩn bài. Tắt và lưu để đăng ngay, kể cả khi bạn chọn ngày trong tương lai.',
    },
    {
      name: 'description',
      label: 'Mô tả ngắn',
      type: 'text',
      required: true,
      options: { maxlength: 200 },
      description: 'Viết một hoặc hai câu giới thiệu bài, tối đa 200 ký tự.',
    },
    bodyField(BODY_HELP),
    slugField,
    { name: 'lang', label: 'Ngôn ngữ', type: 'string', hidden: true, default: lang },
    {
      name: 'type',
      label: 'Loại bài',
      type: 'select',
      required: true,
      default: 'article',
      options: {
        values: [
            { name: 'article', label: 'Bài viết' },
            { name: 'guide', label: 'Hướng dẫn' },
            { name: 'note', label: 'Ghi chú' },
        ],
      },
    },
    tagField,
    {
      name: 'series',
      label: 'Series (tùy chọn)',
      type: 'select',
      options: { values: seriesList.map((series) => ({ name: series.slug, label: series.title.vi })) },
    },
    {
      name: 'chapter',
      label: 'Chương (khi thuộc series)',
      type: 'number',
      options: { min: 1, max: 12 },
      description: 'Bắt buộc nếu có chọn series.',
    },
    {
      name: 'order',
      label: 'Thứ tự trong series',
      type: 'number',
      options: { min: 0 },
      description: 'Thứ tự trong cả series, số nhỏ đọc trước. Được phép nhảy số để chừa chỗ cho bài sẽ viết. Bắt buộc nếu có chọn series.',
    },
    relatedField(`posts-${lang}`),
  ]
  if (lang === 'vi') {
    fields.push(
      {
        name: 'englishTitle',
        label: 'Tiêu đề tiếng Anh (tùy chọn)',
        type: 'string',
        options: { maxlength: 120 },
        description: 'Hiện trong danh sách bài trên site tiếng Anh. Để trống thì dùng tiêu đề tiếng Việt.',
      },
      {
        name: 'englishDescription',
        label: 'Mô tả tiếng Anh (tùy chọn)',
        type: 'text',
        options: { maxlength: 200 },
        description: 'Hiện dưới tiêu đề trong danh sách bài trên site tiếng Anh.',
      },
    )
  }
  if (lang !== 'vi') {
    fields.push({
      name: 'translationOf',
      label: 'Bản dịch của bài (VI)',
      type: 'reference',
      options: { collection: 'posts-vi', value: '{fields.slug}', label: '{fields.title}' },
    })
  }
  fields.push(coverField, visualsField)
  return fields
}

function postCollection(lang: Lang): Field {
  return {
    name: `posts-${lang}`,
    label: lang === 'vi' ? 'Bài viết' : 'Bài viết (EN)',
    icon: 'News01',
    create: { label: 'Viết bài mới' },
    type: 'collection',
    path: `content/posts/${lang}`,
    filename: '{fields.slug}.mdx',
    format: 'yaml-frontmatter',
    view: {
      fields: ['title', 'date', 'updated', 'draft', 'type'],
      primary: 'title',
      sort: ['date', 'updated', 'title'],
      default: { sort: 'date', order: 'desc' },
      search: ['title', 'description', 'slug'],
    },
    fields: postFields(lang),
  }
}

function projectCollection(lang: Lang): Field {
  return {
    name: `projects-${lang}`,
    label: siteConfig.flags.projects ? 'Dự án' : 'Dự án (đang ẩn)',
    create: { label: 'Thêm dự án' },
    type: 'collection',
    path: `content/projects/${lang}`,
    filename: '{fields.slug}.mdx',
    format: 'yaml-frontmatter',
    view: {
      fields: ['title', 'date', 'status', 'draft'],
      primary: 'title',
      sort: ['date', 'title'],
      default: { sort: 'date', order: 'desc' },
    },
    fields: [
      { name: 'title', label: 'Tên dự án', type: 'string', required: true, options: { maxlength: 120 } },
      { name: 'description', label: 'Mô tả ngắn', type: 'text', required: true, options: { maxlength: 200 } },
      slugField,
      { name: 'lang', label: 'Ngôn ngữ', type: 'string', hidden: true, default: lang },
      { name: 'date', label: 'Ngày', type: 'date', required: true, options: { format: 'yyyy-MM-dd' } },
      {
        name: 'status',
        label: 'Trạng thái',
        type: 'select',
        required: true,
        default: 'ongoing',
        options: {
          values: [
            { name: 'ongoing', label: 'Đang làm' },
            { name: 'done', label: 'Hoàn thành' },
            { name: 'archived', label: 'Lưu trữ' },
          ],
        },
      },
      tagField,
      {
        name: 'links',
        label: 'Liên kết',
        type: 'object',
        fields: [
          { name: 'repo', label: 'Repo (GitHub)', type: 'string' },
          { name: 'demo', label: 'Demo', type: 'string' },
          { name: 'paper', label: 'Paper / báo cáo', type: 'string' },
        ],
      },
      { name: 'featured', label: 'Nổi bật', type: 'boolean', default: false },
      relatedField(`posts-${lang}`),
      {
        name: 'draft',
        label: 'Nháp',
        type: 'boolean',
        default: true,
        description: 'Bỏ chọn rồi lưu là đăng.',
      },
      coverField,
      visualsField,
      bodyField('Theo khung 4 mục: ## Bài toán · ## Cách làm · ## Kết quả và giới hạn · ## Code và demo. ' + BODY_HELP),
    ],
  }
}

function aboutFile(lang: Lang): Field {
  return {
    name: `about-${lang}`,
    label: lang === 'vi' ? 'Giới thiệu' : 'About (EN)',
    type: 'file',
    path: `content/pages/about.${lang}.mdx`,
    format: 'yaml-frontmatter',
    fields: [
      { name: 'title', label: 'Tiêu đề trang', type: 'string', required: true },
      { name: 'description', label: 'Mô tả ngắn', type: 'text', required: true },
      bodyField('Markdown/MDX. Link mạng xã hội và email sửa trong config/site.ts.'),
    ],
  }
}

export function buildPagesConfig() {
  const english = siteConfig.flags.english
  return {
    media: [
      { name: 'images', label: 'Ảnh', input: 'public/images', output: '/images', categories: ['image'], rename: 'safe' },
      {
        name: 'videos',
        label: 'Video',
        input: 'public/videos',
        output: '/videos',
        extensions: ['mp4', 'webm'],
        rename: 'safe',
      },
    ],
    content: [
      postCollection('vi'),
      ...(english ? [postCollection('en')] : []),
      aboutFile('vi'),
      ...(english ? [aboutFile('en')] : []),
      projectCollection('vi'),
    ],
    settings: {
      content: { merge: true },
      commit: {
        templates: {
          create: 'content: tạo {path} (Pages CMS)',
          update: 'content: sửa {path} (Pages CMS)',
          delete: 'content: xóa {path} (Pages CMS)',
          rename: 'content: đổi tên {oldPath} thành {newPath} (Pages CMS)',
        },
      },
    },
  }
}

const HEADER = `# Cấu hình Pages CMS — https://pagescms.org/docs/configuration/
# FILE TỰ SINH bởi scripts/generate-pages-config.ts. Đừng sửa tay:
# sửa config/tags.ts, config/series.ts, config/site.ts hoặc script rồi chạy \`npm run cms:sync\`.
`

export function renderPagesConfig(): string {
  return HEADER + '\n' + stringify(buildPagesConfig(), { lineWidth: 0, aliasDuplicateObjects: false })
}

function main() {
  const next = renderPagesConfig()
  if (process.argv.includes('--check')) {
    const current = existsSync(FILE) ? readFileSync(FILE, 'utf8') : ''
    if (current !== next) {
      console.error('✗ .pages.yml không khớp config (tags, series, cờ). Chạy `npm run cms:sync` rồi commit.')
      process.exit(1)
    }
    console.log('✓ .pages.yml khớp config')
    return
  }
  writeFileSync(FILE, next)
  console.log('✓ Đã ghi .pages.yml')
}

main()
