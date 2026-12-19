# DESIGN.md — baodinhai.cv

> **Design direction:** Calm Web3 · Window to Forest / Quiet Workspace  
> **Scope:** UI refresh, not rebranding  
> **Status:** Approved visual concept; implementation specification  
> **Version:** 2.0 — cập nhật theo mockup đầu tiên của lượt thiết kế Window to Forest.
> **Primary reference (ưu tiên cao nhất):** [`homepage-mockup.webp`](docs/design-review/references/homepage-mockup.webp) (mockup có “Hi, I’m Bao.” bên trái, phòng làm việc bên phải, ảnh chạm mép shell).
> **Atmosphere reference:** [`atmosphere-study.webp`](docs/design-review/references/atmosphere-study.webp) (phòng làm việc hiện đại, cửa kính nhìn ra rừng và hồ, trời mưa).
> **Historical reference:** ảnh layout cũ (không còn lưu trong repo) chỉ dùng để tham khảo layout trước đó; khi mâu thuẫn, ưu tiên primary reference. Không dùng mockup thứ hai có fade giữa ảnh và chữ làm chuẩn.

---

## 1. Mục tiêu thiết kế

Redesign giao diện blog cá nhân baodinhai.cv theo phong cách **Calm, Comfortable Web3 Design**: hiện đại, dịu mắt, có chiều sâu thị giác và có cá tính, nhưng vẫn tập trung vào việc đọc nội dung công nghệ, AI, kỹ thuật và nghiên cứu.

Vấn đề cần giải quyết là giao diện hiện tại có cảm giác AI-generated/AI slop và quá sáng, quá nhiều nền trắng. Thiết kế mới cần sử dụng xanh rừng, xanh rêu và màu kem ngả xanh ở quy mô toàn trang, thay vì chỉ đổi màu accent của button.

**Nguyên tắc cốt lõi: Nature-inspired, not nature-themed.** Website phải mang cảm giác bước vào một phòng làm việc riêng, hiện đại và ấm cúng, có cửa kính lớn nhìn ra rừng thông, hồ nhỏ và núi trong sương. Không chỉ thay hero image: toàn bộ background, surface, màu chữ, nút bấm, đường viền, khoảng cách và ảnh minh họa cần cùng một ngôn ngữ vật liệu và ánh sáng. Không biến blog thành website về thiên nhiên hoặc nội thất. Web3 ở đây chỉ là định hướng thẩm mỹ, không phải bổ sung chức năng blockchain, crypto hay kết nối ví.

### Phạm vi và ràng buộc

- Giữ nguyên nội dung, danh tính, logo hiện có, bài viết, taxonomy, chức năng, URL và cấu trúc dữ liệu của website.
- Không tự ý thêm slogan, tagline, mục điều hướng, CTA, tính năng hoặc viết lại phần giới thiệu.
- Ưu tiên thay đổi theme, layout presentation, typography, spacing và component styling; chỉ thay đổi cấu trúc component khi cần thiết cho giao diện mới.
- Các bài viết, thumbnail, tên menu và logo trong mockup chỉ là minh họa. Không thay thế dữ liệu thật bằng dữ liệu đó.
- Không làm ảnh minh họa rừng xuất hiện ở mọi bài viết. Thumbnail phải phù hợp nội dung thực tế.
- Giữ SEO, metadata, accessibility, responsive behavior và các tích hợp sẵn có.

## 2. Visual Direction

### 2.1. Reference đã chọn

Mockup được duyệt có các đặc điểm nhận diện sau:

- Nền ngoài toàn màn hình là cảnh rừng thông và sương mờ xanh lạnh, chuyển từ sage xám ở vùng sáng sang xanh rừng sâu ở vùng tối; hiện rõ hai bên và phía trên/dưới shell.
- Một khung nội dung lớn nổi trên nền, màu kem ấm như vải linen và ánh đèn trong phòng, hơi ngả olive; bo góc mềm, có khoảng cách với mép viewport.
- Header gọn, thương hiệu bên trái, navigation ở giữa, công cụ và social links ở bên phải (nếu có trên site hiện tại).
- Hero bất đối xứng: nội dung khoảng 38% bên trái, ảnh quiet workspace khoảng 62% bên phải. Ảnh rộng sát mép phải shell, tiếp giáp header và dải chủ đề; cạnh trái có đường cong lớn hơi nghiêng, không phải một card ảnh nhỏ nằm giữa padding. Không fade chữ vào ảnh.
- Thanh lọc chủ đề nằm ngang, là một dải surface ấm rất nhẹ, phân cách bằng đường viền tinh tế thay vì một hộp nổi độc lập.
- Khu vực bài viết hiển thị ba cột trên desktop, thumbnail tỷ lệ ngang, tiêu đề và đoạn mô tả rõ ràng.
- Typography sans-serif, đậm vừa phải, màu chữ xanh đen. Không dùng font serif trang trí làm nhận diện chính.

