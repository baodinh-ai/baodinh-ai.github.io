/**
 * Đặc tả biểu đồ dùng chung cho khối ```chart trong MDX và khối "Biểu đồ" trong Pages CMS.
 *
 * Dữ liệu là bảng CSV: cột đầu là trục x, mỗi cột sau là một chuỗi số liệu (series).
 * Ô trống nghĩa là không có điểm ở vị trí đó (dùng khi các series có x khác nhau).
 *
 *   type: scatter
 *   title: Giá nhà theo diện tích
 *   x: Diện tích (m²)
 *   y: Giá (tỷ đồng)
 *   lines: Mô hình
 *   data: |
 *     x, Dữ liệu, Mô hình
 *     30, 1.9,
 *     ...
 */
import { parse as parseYaml } from 'yaml'

export const CHART_TYPES = ['line', 'scatter', 'bar'] as const
export type ChartType = (typeof CHART_TYPES)[number]

/** Số series tối đa: bảng màu phân loại có 8 màu, nhưng quá 6 đường thì biểu đồ khó đọc. */
export const MAX_SERIES = 6

export type ChartInput = {
  type?: string
  title?: string
  x?: string
  y?: string
  /** Với scatter: các cột vẽ thành đường (ví dụ đường hồi quy), cách nhau bởi dấu phẩy. */
  lines?: string | string[]
  caption?: string
  yMin?: number | string
  yMax?: number | string
  /** true: trục ngang theo thang log, mốc là chính các giá trị x trong dữ liệu. */
  xLog?: boolean
  data?: string
}

export type ChartSeries = {
  name: string
  values: (number | null)[]
  asLine: boolean
}

export type ChartSpec = {
  type: ChartType
  title?: string
  xLabel?: string
  yLabel?: string
  caption?: string
  yMin?: number
  yMax?: number
  xLog?: boolean
  /** Nhãn x gốc (chuỗi) — dùng cho bar và bảng dữ liệu. */
  xLabels: string[]
  /** Giá trị x dạng số — dùng cho line/scatter (null với bar). */
  xValues: number[] | null
  series: ChartSeries[]
}

export class ChartSpecError extends Error {}

function parseNumber(raw: string): number | null {
  const value = raw.trim()
  if (value === '') return null
  // Số thập phân dùng dấu chấm (0.5), giống trong code.
  const n = Number(value.replace(/\s/g, ''))
  return Number.isFinite(n) ? n : Number.NaN
}

function splitRow(line: string, delimiter: string): string[] {
  return line.split(delimiter).map((cell) => cell.trim())
}

function detectDelimiter(header: string): string {
  if (header.includes('\t')) return '\t'
  if (header.includes(';')) return ';'
  return ','
}

function toOptionalNumber(value: unknown, field: string): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const n = typeof value === 'number' ? value : Number(String(value).trim())
  if (!Number.isFinite(n)) throw new ChartSpecError(`"${field}" phải là số, nhận được "${String(value)}".`)
  return n
}

function toOptionalString(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined
  const s = String(value).trim()
  return s === '' ? undefined : s
}

