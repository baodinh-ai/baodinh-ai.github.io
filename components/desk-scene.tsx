/**
 * Góc bàn học ở đầu trang chủ, vẽ phẳng bằng SVG. Mỗi món đồ có một màu chất liệu cố định trong globals.css;
 * ngày hay đêm chỉ đổi nguồn sáng (.r-daylight, .r-beam, .r-lit) và phần thiếu sáng ở chỗ món đồ đứng
 * (.r-far, .r-mid, .r-near).
 *
 * Mười hai gáy sách là mười hai chương của series (chương chưa viết thì gáy để mộc), bấm vào thì mở cuốn đó trên kệ
 * bên dưới. Ngoài ô kính là thung lũng thông dựng từ dữ liệu của các bài (tools/figures/scene.py). Bấm đèn
 * để đổi sáng/tối: ban ngày đèn tắt, ban đêm đèn sáng và có trăng. Mèo trong laptop nhìn theo con trỏ và
 * vuốt được; laptop, sổ, cà phê không dẫn đi đâu.
 * Các liên kết ở đây đều có lại bên dưới, nên cả hình được ẩn với trình đọc màn hình.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import type { Lang } from '@/config/site'
import type { SeriesChapter } from '@/lib/content'
import { chapterTone } from '@/lib/tone'

const valley = () => readFileSync(path.join(process.cwd(), 'content', 'figures', 'scene.svg'), 'utf8').trim()

/** Rộng và cao của từng gáy sách, theo thứ tự chương. */
const SPINES = [
  { w: 35, h: 196 },
  { w: 21, h: 178 },
  { w: 35, h: 188 },
  { w: 35, h: 204 },
  { w: 21, h: 216 },
  { w: 35, h: 194 },
  { w: 21, h: 174 },
  { w: 21, h: 182 },
  { w: 21, h: 190 },
  { w: 21, h: 206 },
  { w: 21, h: 208 },
  { w: 21, h: 172 },
]

/** Tên chương dài thì ngắt thành hai dòng ở khoảng trắng gần giữa nhất, nếu gáy đủ dày. */
function spineLines(title: string, width: number): string[] {
  if (title.length < 24 || width < 30) return [title]
  const middle = title.length / 2
  const cuts = [...title.matchAll(/ /g)].map((match) => match.index)
  const cut = cuts.reduce((best, at) => (Math.abs(at - middle) < Math.abs(best - middle) ? at : best), cuts[0])
  return [title.slice(0, cut), title.slice(cut + 1)]
}

function Books({ chapters, lang }: { chapters: SeriesChapter[]; lang: Lang }) {
  const spines = chapters.slice(0, SPINES.length).map((chapter, i) => ({
    ...SPINES[i],
    chapter,
    x: 168 + SPINES.slice(0, i).reduce((sum, spine) => sum + spine.w + 2, 0),
  }))
  return (
    <g className="r-far">
      {spines.map(({ chapter, x, w, h }) => {
        const written = chapter.posts.length > 0
        return (
          <a key={chapter.number} href={`#book-${chapter.number}`} tabIndex={-1} className="r-lift">
            <title>{chapter.title[lang]}</title>
            <rect className={written ? `r-book-${chapterTone(chapter.number)}` : 'r-book-blank'} x={x} y={628 - h} width={w} height={h} rx="2.5" />
            <path className="r-rim" d={`M${x + 2} ${629 - h}h${w - 4}`} />
            <rect className="r-book-band" x={x} y={628 - h + 12} width={w} height="4" />
            <rect className="r-book-band" x={x} y={628 - 18} width={w} height="4" />
            <text className={written ? 'r-spine' : 'r-spine r-spine-blank'} transform={`translate(${x + w / 2 + 4.5} ${628 - 27}) rotate(-90)`}>
              {spineLines(chapter.title[lang], w).map((part, i, all) => (
                <tspan key={part} x="0" y={(i - (all.length - 1) / 2) * 16}>
                  {part}
                </tspan>
              ))}
            </text>
          </a>
        )
      })}
    </g>
  )
}