Sử dụng mockup này để đối chiếu tổng thể về tỷ lệ, màu sắc và cảm giác không gian. Không sao chép chữ, biểu tượng thương hiệu hoặc chức năng giả lập trong ảnh.

### 2.2. Cảm giác thị giác

| Thuộc tính | Mục tiêu |
|---|---|
| Calm | Màu trầm, ít kích thích thị giác, không có các vùng trắng chói |
| Comfortable | Dễ đọc lâu, khoảng cách hợp lý, contrast đủ cao |
| Modern | Typography rõ ràng, bố cục có hệ thống, component tinh gọn |
| Web3-inspired | Khung nội dung nổi, phân lớp nền, chiều sâu nhẹ, không mang thẩm mỹ crypto |
| Personal | Giữ tính chất blog của một cá nhân, không biến thành landing page SaaS |

### 2.3. Spatial design — một căn phòng, không phải một theme rừng

| Chi tiết trong phòng tham chiếu | Chuyển hóa thành UI |
|---|---|
| Rừng thông, mặt hồ, sương lạnh ngoài cửa sổ | Background xanh rừng sâu pha xanh teal xám; các lớp sương tự nhiên, mờ và ít chi tiết |
| Cửa kính lớn, khung cửa tối | Một hero visual rộng như ô cửa sổ, bố cục chắc chắn; dùng xanh đen cho chữ và các đường phân cách có chủ đích |
| Sofa màu be, vải dệt ấm | Nền shell ivory/linen, card cùng họ màu, không trắng lạnh |
| Bàn gỗ óc chó, sổ tay da nâu | Accent nâu gỗ rất tiết chế trong ảnh, code hoặc chi tiết phụ nếu cần; không biến thành màu CTA thứ hai |
| Đèn bàn vàng ấm | Điểm sáng amber trong ảnh; sắc độ ấm nhẹ của surface, không dùng glow UI hoặc vàng rực |
| Bàn làm việc tối giản, đồ dùng gọn gàng | Ít component, căn lề chính xác, spacing thoáng vừa phải, typography hiện đại |

**Tương phản chủ đạo:** bên ngoài mát, sâu và có sương; bên trong ấm, sáng vừa đủ và yên tĩnh. Không phủ một filter xanh đồng nhất lên mọi thứ. Màu gỗ và ánh đèn cần còn nhận ra được; màu nền không được biến thành vàng cổ điển hay xanh mint nhạt.

**Tỷ lệ thị giác:** shell sáng ấm là vùng đọc chính; nền rừng chỉ tạo không gian bao quanh; hero là vùng ảnh đậm nhất; màu amber/nâu chỉ là điểm nhấn nhỏ, chủ yếu trong artwork. Các trang bên trong phải giữ cảm giác cùng một căn phòng ngay cả khi không có hero.

## 3. Design Tokens

Các giá trị dưới đây là điểm khởi đầu cho triển khai, được đề xuất từ concept đã chọn. Tinh chỉnh nhẹ nếu cần để đạt contrast và tương thích với nội dung thật; không thay đổi tinh thần bảng màu.

### 3.1. Light theme

| CSS token | Hex | Vai trò |
|---|---|---|
| `--bg-outer` | `#263E34` | Nền ngoài, xanh rừng sâu |
| `--bg-outer-mid` | `#486358` | Lớp nền xanh rêu |
| `--bg-outer-light` | `#849B90` | Lớp cảnh quan xa, xanh sage |
| `--bg-shell` | `#EEEEE3` | Nền khung nội dung chính, không dùng trắng tinh |
| `--bg-card` | `#F2F1E8` | Nền bài viết/card, sáng hơn shell vừa đủ |
| `--bg-subtle` | `#DDE0CE` | Active nav, selected chip, surface phụ |
| `--bg-hover` | `#E4E6D8` | Hover nhẹ |
| `--border` | `#D5D9CB` | Viền, divider |
| `--text-primary` | `#14291F` | Heading, nội dung chính |
| `--text-secondary` | `#4A5349` | Description, body phụ |
| `--text-muted` | `#596258` | Metadata, ngày tháng |
| `--accent` | `#465D37` | Link, active filter, primary action |
| `--accent-hover` | `#364B2A` | Hover primary action |
| `--on-accent` | `#F6F5EC` | Chữ trên nút xanh |
| `--focus-ring` | `#52734A` | Focus indicator |

Các token bổ sung để giữ sắc độ vật liệu (giá trị đề xuất, không phải mã màu trích xuất chính xác từ ảnh):

| CSS token | Hex | Vai trò |
|---|---|---|
| `--bg-topic-band` | `#E8E9DC` | Dải chủ đề liền với shell |
| `--forest-lake` | `#345951` | Teal xám của hồ/rừng; chỉ dùng cho nền hoặc artwork |
| `--material-walnut` | `#795537` | Nâu gỗ, chủ yếu trong hình ảnh |
| `--light-amber` | `#D6A363` | Ánh đèn ấm, chủ yếu trong hình ảnh |

