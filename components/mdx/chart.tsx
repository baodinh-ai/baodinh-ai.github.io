/**
 * Biểu đồ SVG vẽ lúc build (không JavaScript): line, scatter (có thể kèm đường), bar nhóm.
 * - Màu theo thứ tự cố định của bảng màu phân loại (đã kiểm tra mù màu), đổi theo theme.
 * - ≥ 2 series luôn có chú giải; mỗi điểm có <title> làm tooltip gốc của trình duyệt.
 * - Có bảng dữ liệu (thẻ <details>) cho trình đọc màn hình và người cần số liệu chính xác.
 */
import { createHash } from 'node:crypto'
import type { Lang } from '@/config/site'
import { formatTick, niceTicks, normalizeChart, parseChartSource, type ChartInput, type ChartSpec } from '@/lib/chart'

const W = 600
const H = 360
/** Cỡ chữ lớn nhất (đơn vị SVG) mà CSS dùng trên màn hình hẹp; lề tính theo cỡ này. */
const MAX_FONT = 22

type Props = {
  /** Nội dung khối ```chart (YAML). */
  source?: string
  /** Đặc tả từ khối "Biểu đồ" trong Pages CMS. */
  spec?: ChartInput
  /** Ngôn ngữ bài: quyết định chữ trong bảng dữ liệu, mô tả cho trình đọc màn hình và dấu thập phân. */
  lang?: Lang
}

const TEXT = {
  vi: {
    data: 'Xem bảng số liệu',
    x: 'x',
    decimal: ',', // tiếng Việt dùng dấu phẩy thập phân
    kind: { bar: 'Biểu đồ cột', scatter: 'Biểu đồ phân tán', line: 'Biểu đồ đường' },
    xAxis: 'trục ngang',
    yAxis: 'trục dọc',
    series: 'series',
    manySeries: 'các series',
  },
  en: {
    data: 'Show data table',
    x: 'x',
    decimal: '.',
    kind: { bar: 'Bar chart', scatter: 'Scatter plot', line: 'Line chart' },
    xAxis: 'x axis',
    yAxis: 'y axis',
    series: 'series',
    manySeries: 'series',
  },
} as const

const seriesColor = (i: number) => `var(--chart-${(i % 6) + 1})`

function textWidth(text: string) {
  return text.length * MAX_FONT * 0.58
}

/** Chia nhãn thành tối đa 2 dòng, mỗi dòng ≤ maxChars ký tự; dài hơn thì cắt bằng "…". */
function wrapLabel(label: string, maxChars: number): string[] {
  if (maxChars < 3 || label.length <= maxChars) return [label]
  const lines: string[] = []
  let current = ''
  for (const word of label.split(/\s+/)) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length <= maxChars || !current) current = candidate
    else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  const clip = (line: string) => (line.length > maxChars ? `${line.slice(0, maxChars - 1)}…` : line)
  if (lines.length <= 2) return lines.map(clip)
  return [clip(lines[0]), clip(lines.slice(1).join(' '))]
}

function roundedTopBar(x: number, y: number, w: number, h: number, r: number) {
  if (h <= 0) return ''
  const radius = Math.min(r, w / 2, h)
  return `M${x},${y + h}V${y + radius}Q${x},${y} ${x + radius},${y}H${x + w - radius}Q${x + w},${y} ${x + w},${y + radius}V${y + h}Z`
}

function extent(values: number[]): [number, number] {
  return [Math.min(...values), Math.max(...values)]
}