/** Ly cà phê sữa với cái phin đặt trên miệng. */
function Coffee() {
  return (
    <g className="r-far">
      <ellipse className="r-shade" cx="528" cy="650" rx="62" ry="9" />
      <path className="r-saucer" d="M468 642h120l-14 10h-92z" />
      <g className="r-steam">
        <path d="M514 476c-8-11 8-17 0-29s6-15 2-24" />
        <path d="M540 476c-8-11 8-17 0-29s6-15 2-24" />
      </g>
      <path className="r-glass" d="M492 552h72l-7 90h-58z" />
      <path className="r-coffee" d="M494 574h68l-3.4 44h-61.2z" />
      <path className="r-milk" d="M497.4 618h61.2l-1.8 22h-57.6z" />
      <path className="r-shine" d="M548 560h7l-5 74h-6z" />
      <path className="r-metal" d="M478 543h100v9H478z" />
      <path className="r-metal" d="M500 500h56l-3 43h-50z" />
      <path className="r-metal-dark" d="M500 500h15l1.4 43H503z" />
      <path className="r-metal-light" d="M545 505h5l-1.6 34h-4z" />
      <path className="r-lid" d="M496 492h64v9h-64z" />
      <circle className="r-metal-dark" cx="528" cy="488" r="6" />
      <path className="r-amber" d="M553 577h12l-3 38h-10z" />
      <path className="r-rim" d="M498 493h61M480 544h97M563.5 554l-6.4 86" />
    </g>
  )
}

/** Sổ tay bìa da đang mở, hai trang đều có vài dòng ghi chép. */
function OpenNotebook() {
  return (
    <g className="r-mid" transform="translate(62 4)">
      <path className="r-shade" d="M612 676l22-46h236l34 46z" />
      <path className="r-leather" d="M616 672l24-46h226l30 46z" />
      <path className="r-paper" d="M624 667l23-42q54-9 106 3l2 42q-62-11-131-3z" />
      <path className="r-paper-shade" d="M755 670l-2-42q52-13 106-3l27 42q-68-9-131 3z" />
      <path className="r-rule" d="M646 636q50-7 98 2M642 645q52-7 102 2M637 654q54-7 107 2M764 637q48-9 92-1M765 646q50-9 97-1M766 655q30-6 58-3" />
      <path className="r-pen" d="M836 682l74-24 3 6-74 24-9 0z" />
    </g>
  )
}

/**
 * Ảnh nền laptop: một chú mèo cam ló đầu lên từ mép màn hình. initCat trong public/site.js đặt --look-x/--look-y
 * (-1..1) để mèo nhìn theo con trỏ; mắt, mặt, đầu dịch mỗi lớp một ít nên trông như quay đầu thật. Không có
 * JavaScript thì mèo nhìn thẳng.
 */