Không dùng pure white `#FFFFFF` làm nền chính hoặc pure black `#000000` làm màu chữ chính. Không dùng neon green, emerald quá bão hòa hoặc gradient đa màu.

### 3.2. Dark theme (nếu website hỗ trợ)

Dark mode là phiên bản căn phòng vào buổi tối: xanh rừng đen ở bên ngoài, surface xanh than ấm ở bên trong, text linen, điểm sáng đèn vàng chỉ trong artwork. Không đảo màu light theme một cách cơ học. Dark mode không được làm tối hero đến mức mất chi tiết sofa, gỗ hoặc mặt hồ. Các token vật liệu có thể giữ nguyên; dải chủ đề dùng `--bg-subtle`.

| CSS token | Hex |
|---|---|
| `--bg-outer` | `#111B16` |
| `--bg-outer-mid` | `#1C2D23` |
| `--bg-outer-light` | `#344739` |
| `--bg-shell` | `#202C23` |
| `--bg-card` | `#27362B` |
| `--bg-subtle` | `#354638` |
| `--bg-hover` | `#304135` |
| `--border` | `#425345` |
| `--text-primary` | `#E7ECDD` |
| `--text-secondary` | `#C0CCBA` |
| `--text-muted` | `#A7B6A1` |
| `--accent` | `#B7CEA2` |
| `--accent-hover` | `#C8DCB5` |
| `--on-accent` | `#1B291B` |
| `--focus-ring` | `#B7CEA2` |

Tôn trọng theme preference hiện có và `prefers-color-scheme` khi phù hợp. Nếu site chưa có dark mode, xem đây là hướng mở rộng, không tự ý thêm tính năng ngoài phạm vi.

### 3.3. Typography

- Font chính đề xuất: **Geist**. Có thể dùng **Inter** hoặc **Manrope** nếu phù hợp hơn với font hiện tại và khả năng hiển thị tiếng Việt. Chỉ chọn một font sans-serif chính; không trộn cả ba.
- Font code: font monospace hiện có hoặc `ui-monospace, SFMono-Regular, Consolas, monospace`.
- Ưu tiên font hỗ trợ tiếng Việt đầy đủ; fallback: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- Heading dùng weight 600–700, body 400, button/navigation 500–600. Hạn chế all-caps và letter spacing lớn.

| Element | Desktop | Mobile | Line height |
|---|---:|---:|---:|
| Homepage H1 | 48–56px | 32–40px | 1.10–1.15 |
| Article H1 | 38–46px | 28–36px | 1.15–1.25 |
| Section H2 | 28–32px | 24–28px | 1.2–1.3 |
| Card H3 | 18–21px | 18–20px | 1.35 |
| Body UI | 15–16px | 15–16px | 1.55–1.65 |
| Article body | 17–18px | 16–17px | 1.75–1.85 |
| Metadata | 12–13px | 12–13px | 1.5 |
| Navigation | 14–15px | 14–15px | 1.4 |

Không scale font bằng viewport width đơn thuần. Có thể dùng `clamp()` cho heading, bảo đảm giới hạn tối thiểu/tối đa và zoom trình duyệt.

### 3.4. Spacing, radius và elevation

Spacing scale (px): `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80`.

| Token | Giá trị | Sử dụng |
|---|---:|---|
| `--radius-shell` | 24px | Khung nội dung lớn |
| `--radius-hero` | 20px | Ảnh hero |
| `--radius-card` | 12px | Article card |
| `--radius-media` | 8–12px | Thumbnail |
| `--radius-control` | 10px | Button/input |
| `--radius-pill` | 999px | Filter chip/active nav khi phù hợp |
| `--shadow-shell` | `0 12px 48px rgba(19,34,23,.12)` | Tách shell khỏi nền ngoài |
| `--shadow-card` | `none` | Mặc định card phẳng, chỉ dùng viền nhẹ |
| `--shadow-hover` | `0 4px 14px rgba(19,34,23,.06)` | Hover card nếu cần |

Không dùng shadow lớn cho mọi component hoặc bo góc pill cho tất cả control.

## 4. Layout & Background

### 4.1. Atmospheric background

Đây là yếu tố nhận diện quan trọng nhất của concept.

- Background phủ toàn viewport, ưu tiên cố định trên desktop để tạo không gian ổn định khi cuộn.
- Ưu tiên artwork toàn màn hình là rừng thông, núi và sương cùng hệ màu với cảnh nhìn qua cửa sổ hero. Background như phần không gian ngoài cửa kính, không phải ảnh lặp lại của cả căn phòng. Màu nền có sắc teal/xám lạnh nhẹ, tối dần ở vùng dưới; tránh hình khối núi phẳng có cảm giác wallpaper vector nếu đã có ảnh phù hợp.
- Giảm saturation và chi tiết; phủ một lớp xanh trầm mỏng nếu ảnh nền quá nổi bật. Các mảng nền không được cạnh tranh với nội dung.
- Có thể dùng ảnh WebP/AVIF tối ưu, SVG cảnh quan nhiều lớp hoặc CSS kết hợp các lớp màu. Không bắt buộc sử dụng ảnh thực; giữ chất lượng thẩm mỹ tương đương reference.
- Grain texture là tùy chọn, rất nhẹ (khoảng 1–2% opacity). Không dùng animation chạy nền, parallax mạnh, hạt sáng, glow neon hay gradient màu tím/xanh dương.
- Có màu fallback `--bg-outer` nếu asset chưa tải hoặc bị tắt.

