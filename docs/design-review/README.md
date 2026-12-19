# Baodinhai.cv · Window to Forest

Trang chủ dùng bố cục trong [DESIGN.md 2.0](../../DESIGN.md). Theo phản hồi mới, chế độ sáng chuyển sang nền xám lạnh, chữ xanh than và nút xanh ngọc đậm. Ảnh chế độ tối giữ lại từ bản duyệt trước khi sửa nội dung.

| Trang | Bản xem trước |
| --- | --- |
| Trang chủ | [Desktop 1440 px](desktop.webp) · [Tablet 768 px](tablet.webp) · [Điện thoại 390 px](mobile.webp) |
| Chế độ tối | [Desktop](dark.webp) · [Điện thoại](mobile-dark.webp) |
| Bài viết | [Danh sách trên điện thoại](writing.webp) · [Trang đọc với mục lục](article.webp) |
| Giới thiệu | [Desktop](about.webp) |
| Pages CMS | [Mô phỏng trên máy](cms-light.webp) · [Bật bộ màu trong trình duyệt](../huong-dan-viet-bai.md#màu-giao-diện-trên-máy-cá-nhân) |

## Áp dụng thiết kế vào dữ liệu hiện có

- Cỡ chữ tiêu đề ở 1440 px là khoảng 47 px. Ảnh bên phải chạm mép khung và cao 346 px. Trên điện thoại, phần chữ nằm trên ảnh.
- Dải chủ đề lọc các bài mới theo thẻ thật. Bên cạnh hai bài đã xuất bản là thẻ “Series đang viết”. Bấm vào số chương để mở các liên kết đến từng chương. Trang Bài viết vẫn lọc được cả loại bài và chủ đề.
- Ảnh bìa `cover` đã khai báo trong bài được ưu tiên. Trang chủ có thể dùng thêm hình minh họa riêng ở `public/images/thumbnails/posts/<slug>.webp` hoặc `public/images/thumbnails/series/<slug>.webp`. Nếu cả hai nguồn ảnh đều trống, thẻ chỉ hiện chữ. Hình minh họa dành cho trang chủ không thay đổi dữ liệu MDX, RSS hay ảnh xem trước khi chia sẻ liên kết.

## Kiểm tra cục bộ

- Đã chạy `npm run build`, `npm run lint`, `npm run typecheck`, `npm run check:site` và `npm run cms:check`. Bản tĩnh mới dùng `SITE_URL=https://www.baodinhai.cv`.
- Với bảng màu sáng mới, axe-core kiểm tra độ tương phản trên 13 trang blog và bản mô phỏng Pages CMS ở 390, 768 và 1440 px.

### Kiểm tra bản duyệt ban đầu

- Chromium kiểm tra 8 trang ở 12 chiều rộng từ 320 đến 1536 px trong hai chế độ màu, bao gồm căn mép ảnh và số cột theo màn hình. Không phát hiện tràn ngang. Đã thử điều hướng bàn phím, trạng thái focus, bộ lọc theo URL, đổi và lưu theme, liên kết chương, mục lục, sao chép code, cỡ chữ 200%, giảm chuyển động và chế độ tắt JavaScript.
- axe-core đã quét 13 trang ở 1440 px sáng và 390 px tối. Không phát hiện lỗi trong các quy tắc WCAG được chạy tự động. Đây là kết quả kiểm tra cục bộ, chưa có số liệu hiệu năng người dùng thực tế.

## Ảnh minh họa

Năm hình dưới đây được tạo bằng công cụ ImageGen tích hợp và xuất sang WebP. Ảnh phòng làm việc dựa trên cả hai hình tham chiếu. Nền rừng dựa trên phần viền ngoài của mockup đầu tiên.

### Cửa sổ phòng làm việc

[768 px](../../public/images/study-768.webp) · [1152 px](../../public/images/study-1152.webp) · [1911 px](../../public/images/study-1911.webp)

> Reconstruct ONLY the beautiful photograph of the quiet study in the upper right hero of the first reference, as an independent full-bleed, rectilinear, edge-to-edge high resolution wide panoramic 2.32:1 architectural photograph. Preserve exactly the composition and materials of that photo in reference 1. No website, no paper, no text, no logos, no rounded edges, no borders, no graphic design, no people. The second image is only for atmosphere and rain. At the leftmost 11% a bookcase with leafy vines, amber under-shelf glow on books. Very wide floor to ceiling window with slender dark vertical mullions at 55% and 91% overlooking a rainy winding forest lake surrounded by dense deep green pines and misty craggy mountain peaks. Outside serene cool blue-green natural fog and a hint of raindrops on glass, the lake leads from the middle towards the viewer. In the lower quarter a beautiful walnut desk with a small open laptop showing mountain wallpaper at 32%, steaming ceramic coffee cup, a little bonsai and two leather notebooks. At right a slim black illuminated warm amber reading task lamp over a cozy oatmeal linen sofa. Frame wide to see the entire desktop, laptop base, coffee and notebooks comfortably INSIDE the frame. Exactly like first reference's photo. Natural light, seated eye level, photoreal textures, rich dynamic range, understated contemporary, not glossy or HDR.

### Nền rừng (đã bỏ, nền giờ vẽ bằng SVG trong `components/forest-scene.tsx`)

> Create ONLY the full bleed OUTERMOST backdrop visible along the four edges of the attached web design. Remove absolutely everything else, fill the center with the same misty forest landscape. Wide 16:9 natural atmospheric photograph, softly defocused twilight evergreen pine forest blanketed by cool muted green fog, layers of misty mountains, receding into medium gray sage teal fog towards the top. Delicate pine silhouettes in fog at the left and right edges beginning a third down from the top, becoming increasingly dark forest green towards the base. Diffuse slightly lighter patch of sage fog at top left, deeper pine green at top right. Match the muted cool moody colors and elegant soft focus visible at the very edges of the reference closely. Low contrast, subdued and very soft, no bright sky, no sun, no people, no interiors, no objects, no screen, no UI, no text, no cards, no frames. Only a single photograph of a natural misty evergreen forest.

### [Hồi quy tuyến tính](../../public/images/thumbnails/posts/ml-la-gi-hoi-quy-tuyen-tinh.webp)

> A restrained monochrome, ultra-wide panoramic 2.5:1 editorial photograph as a minimal thumbnail for an article about linear regression. Straight-on, edge-to-edge macro photo of the richly textured surface of a dark bottle-green university chalkboard with an elegant dusting of chalk. Across most of the width, a SINGLE very thin straight hand-ruler-drawn white chalk regression line goes diagonally from lower left towards upper right at a gentle 13 degree angle. Around twenty small solid chalk dots loosely scattered above and below this line in a clear positive linear trend, short vertical dashed residuals from a few points to that line. Only that handcrafted minimalist chalk diagram without axes, numbers, grid, text, letters, equations, arrows, logos or other drawings. Soft dappled light from an unseen window at upper left, subtle surface eraser marks. Deep desaturated moss green monochromatic palette. Calm and tactile. No people. Keep the key illustration within the central 65 percent of the image vertically.

### [Lộ trình học](../../public/images/thumbnails/posts/lo-trinh-series-ml-den-agent.webp)

> A minimal monochrome ultra-wide editorial still life thumbnail for a study roadmap article. Panoramic 2.5:1. Close oblique overhead shot of a contemporary ivory spiral graph-paper notebook at a diagonal on an uncluttered walnut desk, a slender black pen along its right edge. The page contains just a tiny hand-drawn computer science flow diagram in fine black ink, five small simple empty square boxes linked with arrows on one ink path in a neat row across the middle. No words, absolutely no lettering, people or logos. Soft warm dappled afternoon sun streaming across notebook. Off-camera foliage casting delicate out-of-focus shadows on left third of frame, quiet study mood. The book and pen fill the frame at right with spiral near image center. Tonal and restrained, only warm tan hues, photo-real, shallow depth of field and soft contrast.

### [Series ML đến AI Agent](../../public/images/thumbnails/series/ml-den-agent.webp)

> One ultra wide editorial photograph for a programming tutorial series thumbnail. Panoramic 2.5:1. Quiet closeup of a contemporary open laptop angled slightly diagonally on a wooden desk next to a window. Its dark code editor fills the left half of the image with tiny softly focused syntax-highlighted Python code in muted yellow, sage and warm gray. Out of focus sunlit olive foliage bokeh through window in the background. One simple dark ceramic mug on right. Soft natural light, muted green palette, simple restrained minimalist composition. No people, no logos, no titles, no writing other than minuscule indistinct code, no watermark. Bottom of composition shows a hint of keyboard, edge of desk.