function CatWallpaper() {
  return (
    <svg x="981" y="471" width="248" height="156" viewBox="0 0 248 156" className="cat">
      <rect className="cat-wall" width="248" height="156" fill="#9fcfcd" />
      <circle cx="124" cy="112" r="86" fill="#b9dfdb" />
      <path fill="#d3ece8" d="M20 34q0-9 10-9 4-9 14-7 9-5 14 4 11-1 11 8 0 7-9 7H28q-8 0-8-3zM186 26q0-7 8-7 4-7 12-5 8-3 11 4 9 0 9 6 0 6-8 6h-25q-7 0-7-4z" />
      <g className="cat-head">
        <g className="cat-ear">
          <path fill="#ee9f55" d="M70 88l7-52q1-6 7-2l34 27z" />
          <path fill="#f4b2a6" d="M81 74l4-27 19 16z" />
        </g>
        <path fill="#ee9f55" d="M178 88l-7-52q-1-6-7-2l-34 27z" />
        <path fill="#f4b2a6" d="M167 74l-4-27-19 16z" />
        <path fill="#ee9f55" d="M124 56c36 0 60 22 60 54 0 30-24 54-60 54s-60-24-60-54c0-32 24-54 60-54z" />
        <path fill="none" stroke="#d47a34" strokeWidth="5.5" strokeLinecap="round" d="M67 102l12 2M66 114h12M181 102l-12 2M182 114h-12" />
        <g className="cat-face">
          <path fill="none" stroke="#d47a34" strokeWidth="5.5" strokeLinecap="round" d="M124 62v12M111 64l2 9M137 64l-2 9" />
          <path fill="#fdf1de" d="M124 114c8-5 25-2 25 11 0 12-13 17-25 17s-25-5-25-17c0-13 17-16 25-11z" />
          <g className="cat-eyes">
            <ellipse cx="99" cy="102" rx="10.5" ry="11.5" fill="#eef0b6" stroke="#2c221d" strokeWidth="2.2" />
            <ellipse cx="149" cy="102" rx="10.5" ry="11.5" fill="#eef0b6" stroke="#2c221d" strokeWidth="2.2" />
            <g className="cat-pupils" stroke="#fff" strokeLinecap="round">
              <path stroke="#2c221d" strokeWidth="13" d="M99 100.5v3M149 100.5v3" />
              <path strokeWidth="5" d="M101.5 98.5h0M151.5 98.5h0" />
              <path strokeWidth="2.6" d="M96.5 106h0M146.5 106h0" />
            </g>
          </g>
          <path className="cat-smile" fill="none" stroke="#2c221d" strokeWidth="3.6" strokeLinecap="round" d="M89 106q10-12 20 0M139 106q10-12 20 0" />
          <path className="cat-blush" fill="#f0917e" d="M76 117a8 5 0 1 0 16 0 8 5 0 1 0-16 0zM156 117a8 5 0 1 0 16 0 8 5 0 1 0-16 0z" />
          <path fill="#e0736d" d="M118 115h12q2 0 .8 1.8l-5 5.4q-1.8 1.6-3.6 0l-5-5.4q-1.2-1.8.8-1.8z" />
          <path fill="none" stroke="#7a4526" strokeWidth="2.4" strokeLinecap="round" d="M124 123v3q-4 7-11 3M124 126q4 7 11 3" />
          <path fill="none" stroke="#fff8ec" strokeWidth="2" strokeLinecap="round" d="M73 124l-21-3M74 131l-20 4M175 124l21-3M174 131l20 4" />
        </g>
      </g>
      {/* Hai chân trước, có cẳng dài bên dưới để vươn lên với con trỏ. */}
      <g className="cat-paw" data-paw="83">
        <path fill="#e8954a" d="M69 154h28l6 120H63z" />
        <path fill="none" stroke="#c96f2c" strokeWidth="5" strokeLinecap="round" d="M71 178h9M70 192h10M69 206h11" />
        <path fill="#fdf1de" d="M66 160q-2-20 16-20t17 20q0 5-5 5H71q-5 0-5-5z" />
        <path fill="none" stroke="#e3c7a0" strokeWidth="2.2" strokeLinecap="round" d="M77 149v7M88 149v7" />
      </g>
      <g className="cat-paw" data-paw="165">
        <path fill="#e8954a" d="M152 154h28l6 120h-40z" />
        <path fill="none" stroke="#c96f2c" strokeWidth="5" strokeLinecap="round" d="M178 178h-9M179 192h-10M180 206h-11" />
        <path fill="#fdf1de" d="M149 160q-1-20 17-20t16 20q0 5-5 5h-23q-5 0-5-5z" />
        <path fill="none" stroke="#e3c7a0" strokeWidth="2.2" strokeLinecap="round" d="M160 149v7M171 149v7" />
      </g>
    </svg>
  )
}

