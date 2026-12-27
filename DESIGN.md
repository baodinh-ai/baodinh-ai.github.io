# DESIGN.md: baodinhai.cv

> **Hướng thiết kế:** góc bàn của Bảo
> **Phiên bản:** 3.0, chốt ngày 25/12/2026. Bản 2.0 (khung kính nổi, ảnh phòng làm việc) còn trong lịch sử git; ảnh duyệt cũ ở [`docs/design-review`](docs/design-review/README.md).

## 1. Ý tưởng

Vào blog là ngồi xuống một góc làm việc ấm cúng như quán cà phê: bàn gỗ, sách, ly cà phê phin, con mèo trên màn hình laptop, ngoài cửa sổ là rừng thông. Trang phải ấm, sáng sủa, gọn, có cá tính riêng, và nhìn vào vẫn biết ngay là một blog.

Cả trang là **một căn phòng**:

| Trong phòng | Trên trang |
|---|---|
| Bức tường | Nền của mọi trang |
| Bàn gỗ và cửa sổ | Đầu trang chủ |
| Cuốn sổ đang mở | Bài mới nhất |
| Kệ sách | Series, mỗi chương một cuốn |
| Tờ giấy trên tường | Thẻ bài viết, thẻ dự án, trang đọc |
| Mép bàn | Chân trang |

## 2. Ánh sáng

Đây là quy tắc quan trọng nhất.

- **Mỗi vật chỉ có một màu**, dùng cho cả ngày lẫn đêm. Tường là `--wall`, gỗ là `--wood`. Không đặt màu tường riêng cho từng chế độ.
- **Sáng tối do nguồn sáng.** Ban ngày là cửa sổ (`--daylight: 1`), ban đêm là đèn bàn (`--lamplight: 1`). Chỗ thiếu sáng thì pha thêm `--unlit`.
- **Ban ngày phải thấy nắng thật:** tia nắng xiên từ hai ô kính, khoảng tối do thanh đứng giữa cửa sổ, vệt nắng trên mặt bàn. Mặt trời ở phía trên bên phải, ngoài khung hình.
- **Bóng đổ cùng một phía.** Nắng và đèn đều ở bên phải nên viền sáng nằm bên phải đồ vật, bóng đổ sang trái. Thêm đồ mới lên bàn cũng phải theo hướng này.
- Ban ngày không có trăng, sao hay luồng sáng của đèn. Ban đêm không có tia nắng.
- Nắng ngả kem, không ngả vàng đậm, vì vàng quá nhìn buồn ngủ. Trang sáng cũng không được chói: giấy là `#dad8ca`, không dùng trắng tinh.

Bấm đèn bàn hoặc nút trên thanh đầu trang để đổi chế độ. Ánh sáng chuyển dần trong khoảng 0,7 giây.

## 3. Màu

Mọi giá trị nằm ở đầu `app/globals.css`. Bảng dưới chỉ để nhìn nhanh.

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--wall` | `#456058` | Tường |
| `--wood`, `--wood-edge` | `#9c6f4b`, `#6d4830` | Mặt bàn, cạnh bàn |
| `--unlit` | `#0c1614` | Màu của chỗ không có ánh sáng |
| `--on-wall` | `#f5f0e3` | Chữ nằm thẳng trên tường |
| `--paper` | `#dad8ca` ngày, `#22302b` đêm | Sổ, thẻ, trang đọc |
| `--color-accent` trên giấy | `#065348` ngày, `#b7cea2` đêm | Liên kết |

- **Hai bộ chữ:** chữ sáng trên tường, mực sẫm trên giấy. Khối nào là giấy thì thêm vào danh sách `:root:not(.dark) :is(.notebook, .card, …)` để tự nhận bộ màu mực.
- **Màu của chương** (`lib/tone.ts`): xanh lá, xanh dương, da nâu, xám đá, lặp lại theo thứ tự chương. Gáy sách trên bàn, kệ sách và thẻ bài dùng chung bộ này.
- **Biểu đồ** dùng `--chart-1` tới `--chart-6` theo thứ tự cố định, đã kiểm tra với người mù màu trên cả hai nền. Đổi màu giấy thì phải kiểm tra lại.