### 4.2. Floating content shell

Toàn bộ nội dung nằm trong **một khung chính thống nhất**, không phải nhiều floating card rời rạc.

| Thông số | Desktop | Tablet | Mobile |
|---|---|---|---|
| Max width shell | 1320–1440px | Theo viewport | Theo viewport |
| Outer gutter mỗi bên | 5–7% (tối thiểu 32px) | 20–24px | 10–12px |
| Outer gutter trên/dưới | 24–32px | 24px | 10–12px |
| Shell radius | 24px | 20px | 16px |
| Inner padding | 40–48px | 28–32px | 20px |
| Section gap | 32–48px | 28–36px | 24–32px |

Ở desktop rộng, nền xanh hai bên phải đủ rõ để thấy được ý đồ thiết kế. Không để shell chiếm 100% chiều rộng. Trên màn hình nhỏ, có thể giảm gutter và padding để ưu tiên nội dung.

Ví dụ khởi tạo layout (chỉ minh họa CSS, tích hợp với framework hiện tại):

```css
:root {
  color-scheme: light;
  --bg-outer: #263E34;
  --bg-shell: #EEEEE3;
  --bg-card: #F2F1E8;
  --border: #D5D9CB;
  --text-primary: #14291F;
  --text-secondary: #4A5349;
  --accent: #465D37;
  --on-accent: #F6F5EC;
  --radius-shell: 24px;
}

body {
  margin: 0;
  background-color: var(--bg-outer);
  color: var(--text-primary);
  font-family: Geist, Inter, system-ui, sans-serif;
}

.site-shell {
  box-sizing: border-box;
  width: min(1440px, calc(100% - clamp(20px, 13vw, 200px)));
  margin: 24px auto;
  background: var(--bg-shell);
  border: 1px solid var(--border);
  border-radius: var(--radius-shell);
  box-shadow: 0 12px 48px rgba(19,34,23,.12);
  min-height: calc(100svh - 48px);
}

.site-inner {
  padding-inline: clamp(20px, 3.4vw, 48px);
}

@media (max-width: 640px) {
  .site-shell {
    width: calc(100% - 20px);
    margin: 10px auto;
    border-radius: 16px;
    min-height: calc(100svh - 20px);
  }
}
```

Triển khai background art trên layer riêng (pseudo-element hoặc background layer) để không làm giảm opacity của nội dung. Tránh `overflow: hidden` trên shell nếu làm hỏng sticky header, dropdown hoặc focus indicator.

## 5. Page & Component Specifications

### 5.1. Header / navigation

- Chiều cao desktop khoảng 72–80px, có divider mảnh phía dưới.
- Giữ logo, tên thương hiệu và menu hiện có. Không thay logo thành lá cây hay biểu tượng ngọn núi.
- Bố cục ưu tiên: thương hiệu trái, navigation giữa, công cụ/social phải, tùy số lượng chức năng thực tế.
- Active page có nền `--bg-subtle`, padding 10px 18px, bo góc mềm.
- Link thường không có card/border riêng; hover chuyển màu chữ hoặc nền nhẹ.
- Icon dùng bộ icon hiện có, cùng stroke weight, kích thước 18–20px. Không gắn icon trang trí vào mọi menu.
- Mobile: wrap hoặc menu thu gọn nếu cần; giữ khả năng truy cập toàn bộ mục hiện tại bằng keyboard và touch.

### 5.2. Homepage intro / hero

Desktop dùng hero bất đối xứng, khoảng **38:62**, bám mockup đầu tiên. Hero nằm ngay dưới header, cao khoảng 340–380px ở viewport 1440–1536px; không chiếm toàn màn hình. Tỷ lệ có thể điều chỉnh theo độ dài nội dung thật.