function Laptop() {
  return (
    <g className="r-near">
      <path className="r-shade" d="M944 660h322l14 12H930z" />
      <rect className="r-laptop" x="972" y="462" width="266" height="174" rx="9" />
      <CatWallpaper />
      <path className="r-laptop-base" d="M972 636h266l24 22q2 5-5 5H953q-7 0-5-5z" />
      <path className="r-laptop" d="M1064 648h82l5 9h-92z" />
      <path className="r-rim" d="M980 463h250q7 0 7 7v164l24 21" />
    </g>
  )
}

/** Đèn bàn cổ cong. public/site.js gắn việc đổi theme cho [data-theme-toggle]. */
function Lamp() {
  return (
    <g data-theme-toggle="" className="r-lamp js-only">
      <path className="r-beam" d="M1302 498h108l86 176h-280z" />
      <path className="r-hit" d="M1290 400h180v256h-180z" />
      <ellipse className="r-shade" cx="1440" cy="652" rx="50" ry="8" />
      <path className="r-stem" d="M1440 644V458q0-44-42-44t-42 32" />
      <path className="r-brass" d="M1400 652q2-13 22-13h36q20 0 22 13z" />
      <path className="r-lampshade" d="M1298 498q3-56 58-56t58 56z" />
      <path className="r-sunshade" fill="url(#sun-shade)" d="M1298 498q3-56 58-56t58 56z" />
      <path className="r-bulb" d="M1304 498h104l-5 6h-94z" />
      <path className="r-rim" d="M1362 443.5q48 3 50.5 53M1443 636V458q0-47-45-47-20 0-31 8" />
    </g>
  )
}

/** Chậu thông bonsai. */
function Bonsai() {
  return (
    <g className="r-near" transform="translate(292 128) scale(0.8)">
      <ellipse className="r-shade" cx="1546" cy="656" rx="58" ry="8" />
      <path className="r-trunk" d="M1540 624q14-22-2-40t10-40M1541 590q-22-2-30-18M1545 566q18-2 28-16" />
      <path className="r-leaf-dark" d="M1482 578q-2-18 18-18 8-14 26-6 18 2 14 18 2 10-14 10h-30q-14 2-14-4zM1548 556q-2-16 16-16 8-12 24-6 18 2 14 16 2 10-14 10h-26q-12 2-14-4z" />
      <path className="r-leaf" d="M1506 542q-4-18 16-20 8-18 30-10 22 0 20 20 6 14-14 14h-36q-14 2-16-4zM1488 570q2-12 16-12 12-10 24 0 8 10-6 12h-24q-10 2-10 0z" />
      <path className="r-pot" d="M1500 624h92l-8 26q-2 6-10 6h-56q-8 0-10-6z" />
      <path className="r-pot-rim" d="M1496 620h100v9h-100z" />
      <path className="r-sunshade" fill="url(#sun-shade)" d="M1500 629h92l-8 21q-2 6-10 6h-56q-8 0-10-6z" />
      <path className="r-rim" d="M1498 621h97M1526 519q10-15 26-9 22 0 20 20M1568 539q10-8 20-4 18 2 15 14" />
    </g>
  )
}

/** Dây trầu bà rủ trước kính. */
function Vine() {
  const leaves = [
    [790, 74, 24], [768, 92, -30], [796, 112, 32], [772, 134, -24], [800, 152, 20], [778, 176, -34], [802, 196, 28], [784, 220, -18],
    [826, 66, -26], [846, 84, 30], [824, 104, -30], [848, 124, 22], [830, 146, -14],
  ]
  return (
    <g className="r-plant r-vine">
      <path className="r-vine-stem" d="M780 40q10 40 2 80t8 104M836 40q-6 40 2 70t-4 40" />
      {leaves.map(([x, y, turn], i) => (
        <path key={i} className={i % 3 ? 'r-leaf' : 'r-leaf-dark'} transform={`translate(${x} ${y}) rotate(${turn})`} d="M0-11q12 2 11 13-3 9-11 13-8-4-11-13-1-11 11-13z" />
      ))}
    </g>
  )
}

