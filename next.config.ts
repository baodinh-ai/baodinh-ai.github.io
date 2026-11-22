import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { NextConfig } from 'next'
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants'
import { seriesList } from './config/series'
import { enabledLangs, siteConfig } from './config/site'

/*
 * Trang chi tiết chỉ được bật khi có ít nhất một mục để build: với output: 'export', Next báo lỗi
 * nếu generateStaticParams trả về mảng rỗng (ví dụ bật cờ projects khi mới có dự án nháp,
 * hoặc mọi bài đều đang là nháp). Đếm theo dữ liệu Velite vừa build (.velite/*.json).
 */
function buildableCount(collection: 'posts' | 'projects', isDev: boolean): number {
  const includeDrafts = isDev || process.env.INCLUDE_DRAFTS === '1'
  const file = path.join(process.cwd(), '.velite', `${collection}.json`)
  // Lần đầu chạy dev, Velite có thể chưa build xong: cứ bật trang.
  if (!existsSync(file)) return isDev ? 1 : 0
  const items = JSON.parse(readFileSync(file, 'utf8')) as {
    lang: string
    draft: boolean
  }[]
  return items.filter((item) => (enabledLangs as string[]).includes(item.lang) && (includeDrafts || !item.draft)).length
}
export default async function config(phase: string): Promise<NextConfig> {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER
  // `next dev`: chạy Velite ở chế độ watch (sửa MDX là thấy ngay); chờ lần build đầu để có .velite/.
  // `npm run build` gọi `velite build --strict` trước `next build` (xem package.json).
  if (isDev && !process.env.VELITE_STARTED) {
    process.env.VELITE_STARTED = '1'
    const { build } = await import('velite')
    await build({ watch: true, clean: false, strict: false })
  }
  const hasPosts = buildableCount('posts', isDev) > 0
  const hasProjects = siteConfig.flags.projects && buildableCount('projects', isDev) > 0

  return {
    // Không để `next dev` tự sinh AGENTS.md vào repo.
    agentRules: false,
    // Xuất tĩnh cho GitHub Pages: không server, không API route, không middleware, không ISR.
    output: 'export',
    // /vi/writing/slug/ → out/vi/writing/slug/index.html để GitHub Pages phục vụ đúng.
    trailingSlash: true,
    images: { unoptimized: true },
    // Trang bật/tắt theo điều kiện (đuôi file khác "page.tsx"):
    //   page.projects.tsx — danh sách dự án, khi bật cờ projects
    //   page.project.tsx  — chi tiết dự án, khi bật cờ projects và có ít nhất một dự án
    //   page.post.tsx     — chi tiết bài và trang chủ đề, khi có ít nhất một bài
    //   page.series.tsx   — trang series, khi config/series.ts có series
    pageExtensions: [
      'tsx',
      'ts',
      ...(siteConfig.flags.projects ? ['projects.tsx'] : []),
      ...(hasProjects ? ['project.tsx'] : []),
      ...(hasPosts ? ['post.tsx'] : []),
      ...(seriesList.length > 0 ? ['series.tsx'] : []),
    ],
    experimental: {
      // Trang 404 chung (app/global-not-found.tsx) vì root layout nằm trong app/[lang].
      globalNotFound: true,
    },
    turbopack: {
      rules: {
        '*.css': {
          loaders: ['@tailwindcss/turbopack'],
          as: '*.css',
        },
      },
    },
  }
}