- Cột trái giữ tên, giới thiệu, link/CTA thật; padding trái đồng bộ header (40–52px), padding phải khoảng 20–32px; căn giữa theo chiều dọc. H1 khoảng 56–64px trên desktop rộng, weight 650–700, không thêm slogan.
- Cột phải là một **ô cửa sổ thị giác**: ảnh phòng làm việc nhìn ra rừng thông và hồ nhỏ, tỷ lệ hiển thị khoảng 2.2–2.4:1. Ảnh chạm mép phải shell, không có gutter ở phải/trên/dưới hero. Giữ cạnh phải vuông; cạnh trái bo lớn (khoảng 40–64px), có thể hơi nghiêng như mockup bằng SVG clip/mask responsive nếu không ảnh hưởng bố cục. Ưu tiên đường cong đơn giản nếu kỹ thuật clipping phức tạp. Không fade ảnh sang chữ, không overlay chữ lên ảnh.
- Ảnh phải giữ được cả không gian trong phòng và cảnh ngoài cửa: bàn gỗ, laptop, sổ tay, cốc, sofa và đèn vàng ấm ở foreground; rừng thông, hồ và núi sương ở background. Đừng crop mất toàn bộ bàn hoặc sofa chỉ để lấy cảnh rừng.
- CTA chính nếu có dùng xanh olive/rêu đậm, chữ linen sáng; CTA phụ dùng outline/surface olive rất nhẹ. Không thêm CTA mới chỉ để giống hình mẫu.
- Mobile: chữ trước, ảnh sau, trở về hình chữ nhật bo 14–18px với gutter hợp lý; tỷ lệ 16:10 hoặc 16:9, sử dụng crop riêng khi cần. Không thu nhỏ ảnh desktop nguyên xi khiến vật thể biến mất. Tablet có thể chuyển sang một cột sớm nếu phần giới thiệu bị chật.

CSS gợi ý cho hero (ánh xạ tên class vào codebase thực tế):

```css
.home-hero {
  display: grid;
  grid-template-columns: minmax(0, 38fr) minmax(0, 62fr);
  min-height: 340px;
  align-items: stretch;
}
.home-hero__intro {
  align-self: center;
  padding: 36px 24px 36px clamp(28px, 3.4vw, 52px);
}
.home-hero__visual {
  overflow: hidden;
  border-radius: 60px 0 0 44px;
  min-width: 0;
  min-height: 340px;
  position: relative;
}
.home-hero__visual img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 62%;
}
@media (max-width: 767px) {
  .home-hero { grid-template-columns: 1fr; min-height: 0; }
  .home-hero__intro { padding: 24px 20px; }
  .home-hero__visual {
    margin: 0 20px 20px;
    min-height: 0;
    aspect-ratio: 16 / 10;
    border-radius: 16px;
  }
}
```

### 5.3. Topic filter / tabs

Nếu site đã có bộ lọc chủ đề, trình bày thành một dải ngang liền ngay bên dưới hero, dùng `--bg-topic-band` (hoặc `--bg-subtle` ở dark mode), viền phân cách nhẹ, padding 12–16px theo chiều dọc và cùng gutter với header. Không tạo thêm container nổi bo góc lớn.

- Filter active: `--accent` / `--on-accent`.
- Filter inactive: nền trong suốt hoặc `--bg-subtle` nhẹ, chữ xanh đen.
- Dùng đúng taxonomy hiện có, không hardcode chủ đề từ mockup.
- Giữ logic lọc, URL query, trạng thái focus/selected và hành vi hiện tại.
- Mobile: scroll ngang nếu có nhiều filter, không ép toàn bộ chip vào một dòng nhỏ khó bấm.

### 5.4. Article card / recent writing

Sử dụng grid ba cột trên desktop, hai cột trên tablet, một cột trên mobile. Khoảng cách card 16–20px.

Card gồm:

1. Thumbnail ngang, tỷ lệ khoảng 2.5:1 ở homepage (có thể dùng 16:9 nếu bộ ảnh gốc yêu cầu).
2. Chủ đề/tag nếu bài viết có metadata tương ứng.
3. Tiêu đề bài viết, weight 600–700.
4. Excerpt hiện có; preview có thể line-clamp 2–3 dòng nhưng không sửa nội dung gốc.
5. Metadata như ngày đăng và thời gian đọc nếu dữ liệu hiện có hỗ trợ.

Card dùng `--bg-card`, viền 1px rất nhẹ hoặc không viền nếu vẫn phân biệt được surface, radius 12–16px, padding 12–16px. Giữ cảm giác card như giấy đặt trên mặt bàn, không phải các khối dashboard tách biệt. Không thêm icon mũi tên riêng ở từng card nếu toàn card đã có link rõ ràng. Hover: đổi border/nền nhẹ, có thể nâng tối đa 2px; không scale lớn.

Thumbnail giữ ảnh thật phù hợp chủ đề. Với bài không có ảnh, sử dụng layout không ảnh hoặc placeholder đơn sắc tối giản, không tự tạo hình núi/rừng giống nhau cho mọi bài. Không hardcode tên tác giả, ngày tháng, reading time hoặc ảnh mẫu.

### 5.5. Blog listing

- Giữ shell, header và palette thống nhất với homepage.
- Không lặp lại hero cảnh quan lớn. Dùng heading hiện có và mô tả ngắn nếu dữ liệu đã có.
- Duy trì grid/list, search, filter, pagination hoặc infinite scroll theo hành vi của website gốc.
- Nếu danh sách hiện tại thiên về technical notes, layout dạng list với divider mảnh cũng phù hợp; ưu tiên tính nhất quán và khả năng scan.