/** Chân mọi trang là mép bàn đó, với hai cuốn sách và ly cà phê. */
export function DeskEdge() {
  return (
    <svg className="desk-edge" viewBox="396 424 200 228" aria-hidden="true" focusable="false">
      <rect className="r-book-leather" x="396" y="622" width="96" height="22" rx="2" />
      <rect className="r-book-band" x="476" y="622" width="5" height="22" />
      <rect className="r-book-green" x="404" y="602" width="84" height="20" rx="2" />
      <rect className="r-book-band" x="414" y="602" width="5" height="20" />
      <Coffee />
    </svg>
  )
}

/**
 * Nắng ban ngày. Mặt trời ở xa phía trên bên phải khung hình, nên mọi luồng sáng trong .sunrays (globals.css) và
 * mọi bóng đổ dưới đây đều ngả về bên trái. Bóng của thanh đứng giữa cửa sổ chia vệt nắng trên bàn làm hai.
 */
function SunOnDesk() {
  return (
    <g>
      <path className="r-pool-wash" d="M478 606H1082L890 698H286z" />
      <path className="r-pool-wash" d="M1100 606H2400V698H908z" />
      <path className="r-pool" d="M478 606H1082L890 698H286z" />
      <path className="r-pool" d="M1100 606H2400V698H908z" />
      <path className="r-pool-streak" d="M560 606h52l-190 92h-56zM700 606h118l-190 92H508zM930 606h64l-190 92h-66zM1190 606h90l-190 92h-94zM1400 606h54l-190 92h-56zM1540 606h120l-190 92h-124z" />
      <path className="r-pool-edge" d="M288 697H888M910 697H2400" />
      <path className="r-cast-soft" d="M536 648h128l-100 50h-134zM918 660h356l-78 38H826zM1398 652h90l-92 46h-94zM1480 650h98l-92 48h-116z" />
      <path className="r-cast" d="M548 650h104l-92 48h-110zM936 662h332l-74 36H854zM1433 652h13l-92 46h-15zM1488 652h82l-88 46h-98z" />
    </g>
  )
}