export function Chart({ source, spec: input, lang = 'vi' }: Props) {
  const labels = TEXT[lang]
  // Dữ liệu nhập luôn dùng dấu chấm (0.5); khi hiển thị đổi theo ngôn ngữ (0,5 trong tiếng Việt).
  const fmt = (v: number) => (labels.decimal === ',' ? formatTick(v).replace('.', ',') : formatTick(v))
  let spec: ChartSpec
  if (source) spec = parseChartSource(source)
  else if (input) spec = normalizeChart(input)
  else throw new Error('<Chart> cần source hoặc spec.')

  const xText = (i: number) => (spec.xValues ? fmt(spec.xValues[i]) : spec.xLabels[i])
  const uid = `chart-${createHash('sha1').update(JSON.stringify(spec)).digest('hex').slice(0, 8)}`
  const allY = spec.series.flatMap((s) => s.values.filter((v): v is number => v !== null))

  // Trục y
  let [yLo, yHi] = extent(allY)
  if (spec.type === 'bar') {
    yLo = Math.min(0, yLo)
    yHi = Math.max(0, yHi)
  }
  if (spec.yMin !== undefined) yLo = spec.yMin
  if (spec.yMax !== undefined) yHi = spec.yMax
  const yTicks = niceTicks(yLo, yHi, 5)
  const yDomain: [number, number] = [
    spec.yMin ?? yTicks[0],
    spec.yMax ?? yTicks[yTicks.length - 1],
  ]
  const visibleYTicks = yTicks.filter((t) => t >= yDomain[0] - 1e-9 && t <= yDomain[1] + 1e-9)

  const marginLeft = Math.max(...visibleYTicks.map((t) => textWidth(fmt(t)))) + 14
  // Nhãn nhóm của biểu đồ cột có thể xuống 2 dòng (xem wrapLabel) → chừa thêm một dòng ở lề dưới.
  const xLabelLines =
    spec.type === 'bar' || !spec.xValues
      ? Math.max(
          1,
          ...spec.xLabels.map(
            (l) => wrapLabel(l, Math.floor(((W - 18 - marginLeft) / spec.xLabels.length - 6) / (MAX_FONT * 0.58))).length,
          ),
        )
      : 1
  const margin = {
    top: spec.yLabel ? MAX_FONT + 14 : 12,
    right: 18,
    bottom: MAX_FONT * (1 + xLabelLines) + (spec.xLabel ? 14 : 0),
    left: marginLeft,
  }
  const plot = { x0: margin.left, x1: W - margin.right, y0: margin.top, y1: H - margin.bottom }

  const sy = (v: number) =>
    plot.y1 - ((v - yDomain[0]) / (yDomain[1] - yDomain[0] || 1)) * (plot.y1 - plot.y0)

  // Trục x
  let sx: (i: number) => number
  let xTickItems: { x: number; label: string; lines?: string[] }[]
  let bandWidth = 0
  if (spec.type === 'bar' || !spec.xValues) {
    const n = spec.xLabels.length
    bandWidth = (plot.x1 - plot.x0) / n
    sx = (i) => plot.x0 + bandWidth * (i + 0.5)
    // Nhãn nhóm không được mất (người đọc cần biết cột nào là nhóm nào): nhãn dài xuống tối đa 2 dòng,
    // dài hơn nữa thì cắt bằng "…" (nhãn đầy đủ trong <title> và bảng số liệu). Chỉ khi quá nhiều cột
    // đến mức mỗi cột không đủ 3 ký tự mới thưa nhãn.
    const maxChars = Math.floor((bandWidth - 6) / (MAX_FONT * 0.58))
    if (maxChars >= 3) {
      xTickItems = spec.xLabels.map((label, i) => ({ x: sx(i), label, lines: wrapLabel(label, maxChars) }))
    } else {
      const maxLabel = Math.max(...spec.xLabels.map((l) => textWidth(l)))
      const every = Math.max(1, Math.ceil((maxLabel + 8) / bandWidth))
      xTickItems = spec.xLabels.flatMap((label, i) => (i % every === 0 ? [{ x: sx(i), label }] : []))
    }
  } else {
    const xs = spec.xValues
    const [xLo, xHi] = extent(xs)
    const ticks = spec.xLog ? [...new Set(xs)].sort((a, b) => a - b) : niceTicks(xLo, xHi, 5)
    const pos = (v: number) => (spec.xLog ? Math.log(v) : v)
    const xDomain: [number, number] = [ticks[0], ticks[ticks.length - 1]]
    // Thang log có mốc ở đúng hai đầu: lùi vào nửa nhãn để nhãn không bị cắt hay chạm trục dọc.
    const inset = spec.xLog ? textWidth(fmt(xHi)) / 2 : 0
    const [x0, x1] = [plot.x0 + inset, plot.x1 - inset]
    const scaleX = (v: number) =>
      x0 + ((pos(v) - pos(xDomain[0])) / (pos(xDomain[1]) - pos(xDomain[0]) || 1)) * (x1 - x0)
    sx = (i) => scaleX(xs[i])
    const labelsFit = ticks.every((t, i) => i === 0 || scaleX(t) - scaleX(ticks[i - 1]) > textWidth(fmt(t)) + 6)
    const shown = labelsFit ? ticks : ticks.filter((_, i) => i % 2 === 0)
    xTickItems = shown.map((t) => ({ x: scaleX(t), label: fmt(t) }))
  }

  const titleId = `${uid}-title`
  const descId = `${uid}-desc`
  const seriesNames = spec.series.map((s) => s.name).join(', ')
  const description =
    labels.kind[spec.type] +
    `${spec.xLabel ? `, ${labels.xAxis}: ${spec.xLabel}` : ''}${spec.yLabel ? `, ${labels.yAxis}: ${spec.yLabel}` : ''}` +
    `; ${spec.series.length > 1 ? labels.manySeries : labels.series}: ${seriesNames}.`

  const showLegend = spec.series.length > 1
  const pointCount = spec.xLabels.length
  const zeroY = sy(Math.max(yDomain[0], Math.min(0, yDomain[1])))

  return (
    <figure className="figure chart" aria-labelledby={spec.title ? titleId : undefined}>
      {spec.title && (
        <div className="chart-title" id={titleId}>
          {spec.title}
        </div>
      )}
      {showLegend && (
        <ul className="chart-legend" aria-label="Chú giải">
          {spec.series.map((s, i) => (
            <li key={s.name}>
              <span
                aria-hidden="true"
                className={`chart-swatch${s.asLine && spec.type !== 'line' ? ' chart-swatch--line' : ''}`}
                style={{ background: seriesColor(i) }}
              />
              {s.name}
            </li>
          ))}
        </ul>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={spec.title ? `${titleId} ${descId}` : descId}>
        <desc id={descId}>{description}</desc>

        {/* Lưới ngang và nhãn trục y */}
        <g className="chart-grid">
          {visibleYTicks.map((t) => (
            <g key={t}>
              <line x1={plot.x0} x2={plot.x1} y1={sy(t)} y2={sy(t)} stroke="var(--chart-grid)" strokeWidth={1} />
              <text x={plot.x0 - 8} y={sy(t)} dy="0.35em" textAnchor="end">
                {fmt(t)}
              </text>
            </g>
          ))}
        </g>
        {spec.yLabel && (
          <text x={plot.x0} y={MAX_FONT - 4} textAnchor="start" className="chart-axis-title">
            {spec.yLabel}
          </text>
        )}

        {/* Trục x */}
        <line x1={plot.x0} x2={plot.x1} y1={plot.y1} y2={plot.y1} stroke="var(--chart-axis)" strokeWidth={1} />
        {spec.type === 'bar' && zeroY !== plot.y1 && (
          <line x1={plot.x0} x2={plot.x1} y1={zeroY} y2={zeroY} stroke="var(--chart-axis)" strokeWidth={1} />
        )}
        {xTickItems.map((tick, i) => (
          <text key={`${tick.label}-${i}`} x={tick.x} y={plot.y1 + MAX_FONT + 4} textAnchor="middle">
            {tick.lines && (tick.lines.length > 1 || tick.lines[0] !== tick.label) ? (
              <>
                <title>{tick.label}</title>
                {tick.lines.map((line, k) => (
                  <tspan key={k} x={tick.x} dy={k === 0 ? 0 : '1.15em'}>
                    {line}
                  </tspan>
                ))}
              </>
            ) : (
              tick.label
            )}
          </text>
        ))}
        {spec.xLabel && (
          <text x={(plot.x0 + plot.x1) / 2} y={H - 6} textAnchor="middle" className="chart-axis-title">
            {spec.xLabel}
          </text>
        )}

        {/* Dữ liệu */}
        {spec.type === 'bar'
          ? spec.series.map((s, si) => {
              const groupGap = 2
              const inner = bandWidth * 0.72
              const barW = Math.max(2, (inner - groupGap * (spec.series.length - 1)) / spec.series.length)
              return (
                <g key={s.name} fill={seriesColor(si)}>
                  {s.values.map((v, i) => {
                    if (v === null) return null
                    const left = sx(i) - inner / 2 + si * (barW + groupGap)
                    const top = sy(Math.max(v, 0))
                    const height = Math.abs(sy(v) - zeroY)
                    const d =
                      v >= 0
                        ? roundedTopBar(left, top, barW, height, 4)
                        : `M${left},${zeroY}h${barW}v${height}h${-barW}Z`
                    return (
                      <path key={i} d={d}>
                        <title>{`${s.name} · ${xText(i)}: ${fmt(v)}`}</title>
                      </path>
                    )
                  })}
                </g>
              )
            })
          : spec.series.map((s, si) => {
              const color = seriesColor(si)
              const points = s.values
                .map((v, i) => (v === null ? null : { x: sx(i), y: sy(v), v, i }))
                .filter((p): p is { x: number; y: number; v: number; i: number } => p !== null)
                .sort((a, b) => a.x - b.x)
              const showDots = !s.asLine || points.length <= 24
              return (
                <g key={s.name}>
                  {s.asLine && points.length > 1 && (
                    <path
                      d={points.map((p, k) => `${k === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join('')}
                      fill="none"
                      stroke={color}
                      strokeWidth={2.5}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  )}
                  {showDots &&
                    points.map((p) => (
                      <circle
                        key={p.i}
                        cx={p.x}
                        cy={p.y}
                        r={s.asLine ? 3.5 : 4.5}
                        fill={color}
                        stroke="var(--color-bg)"
                        strokeWidth={1.5}
                      >
                        <title>{`${s.name} · ${spec.xLabel ?? labels.x} = ${xText(p.i)}: ${fmt(p.v)}`}</title>
                      </circle>
                    ))}
                </g>
              )
            })}
      </svg>
      <details className="chart-data">
        <summary>{labels.data}</summary>
        <div className="table-wrap" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">{spec.xLabel ?? labels.x}</th>
                {spec.series.map((s) => (
                  <th scope="col" key={s.name}>
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: pointCount }, (_, i) => (
                <tr key={i}>
                  <th scope="row">{xText(i)}</th>
                  {spec.series.map((s) => (
                    <td key={s.name}>{s.values[i] === null ? '' : fmt(s.values[i]!)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      {spec.caption && <figcaption>{spec.caption}</figcaption>}
    </figure>
  )
}
