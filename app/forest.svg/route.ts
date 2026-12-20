import { buildLayer, layers } from '@/lib/forest'

export const dynamic = 'force-static'

/** Các đường nét dùng chung được cache một lần. Màu sắc và chuyển động vẫn do CSS của trang điều khiển. */
export function GET() {
  const paths = layers.flatMap((layer, i) =>
    Object.entries(buildLayer(layer))
      .filter(([, d]) => d)
      .map(([part, d]) => `<path id="layer-${i}-${part}" d="${d}"/>`),
  )
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg"><defs>${paths.join('')}</defs></svg>`, {
    headers: { 'Content-Type': 'image/svg+xml' },
  })
}