export function DeskScene({ lang, chapters }: { lang: Lang; chapters: SeriesChapter[] }) {
  const fade = (id: string, from: string, to: string, y1: number, y2: number) => (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y1} y2={y2}>
      <stop offset="0" style={{ stopColor: `var(${from})` }} />
      <stop offset="1" style={{ stopColor: `var(${to})` }} />
    </linearGradient>
  )
  return (
    <div className="room-art" aria-hidden="true">
      {/* Lớp sau: ô kính cao từ trần xuống mặt bàn */}
      <svg viewBox="0 0 1600 720" focusable="false">
        <defs>
          <linearGradient id="room-sky" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--sky-top)' }} />
            <stop offset="0.38" style={{ stopColor: 'var(--sky-mid)' }} />
            <stop offset="0.66" style={{ stopColor: 'var(--sky-low)' }} />
          </linearGradient>
          {/* Lớp càng xa thì chân càng tan vào sương. */}
          {fade('s-far', '--scene-far', '--scene-mist', 60, 345)}
          {fade('s-mid', '--scene-mid', '--scene-mist', 234, 380)}
          {fade('s-hill-1', '--hill-1', '--hill-1-low', 170, 400)}
          {fade('s-hill-2', '--hill-2', '--hill-2-low', 210, 480)}
          {fade('s-hill-3', '--hill-3', '--hill-3-low', 280, 566)}
          {fade('s-river', '--scene-river', '--scene-river-low', 350, 566)}
          <linearGradient id="s-mist" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--scene-mist)', stopOpacity: 0 }} />
            <stop offset="1" style={{ stopColor: 'var(--scene-mist)', stopOpacity: 0.7 }} />
          </linearGradient>
          <radialGradient id="room-glow">
            <stop offset="0" style={{ stopColor: 'var(--room-glow)', stopOpacity: 0.62 }} />
            <stop offset="0.45" style={{ stopColor: 'var(--room-glow)', stopOpacity: 0.2 }} />
            <stop offset="1" style={{ stopColor: 'var(--room-glow)', stopOpacity: 0 }} />
          </radialGradient>
          <radialGradient id="sun-sky" gradientUnits="userSpaceOnUse" cx="1640" cy="0" r="980">
            <stop offset="0" stopColor="#fff6df" stopOpacity="0.9" />
            <stop offset="0.22" stopColor="#fff1d2" stopOpacity="0.32" />
            <stop offset="0.5" stopColor="#ffeecb" stopOpacity="0.12" />
            <stop offset="1" stopColor="#ffeecb" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="730" y="40" width="970" height="570" fill="url(#room-sky)" />
        <svg x="730" y="40" width="970" height="566" viewBox="0 0 970 566" dangerouslySetInnerHTML={{ __html: valley() }} />
        <rect className="r-sun" x="730" y="40" width="970" height="570" fill="url(#sun-sky)" />
        <path className="r-glare" d="M1290 40h90L1130 606h-90zM1420 40h26L1196 606h-26z" />
        <path className="r-frame" d="M730 610V40H1700V610" />
        <path className="r-frame r-frame-thin" d="M1262 40V610" />
        <path className="r-rim r-rim-frame" d="M737 47V606M1267.5 47V606" />
        <Vine />
        <circle className="r-lit" cx="1356" cy="506" r="230" fill="url(#room-glow)" />
      </svg>

      {/* Luồng nắng xiên từ cửa sổ vào phòng, nằm giữa ô kính và đồ trên bàn */}
      <div className="sunrays" />

      <svg viewBox="0 0 1600 720" focusable="false">
        <defs>
          <linearGradient id="room-beam" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--room-glow)', stopOpacity: 0.6 }} />
            <stop offset="1" style={{ stopColor: 'var(--room-glow)', stopOpacity: 0.05 }} />
          </linearGradient>
          <linearGradient id="sun-pool" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="606" y2="698">
            <stop offset="0" stopColor="#fff0cc" />
            <stop offset="1" stopColor="#ffe9bd" stopOpacity="0.72" />
          </linearGradient>
          <linearGradient id="sun-shade">
            <stop offset="0" stopColor="#5c3f1d" stopOpacity="0.36" />
            <stop offset="0.6" stopColor="#5c3f1d" stopOpacity="0.08" />
            <stop offset="1" stopColor="#5c3f1d" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="sun-haze" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="470" y2="640">
            <stop offset="0" stopColor="#fff0cf" stopOpacity="0" />
            <stop offset="0.72" stopColor="#fff0cf" stopOpacity="0.09" />
            <stop offset="1" stopColor="#fff0cf" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Mặt bàn, kéo quá hai mép để màn hình rộng không hở. */}
        <g className="r-table">
          <rect className="r-desk" x="-800" y="606" width="3200" height="92" />
          <path className="r-grain" d="M-800 628H420M560 640H1010M1180 622H2400M-800 664H240M330 680H980M1290 672H2400" />
          <rect className="r-desk-edge" x="-800" y="696" width="3200" height="30" />
        </g>
        <SunOnDesk />
        <ellipse className="r-lit" cx="1356" cy="660" rx="420" ry="52" fill="url(#room-glow)" />

        <Books chapters={chapters} lang={lang} />
        <g transform="translate(66 0)">
          <Coffee />
        </g>
        {/* Nắng lướt qua hai cuốn sách ngoài cùng và ly cà phê */}
        <path className="r-sun" fill="url(#sun-haze)" d="M541 470L461 642H736V470zM552 470L474 642H736V470zM563 470L487 642H736V470z" />
        <OpenNotebook />
        <Laptop />
        <Bonsai />
        <Lamp />
      </svg>
    </div>
  )
}