### 5.6. Article detail / reading experience

Trang đọc bài ưu tiên typography, không dùng nhiều card và ảnh trang trí.

- Reading column tối đa khoảng 700–760px hoặc 65–75 ký tự mỗi dòng.
- Body 17–18px, line height khoảng 1.8, paragraph spacing 16–20px.
- H2/H3 có phân cấp rõ, margin-top 32–40px và margin-bottom 12–16px.
- Inline links có underline hoặc dấu hiệu phi màu sắc đủ rõ. Code block có nền riêng màu sage nhạt (light) hoặc xanh đen (dark), cuộn ngang khi cần.
- Quote dùng border trái mảnh và nền nhạt nếu cần; bảng có horizontal scroll; ảnh và diagram có caption dễ đọc.
- Giữ syntax highlighting, công thức toán, heading anchors, TOC, copy code, comment/share nếu website đang hỗ trợ.
- Nếu có TOC desktop, đặt ngoài reading column nhưng bên trong shell; mobile thu gọn theo hành vi hiện có.
- Không thêm background foliage trong vùng văn bản, không đặt đoạn văn dài trên ảnh nền.

### 5.7. About, footer và trạng thái khác

- About giữ nội dung, avatar, kinh nghiệm, links và các mục hiện có; ưu tiên typography và layout đọc thoáng thay vì dashboard thống kê.
- Footer dùng divider nhẹ, màu chữ muted và các link hiện tại. Không thêm slogan, newsletter hoặc CTA không có sẵn.
- Search, empty state, loading, error, pagination và dropdown (nếu có) phải kế thừa token màu, radius, focus và spacing.
- Skeleton nhẹ, không shimmer mạnh; error/success dùng màu semantic riêng có contrast đủ, không ép mọi trạng thái thành màu xanh.

## 6. Responsive Behavior

Breakpoints tham khảo (có thể ánh xạ vào hệ thống breakpoint sẵn có):

| Viewport | Bố cục |
|---|---|
| ≥ 1200px | Shell rộng, nền hai bên rõ, hero 2 cột, article grid 3 cột |
| 1024–1199px | Hero 2 cột nếu còn đủ không gian; grid 3 hoặc 2 cột theo độ rộng card |
| 768–1023px | Hero 2 cột nếu không chật; grid 2 cột, padding giảm |
| < 768px | Hero 1 cột, grid 1 cột, navigation phù hợp mobile |
| ≤ 640px | Shell gần full-width, gutter 10px, không horizontal overflow |

Kiểm tra ít nhất tại 1440px, 1280px, 1024px, 768px, 390px và 320px; kiểm tra cả nội dung dài, tiếng Việt có dấu và tiêu đề không xuống dòng tự nhiên. Không thu nhỏ toàn bộ desktop layout trên mobile.

## 7. Motion & Interaction

- Transition mặc định: 150–250ms, `ease-out` hoặc easing nhẹ; chỉ animate thuộc tính cần thiết.
- Button/link: đổi màu nền/chữ hoặc viền khi hover/focus.
- Card: hover tinh tế, dịch lên tối đa 2px nếu phù hợp.
- Không dùng entrance animation theo từng card, scroll-jacking, looping animation, animated background hay cursor effect.
- Giữ phản hồi tức thì với click, tap và keyboard; tôn trọng `prefers-reduced-motion`.
- Không để hover là cách duy nhất để truy cập thông tin/chức năng.

## 8. Asset Direction

### Background art

- Phong cảnh núi/rừng nhiều lớp, tông xanh rêu trầm, sương mờ, ít chi tiết ở vùng rìa.
- Tỷ lệ ưu tiên 16:9 hoặc rộng hơn; crop phải giữ được cảm giác xanh hai bên shell.
- Tránh ảnh có chữ, logo, vật thể nổi bật, ánh sáng chói, cây/lá chiếm quá nhiều diện tích.

### Hero image — Window to Forest

**Art direction:** ảnh kiến trúc/nội thất chân thực, camera ngang tầm ngồi, góc rộng tự nhiên. Một phòng làm việc riêng hiện đại, cửa kính từ sàn đến trần với khung tối mảnh, nhìn ra một hồ nhỏ yên tĩnh giữa rừng thông và núi phủ sương. Bên trong có bàn gỗ óc chó đơn giản, laptop, một cuốn sổ tay, cốc cà phê, sofa vải be và một đèn đọc sách vàng ấm. Có thể thêm một chậu cây nhỏ và kệ sách gọn, nhưng không bày biện như showroom. Trời nhiều mây hoặc mưa nhẹ, ánh sáng xanh lạnh ngoài cửa đối lập với ánh sáng ấm trong phòng. Không có người, chữ, logo, watermark; không CGI bóng bẩy, không fantasy, không neon. Giữ vật liệu và phản chiếu kính tự nhiên.

