/**
 * Cảnh rừng thông phía sau khung nội dung. SVG tĩnh sinh lúc build (không cần JavaScript):
 * cùng một khu rừng cho cả hai theme, màu lấy từ biến CSS --forest-* trong globals.css
 * (sáng: buổi sớm có nắng; tối: đêm có trăng, sao và đom đóm).
 */

const W = 1600
const H = 900

/** Số ngẫu nhiên có seed: lần build nào cũng ra cùng một khu rừng. */
function rng(seed: number) {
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

const layers: Layer[] = [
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

function buildLayer(layer: Layer) {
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
  return { tone, lit, trunks, ground }
}

const built = layers.map(buildLayer)

const starRandom = rng(7)
const stars = Array.from({ length: 46 }, () => ({
  x: r(starRandom() * W),
  y: r(starRandom() * 420),
  s: (0.6 + starRandom() * 1.3).toFixed(1),
}))

const flyRandom = rng(19)
const fireflies = Array.from({ length: 14 }, (_, i) => ({
  x: r(80 + flyRandom() * (W - 160)),
  y: r(640 + flyRandom() * 220),
  delay: (flyRandom() * 6).toFixed(1),
  dur: (4 + flyRandom() * 4).toFixed(1),
  i,
}))

export function ForestScene() {
  return (
    <div className="forest" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" focusable="false">
        <defs>
          <linearGradient id="forest-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--forest-sky-top)' }} />
            <stop offset="0.7" style={{ stopColor: 'var(--forest-sky-horizon)' }} />
          </linearGradient>
          <radialGradient id="forest-glow">
            <stop offset="0" style={{ stopColor: 'var(--forest-glow)', stopOpacity: 0.9 }} />
            <stop offset="1" style={{ stopColor: 'var(--forest-glow)', stopOpacity: 0 }} />
          </radialGradient>
          <linearGradient id="forest-mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--forest-mist)', stopOpacity: 0 }} />
            <stop offset="1" style={{ stopColor: 'var(--forest-mist)', stopOpacity: 0.85 }} />
          </linearGradient>
        </defs>

        <rect width={W} height={H} fill="url(#forest-sky)" />
        <g className="forest-stars">
          {stars.map((star, i) => (
            <circle key={i} cx={star.x} cy={star.y} r={star.s} />
          ))}
        </g>
        <g className="forest-sun">
          <circle cx="1230" cy="250" r="300" fill="url(#forest-glow)" />
          <circle cx="1230" cy="250" r="62" className="forest-orb" />
        </g>
        <g className="forest-moon">
          <circle cx="1230" cy="210" r="220" fill="url(#forest-glow)" />
          <circle cx="1230" cy="210" r="40" className="forest-orb" />
        </g>

        {built.map((layer, i) => (
          <g key={i} className={`forest-layer forest-layer-${i + 1}`}>
            {i < 3 && <rect x="0" y={layers[i].base - 170} width={W} height="190" fill="url(#forest-mist)" />}
            <path d={layer.ground} className="forest-tone-a" />
            {layer.trunks && <path d={layer.trunks} className="forest-trunk" />}
            <path d={layer.tone[0]} className="forest-tone-a" />
            <path d={layer.tone[1]} className="forest-tone-b" />
            <path d={layer.lit} className="forest-lit" />
          </g>
        ))}

        <g className="forest-fireflies">
          {fireflies.map((fly) => (
            <circle
              key={fly.i}
              cx={fly.x}
              cy={fly.y}
              r="2.4"
              style={{ animationDelay: `${fly.delay}s`, animationDuration: `${fly.dur}s` }}
            />
          ))}
        </g>
      </svg>
    </div>
  )
}
