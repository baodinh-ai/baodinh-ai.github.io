/**
 * Sinh ảnh xem trước 1200×630 (Open Graph / thẻ X) bằng Satori → PNG (resvg).
 * Font Be Vietnam Pro hiển thị đủ dấu tiếng Việt.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'

const FONT_DIR = path.join(process.cwd(), 'assets', 'fonts')
const fonts = [
  { name: 'Be Vietnam Pro', data: readFileSync(path.join(FONT_DIR, 'BeVietnamPro-Regular.ttf')), weight: 400 as const, style: 'normal' as const },
  { name: 'Be Vietnam Pro', data: readFileSync(path.join(FONT_DIR, 'BeVietnamPro-SemiBold.ttf')), weight: 600 as const, style: 'normal' as const },
]

const COLORS = {
  bg: '#fbfaf6',
  fg: '#1f1e1c',
  muted: '#5b5954',
  accent: '#0f6b62',
  soft: '#dcefeb',
  border: '#e3e0d6',
}

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } }

function h(type: string, style: Record<string, unknown>, children?: unknown): Node {
  return { type, props: { style, children } }
}

export type OgInput = {
  /** Tiêu đề lớn. */
  title: string
  /** Dòng nhỏ phía trên tiêu đề, ví dụ "Hướng dẫn · Series Từ ML cơ bản đến AI Agent". */
  eyebrow?: string
  /** Tên blog. */
  siteName: string
  /** Dòng dưới cùng, ví dụ tagline hoặc tên miền. */
  footer?: string
}

function titleSize(title: string) {
  const length = [...title].length
  if (length <= 40) return 72
  if (length <= 70) return 60
  if (length <= 100) return 50
  return 44
}

export async function renderOgImage({ title, eyebrow, siteName, footer }: OgInput): Promise<Buffer> {
  const tree = h(
    'div',
    {
      // Satori tính width/height không gồm padding/border (content-box) nên trừ trước:
      // 1200 − 2×80 = 1040; 630 − 64 − 56 − 16 (viền trên) = 494.
      width: 1040,
      height: 494,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 80px 56px',
      background: COLORS.bg,
      color: COLORS.fg,
      fontFamily: 'Be Vietnam Pro',
      borderTop: `16px solid ${COLORS.accent}`,
    },
    [
      h('div', { display: 'flex', flexDirection: 'column', gap: 28, width: 1040 }, [
        eyebrow
          ? h(
              'div',
              {
                display: 'flex',
                alignSelf: 'flex-start',
                fontSize: 28,
                fontWeight: 600,
                color: COLORS.accent,
                background: COLORS.soft,
                padding: '8px 20px',
                borderRadius: 999,
              },
              eyebrow,
            )
          : h('div', { display: 'flex' }, ''),
        h(
          'div',
          {
            display: 'flex',
            width: 1040,
            fontSize: titleSize(title),
            fontWeight: 600,
            lineHeight: 1.25,
            letterSpacing: '-0.01em',
          },
          title,
        ),
      ]),
      h(
        'div',
        {
          display: 'flex',
          width: 1040,
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          borderTop: `2px solid ${COLORS.border}`,
          paddingTop: 28,
          fontSize: 28,
          color: COLORS.muted,
        },
        [
          h('div', { display: 'flex', fontWeight: 600, color: COLORS.fg, fontSize: 32 }, siteName),
          footer ? h('div', { display: 'flex', maxWidth: 700, textAlign: 'right' }, footer) : h('div', { display: 'flex' }, ''),
        ],
      ),
    ],
  )

  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts })
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng()
}

/**
 * Favicon: chữ cái đầu của tên blog trên nền màu nhấn. Satori đổi chữ thành path nên SVG
 * hiển thị giống nhau trên mọi máy (không phụ thuộc font cài sẵn).
 */
export async function renderFavicon(name: string): Promise<{ svg: string; png32: Buffer; png180: Buffer }> {
  const letter = ([...name.trim()][0] ?? 'B').toLocaleUpperCase('vi')
  const tree = h(
    'div',
    {
      width: 64,
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: COLORS.accent,
      borderRadius: 14,
      color: COLORS.bg,
      fontFamily: 'Be Vietnam Pro',
      fontWeight: 600,
      fontSize: 44,
      lineHeight: 1,
    },
    letter,
  )
  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], { width: 64, height: 64, fonts })
  const png = (size: number) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng()
  return { svg, png32: png(32), png180: png(180) }
}

/** Bọc một ảnh PNG thành file .ico (định dạng ICO chứa PNG, mọi trình duyệt hiện đại đều đọc được). */
export function pngToIco(png: Buffer, size: number): Buffer {
  const header = Buffer.alloc(6 + 16)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: icon
  header.writeUInt16LE(1, 4) // số ảnh
  header.writeUInt8(size >= 256 ? 0 : size, 6) // rộng
  header.writeUInt8(size >= 256 ? 0 : size, 7) // cao
  header.writeUInt8(0, 8) // số màu (0 = không dùng bảng màu)
  header.writeUInt8(0, 9) // reserved
  header.writeUInt16LE(1, 10) // color planes
  header.writeUInt16LE(32, 12) // bit mỗi điểm ảnh
  header.writeUInt32LE(png.length, 14) // kích thước dữ liệu ảnh
  header.writeUInt32LE(22, 18) // vị trí dữ liệu ảnh
  return Buffer.concat([header, png])
}