## 4. Chữ

- **Newsreader** (có chân): tiêu đề và thân bài.
- **Be Vietnam Pro:** menu, nhãn, thông tin bài, nút.
- **JetBrains Mono:** code.

## 5. Từng phần

### Góc bàn (`components/desk-scene.tsx`)

- Cảnh vẽ bằng SVG, màu lấy từ CSS. Không dùng ảnh chụp hay ảnh AI.
- Rừng, núi, sông và sao vẽ từ dữ liệu trong các bài (`tools/figures/scene.py`). Muốn sửa cảnh thì sửa script rồi chạy lại, không sửa tay `content/figures/scene.svg`.
- Sách trên bàn dẫn tới từng chương. Laptop và cuốn sổ chỉ để trang trí, không dẫn tới bài nào.
- Mèo nhìn theo con trỏ và vuốt ve được.
- Đoạn giới thiệu không được lấn vào luồng nắng hay ô kính.

### Danh sách bài

- **Sổ** (`notebook.tsx`): bài mới nhất, chữ bên trái, hình bên phải.
- **Kệ sách** (`bookshelf.tsx`): chọn một cuốn thì mục lục chương đó mở ra bên dưới. Cuốn bìa trơn là chương chưa viết.
- **Thẻ bài** (`post-item-view.tsx`): hình ở trên, chữ ở dưới, bấm được cả thẻ.
- Bài đọc xong được đánh dấu "Read" ("Đã đọc"). Dấu này chỉ lưu trên máy người đọc.

### Hình của từng bài (`content/figures`)

- Mỗi bài có một hình nét mảnh, vẽ từ chính dữ liệu và seed trong bài đó.
- Có bài mới thì thêm một hàm vẽ vào `tools/figures/build.py` rồi chạy `python tools/figures/build.py`. Tên file là slug tiếng Anh, chú thích nằm trong `captions.json`, bản tiếng Việt viết tay trong `captions.vi.json`. Bài chưa có hình thì trang vẫn chạy, chỉ thiếu hình.
- Chỉ dùng năm lớp `f-line`, `f-key`, `f-dot`, `f-key-dot`, `f-area`.

### Trang đọc

- Bài nằm trên một tờ giấy, mục lục nằm trên tường bên cạnh khi màn hình rộng từ 1100 px.
- Trên điện thoại, tờ giấy tràn hết chiều ngang.

## 6. Chuyển động

Chỉ có những thứ vốn động trong phòng thật: khói cà phê, bụi trong nắng, mây lướt qua, mèo chớp mắt. Máy bật chế độ giảm chuyển động thì tất cả đứng yên.

## 7. Không làm

- Ảnh AI làm nền, ảnh đầu trang hay ảnh trong thẻ bài.
- Khung kính mờ, gradient tím, glow neon, nền trắng tinh.
- Pill, badge hay icon không có chức năng.
- Chi tiết trang trí mà người xem không hiểu nó là gì.
- Danh sách chỉ toàn chữ.
- Đồ vật cá nhân bịa ra. Muốn đặt thêm món gì lên bàn thì phải là đồ có thật của Bảo.

## 8. Kiểm tra trước khi đăng

- `npm run build`, `npm run check:site`, `npm run typecheck`, `npm run lint`, `npm run cms:check`.
- Chữ đạt tương phản tối thiểu 4,5:1 ở cả hai chế độ. Riêng chữ đầu trang chủ phải đo trên ảnh chụp, vì nền phía sau là tranh.
- Không tràn ngang từ 360 tới 2560 px.
- JavaScript dưới 100 KB nén. Mọi tương tác nằm trong `public/site.js`; tắt JavaScript vẫn đọc được bài.