/** Chuẩn hóa và kiểm tra đặc tả; ném ChartSpecError với thông báo tiếng Việt nếu sai. */
export function normalizeChart(input: ChartInput): ChartSpec {
  const type = (toOptionalString(input.type) ?? 'line') as ChartType
  if (!CHART_TYPES.includes(type)) {
    throw new ChartSpecError(`"type" phải là một trong: ${CHART_TYPES.join(', ')}; nhận được "${String(input.type)}".`)
  }

  const raw = (input.data ?? '').replace(/\r\n?/g, '\n')
  const rows = raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'))
  if (rows.length < 2) {
    throw new ChartSpecError('"data" cần ít nhất một dòng tiêu đề (x, tên series...) và một dòng số liệu.')
  }

  const delimiter = detectDelimiter(rows[0])
  const header = splitRow(rows[0], delimiter)
  if (header.length < 2) {
    throw new ChartSpecError(
      'Dòng tiêu đề của "data" cần ít nhất 2 cột: cột x và một cột số liệu (ví dụ "x, loss").',
    )
  }
  const seriesNames = header.slice(1)
  if (seriesNames.some((name) => name === '')) {
    throw new ChartSpecError('Mỗi cột số liệu cần có tên ở dòng tiêu đề.')
  }
  if (seriesNames.length > MAX_SERIES) {
    throw new ChartSpecError(`Tối đa ${MAX_SERIES} series trong một biểu đồ; hãy tách thành nhiều biểu đồ.`)
  }

  const lineNames = (
    Array.isArray(input.lines) ? input.lines : String(input.lines ?? '').split(',')
  )
    .map((name) => String(name).trim())
    .filter(Boolean)
  for (const name of lineNames) {
    if (!seriesNames.includes(name)) {
      throw new ChartSpecError(`"lines" nhắc tới cột "${name}" nhưng dòng tiêu đề không có cột này.`)
    }
  }

  const xLabels: string[] = []
  const columns: (number | null)[][] = seriesNames.map(() => [])
  rows.slice(1).forEach((line, index) => {
    const cells = splitRow(line, delimiter)
    const rowNumber = index + 2
    if (cells.length > header.length) {
      throw new ChartSpecError(`Dòng ${rowNumber} của "data" có ${cells.length} cột, nhiều hơn dòng tiêu đề (${header.length}).`)
    }
    const x = cells[0] ?? ''
    if (x === '') throw new ChartSpecError(`Dòng ${rowNumber} của "data" thiếu giá trị x.`)
    xLabels.push(x)
    seriesNames.forEach((name, i) => {
      const value = parseNumber(cells[i + 1] ?? '')
      if (value !== null && Number.isNaN(value)) {
        throw new ChartSpecError(`Dòng ${rowNumber}, cột "${name}": "${cells[i + 1]}" không phải là số (dùng dấu chấm cho số thập phân).`)
      }
      columns[i].push(value)
    })
  })

  let xValues: number[] | null = null
  if (type !== 'bar') {
    xValues = xLabels.map((label, i) => {
      const n = parseNumber(label)
      if (n === null || Number.isNaN(n)) {
        throw new ChartSpecError(
          `Biểu đồ "${type}" cần x là số, nhưng dòng ${i + 2} có x = "${label}". Dùng type: bar cho nhãn chữ.`,
        )
      }
      return n
    })
  }

  const xLog = input.xLog === true
  if (xLog && (!xValues || xValues.some((v) => v <= 0))) {
    throw new ChartSpecError('"xLog" cần biểu đồ line hoặc scatter với mọi x lớn hơn 0.')
  }

  if (columns.every((col) => col.every((v) => v === null))) {
    throw new ChartSpecError('"data" không có số liệu nào.')
  }

  return {
    type,
    title: toOptionalString(input.title),
    xLabel: toOptionalString(input.x),
    yLabel: toOptionalString(input.y),
    caption: toOptionalString(input.caption),
    yMin: toOptionalNumber(input.yMin, 'yMin'),
    yMax: toOptionalNumber(input.yMax, 'yMax'),
    ...(xLog && { xLog }),
    xLabels,
    xValues,
    series: seriesNames.map((name, i) => ({
      name,
      values: columns[i],
      asLine: type === 'line' || (type === 'scatter' && lineNames.includes(name)),
    })),
  }
}

/** Đọc khối ```chart (YAML) thành đặc tả đã kiểm tra. */
export function parseChartSource(source: string): ChartSpec {
  let parsed: unknown
  try {
    parsed = parseYaml(source)
  } catch (error) {
    throw new ChartSpecError(
      `Khối chart không phải YAML hợp lệ (giá trị có dấu ":" hoặc dấu "#" cần đặt trong ngoặc kép, ví dụ caption: "Hình 1: ..."): ${(error as Error).message}`,
    )
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ChartSpecError('Khối chart cần các khóa type, title, x, y, data (YAML).')
  }
  return normalizeChart(parsed as ChartInput)
}

/** Các mốc chia trục "đẹp" (1, 2, 2.5, 5 × 10^k). */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) {
    const pad = Math.abs(min) || 1
    min -= pad
    max += pad
  }
  const span = max - min
  const rawStep = span / Math.max(1, count)
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const residual = rawStep / magnitude
  const nice = residual > 5 ? 10 : residual > 2.5 ? 5 : residual > 2 ? 2.5 : residual > 1 ? 2 : 1
  const step = nice * magnitude
  const start = Math.floor(min / step) * step
  const end = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = start; v <= end + step / 2; v += step) {
    ticks.push(Number(v.toPrecision(12)))
  }
  return ticks
}

/** Hiển thị số gọn, dùng dấu chấm thập phân như trong code. */
export function formatTick(value: number): string {
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs >= 1e6 || abs < 1e-3) return value.toExponential(1)
  return String(Number(value.toPrecision(6)))
}
