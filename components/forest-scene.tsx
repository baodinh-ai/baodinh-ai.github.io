/**
 * Cảnh rừng thông phía sau khung nội dung. SVG tĩnh sinh lúc build (không cần JavaScript):
 * cùng một khu rừng cho cả hai theme, màu lấy từ biến CSS --forest-* trong globals.css
 * (sáng: buổi sớm có nắng; tối: đêm có trăng, sao và đom đóm).
 */

import { H, layers, rng, W } from '@/lib/forest'

const r = Math.round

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

        {layers.map((layer, i) => (
          <g key={i} className={`forest-layer forest-layer-${i + 1}`}>
            {i < 3 && <rect x="0" y={layer.base - 170} width={W} height="190" fill="url(#forest-mist)" />}
            <use href={`/forest.svg#layer-${i}-ground`} className="forest-tone-a" />
            {layer.trunk && <use href={`/forest.svg#layer-${i}-trunks`} className="forest-trunk" />}
            <use href={`/forest.svg#layer-${i}-a`} className="forest-tone-a" />
            <use href={`/forest.svg#layer-${i}-b`} className="forest-tone-b" />
            <use href={`/forest.svg#layer-${i}-lit`} className="forest-lit" />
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