- Asset hero độc lập ưu tiên tỷ lệ 2.2:1 đến 2.4:1, master khoảng 1800–2400px chiều rộng; giữ vùng an toàn cho vật thể ở nửa dưới khi crop. Có thể dùng master 16:9 nếu có bản crop desktop riêng. Mobile ưu tiên crop 16:10 giữ bàn, cửa sổ và hồ.
- Ảnh background độc lập: cùng một hệ cảnh quan, chỉ gồm rừng thông, hồ/núi và sương; không đưa đồ nội thất vào hai dải bên ngoài. Nền tối hơn và mờ hơn hero.
- Không dùng cùng ảnh phòng làm việc cho cả hero và background; không dùng nguyên screenshot UI làm asset.
- Thumbnail có thể đồng bộ nhẹ về độ bão hòa và ánh sáng, nhưng ưu tiên sơ đồ kỹ thuật, ảnh thực nghiệm, code, sách hoặc hình phù hợp bài viết. Không ép tất cả thumbnail thành ảnh phong cảnh.

**Prompt tham khảo để tạo asset riêng (không phải prompt tạo screenshot website):**

```text
Wide cinematic architectural photograph of a quiet modern personal study overlooking a small still lake surrounded by dense pine forest and misty mountains. Floor-to-ceiling windows with slender dark frames, soft rainy overcast daylight outside, warm amber task lamp inside. Simple uncluttered walnut desk with an open laptop, notebook and ceramic coffee mug, comfortable oatmeal linen sofa at the right, subtle greenery and a few books. Cool muted forest teal and sage outside, natural warm wood and cream linen inside. Realistic materials, restrained contrast, soft natural light, peaceful contemporary interior, eye-level composition, wide panoramic 2.3:1 crop, keep desk and sofa visible in the lower frame. No people, no text, no logos, no watermark, no neon, no glossy CGI.
```

- Artwork phải hòa với toàn bộ bảng màu, không chỉ đẹp khi nhìn riêng.
- Có thể sử dụng ảnh thật có giấy phép phù hợp, ảnh tự chụp hoặc asset được tạo riêng. Không lấy ảnh trên web khi chưa xác định quyền sử dụng.
- Không dùng ảnh mockup chụp nguyên giao diện làm background. Tách và triển khai artwork riêng.
- Background trang trí không cần alt có nội dung; hero trang trí có thể `alt=""`. Ảnh mang thông tin cần alt mô tả đúng mục đích.

### Performance

- Dùng WebP/AVIF và responsive image sizes; khai báo `width`/`height` hoặc `aspect-ratio` để hạn chế CLS.
- Ưu tiên tải ảnh hero nếu nằm above the fold và thực sự là LCP; lazy-load thumbnail dưới fold.
- Nền desktop có thể dùng phiên bản nhỏ/đơn giản hơn trên mobile; không tải đồng thời nhiều asset lớn không cần thiết.
- Ưu tiên font hiện có hoặc self-hosted có subset phù hợp, `font-display: swap`; không tải nhiều font families.
- Mục tiêu kiểm thử: không gây regression so với website trước redesign; tham chiếu Core Web Vitals tốt (LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms ở p75 khi có dữ liệu thực tế).

## 9. Accessibility

- Mục tiêu WCAG 2.2 AA: contrast tối thiểu 4.5:1 cho chữ thông thường, 3:1 cho chữ lớn và các thành phần UI quan trọng theo tiêu chí áp dụng.
- Kiểm tra contrast thực tế của chữ, link, metadata, active state, focus ring và dark mode; không giảm opacity của chữ chỉ vì muốn dịu mắt.
- Focus indicator rõ ràng, keyboard navigation đầy đủ, HTML semantics đúng.
- Hit area mobile ưu tiên khoảng 44×44px cho các control quan trọng; chip nhỏ vẫn phải đáp ứng yêu cầu target size và spacing phù hợp.
- Heading hierarchy đúng, một H1 chính cho mỗi trang; ảnh trang trí không gây nhiễu screen reader.
- Hỗ trợ zoom 200%, reflow và reduced motion; không để fixed background làm giảm khả năng đọc.

## 10. Anti-AI-Slop Rules

| Không làm | Làm thay thế |
|---|---|
| Nền trắng tinh phủ toàn trang | Shell màu kem ngả xanh, nền xanh rừng bên ngoài |
| Gradient tím/xanh, glow neon, mesh gradient | Xanh rêu phân lớp, ảnh cảnh quan mờ có chủ đích |
| Glassmorphism ở mọi card | Một shell rõ ràng, surface đặc, viền nhẹ |
| Bento grid chỉ để trang trí | Article grid hoặc list phù hợp nội dung |
| Hero quá lớn và slogan AI marketing | Giới thiệu cá nhân nguyên bản, ngắn gọn |
| Pill, badge, icon ở mọi nơi | Chỉ dùng khi có chức năng hoặc metadata cần thiết |
| Ảnh rừng lặp lại trên tất cả bài viết | Ảnh phù hợp từng bài hoặc layout không ảnh |
| Logo lá cây, tên thương hiệu mới | Giữ nhận diện hiện tại |
| Animation cầu kỳ, hover phóng to | Motion nhẹ, nhất quán, có reduced-motion |
| Tự bổ sung tính năng hoặc tạo dữ liệu mẫu | Giữ toàn bộ dữ liệu và chức năng thực tế |

