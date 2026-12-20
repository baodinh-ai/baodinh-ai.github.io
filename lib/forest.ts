export const W = 1600
export const H = 900

/** Số ngẫu nhiên có seed: lần build nào cũng ra cùng một khu rừng. */
export function rng(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const r = (n: number) => Math.round(n)

type Layer = {
  base: number
  wave: number
  phase: number
  minH: number
  maxH: number
  count: number
  trunk: boolean
  seed: number
}

export const layers: Layer[] = [
  { base: 590, wave: 22, phase: 0.4, minH: 55, maxH: 95, count: 70, trunk: false, seed: 11 },
  { base: 650, wave: 26, phase: 2.1, minH: 85, maxH: 135, count: 50, trunk: false, seed: 23 },
  { base: 725, wave: 20, phase: 4.0, minH: 130, maxH: 190, count: 34, trunk: true, seed: 37 },
  { base: 815, wave: 16, phase: 1.2, minH: 190, maxH: 270, count: 22, trunk: true, seed: 41 },
  { base: 925, wave: 12, phase: 3.3, minH: 270, maxH: 390, count: 13, trunk: true, seed: 53 },
]

function groundY(layer: Layer, x: number) {
  return layer.base + layer.wave * Math.sin(x / 260 + layer.phase) + (layer.wave / 2) * Math.sin(x / 97 + layer.phase * 2)
}

/** Cây thông ba tầng; trả về nửa tối (cả cây), nửa sáng (bên phải) và thân cây. */
function pine(x: number, y: number, h: number, w: number) {
  const P = (dx: number, dy: number) => `${r(x + dx * w)},${r(y - dy * h)}`
  const whole = `M${P(0, 1)}L${P(0.3, 0.62)}L${P(0.18, 0.62)}L${P(0.42, 0.32)}L${P(0.28, 0.32)}L${P(0.5, 0)}L${P(-0.5, 0)}L${P(-0.28, 0.32)}L${P(-0.42, 0.32)}L${P(-0.18, 0.62)}L${P(-0.3, 0.62)}Z`
  const lit = `M${P(0, 1)}L${P(0.3, 0.62)}L${P(0.18, 0.62)}L${P(0.42, 0.32)}L${P(0.28, 0.32)}L${P(0.5, 0)}L${P(0, 0)}Z`
  const trunk = `M${P(-0.05, 0)}L${P(0.05, 0)}L${P(0.05, -0.09)}L${P(-0.05, -0.09)}Z`
  return { whole, lit, trunk }
}

export function buildLayer(layer: Layer) {
  const random = rng(layer.seed)
  const tone: [string, string] = ['', '']
  let lit = ''
  let trunks = ''
  const step = (W + 200) / layer.count
  for (let i = 0; i < layer.count; i++) {
    const x = -100 + i * step + (random() - 0.5) * step * 0.9
    const h = layer.minH + random() * (layer.maxH - layer.minH)
    const w = h * (0.52 + random() * 0.12)
    const y = groundY(layer, x) + random() * 10
    const tree = pine(x, y, h, w)
    tone[random() < 0.5 ? 0 : 1] += tree.whole
    lit += tree.lit
    if (layer.trunk) trunks += tree.trunk
  }
  let ground = `M-20,${H + 20}`
  for (let x = -20; x <= W + 20; x += 40) ground += `L${x},${r(groundY(layer, x) + 6)}`
  ground += `L${W + 20},${H + 20}Z`
  return { ground, trunks, a: tone[0], b: tone[1], lit }
}