## 11. Implementation Plan (cho coding agent)

1. **Audit hiện trạng:** Đọc source code, xác định framework, router, theme, font, layout, component, dữ liệu bài viết và chức năng đang hoạt động. Chụp hoặc ghi lại các trang chính trước khi sửa. Không giả định tech stack.
2. **Thiết lập design tokens:** Tập trung màu sắc, typography, spacing, radius, shadow vào hệ thống theme hiện tại. Loại bỏ hardcoded styling xung đột một cách có kiểm soát.
3. **Dựng global layout:** Tạo atmospheric background xanh lạnh và floating content shell linen ấm; chỉnh header/footer dùng chung. Bảo đảm nền xanh hai bên hiển thị rõ trên desktop.
4. **Redesign homepage:** Áp dụng hero 38:62 dạng ô cửa sổ sát mép phải, dải topic liền shell và article grid theo primary reference, ánh xạ vào nội dung và chức năng có thật.
5. **Đồng bộ các trang:** Áp dụng theme cho blog listing, article detail, About và các trang thực sự tồn tại; bảo toàn trải nghiệm đọc và các chức năng riêng.
6. **Responsive và accessibility:** Kiểm tra các breakpoint, keyboard, focus, contrast, zoom, reduced motion và dark theme nếu có.
7. **Verification:** Chạy build, lint, test hiện có; so sánh các route, links, bài viết và chức năng trước/sau; chụp screenshot desktop/mobile để đối chiếu với reference.

Không migrate framework, thêm UI library, đổi CMS hoặc tái cấu trúc backend chỉ để triển khai giao diện này. Ưu tiên tái sử dụng component và dependency đang có. Không tự ý publish/deploy nếu chưa có yêu cầu.

## 12. Definition of Done

- [ ] Homepage có diện mạo gần reference đã duyệt về palette, shell, tỷ lệ bố cục và không gian xanh bao quanh.
- [ ] Nền xanh hai bên đủ rõ trên desktop; vùng nội dung không còn trắng chói.
- [ ] Toàn bộ UI thể hiện sự tương phản ngoài trời xanh lạnh / nội thất linen ấm, không chỉ thay ảnh hero.
- [ ] Hero bám ảnh đầu tiên: ảnh rộng sát mép phải, cạnh trái bo mềm, không fade; nhìn thấy bàn gỗ, laptop, sofa, ánh đèn, rừng thông và hồ.
- [ ] Listing, article và About vẫn mang cùng cảm giác không gian ngay cả khi không có ảnh hero.
- [ ] Không sao chép nội dung, logo hoặc taxonomy giả lập trong mockup; không thêm nhãn Web3 nếu site không có.
- [ ] Header, hero, filter và bài viết đồng nhất; không có hiệu ứng AI-slop dư thừa.
- [ ] Website vẫn là blog công nghệ cá nhân, không mang nhận diện hoặc nội dung thiên nhiên.
- [ ] Tất cả nội dung, route, bài viết, taxonomy, logo, metadata và chức năng cũ được giữ nguyên.
- [ ] Reading experience dễ chịu trên homepage, listing và article detail; code/table/diagram vẫn sử dụng được.
- [ ] Không horizontal overflow ở mobile; layout hoạt động ở các breakpoint đã nêu.
- [ ] Kiểm tra accessibility và tương tác bàn phím; focus visible và reduced motion hoạt động.
- [ ] Asset tối ưu, không phát sinh lỗi tải ảnh hoặc regression hiệu năng đáng kể.
- [ ] Build/test hiện có chạy thành công hoặc mọi lỗi/blocker được báo cáo rõ.
- [ ] Có screenshot desktop/mobile để người dùng review trước khi triển khai chính thức.

---

**Lưu ý về reference và trạng thái:** Tài liệu dựa trên mockup đầu tiên của lượt Window to Forest được người dùng chọn, ảnh phòng làm việc tham chiếu và các quyết định thiết kế đã thống nhất trong cuộc trao đổi. Source code và website hiện tại chưa được audit trong phiên soạn tài liệu này. Các thông số CSS, màu dark mode, breakpoints, lựa chọn font và các tiêu chí kỹ thuật là đề xuất triển khai, không phải kết quả kiểm thử website thật. Nếu cung cấp tài liệu cho coding agent, nên đính kèm ảnh mockup gốc để agent đối chiếu trực quan. Khi có khác biệt giữa nội dung minh họa trong mockup và dữ liệu thật, luôn ưu tiên dữ liệu thật.
