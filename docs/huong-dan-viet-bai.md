# Hướng dẫn viết bài có hình minh họa

Tài liệu này dành cho người viết bài. Bài nào cũng có thể có ảnh, bộ ảnh, biểu đồ vẽ từ số liệu, sơ đồ, video, công thức, hộp lưu ý và code tô màu. Bạn soạn chúng trong Pages CMS (trên trình duyệt hoặc điện thoại) hoặc gõ thẳng trong VS Code. Hai cách sửa cùng một bộ file MDX.

Muốn xem tận mắt mọi loại hình: chạy `npm run dev`, mở <http://localhost:3000/vi/writing/mau-trinh-bay/>. Đó là bài nháp mẫu, không bao giờ lên site thật; cú pháp của nó nằm trong `content/posts/vi/mau-trinh-bay.mdx`.

## Mục lục

1. [Viết bài trong Pages CMS](#1-viết-bài-trong-pages-cms)
2. [Thêm hình bằng khối "Hình minh họa"](#2-thêm-hình-bằng-khối-hình-minh-họa)
3. [Gõ hình thẳng trong nội dung](#3-gõ-hình-thẳng-trong-nội-dung)
4. [Công thức, code, hộp lưu ý và các thành phần khác](#4-công-thức-code-hộp-lưu-ý-và-các-thành-phần-khác)
5. [Chuẩn bị ảnh](#5-chuẩn-bị-ảnh)
6. [Đăng bài và đọc lỗi build](#6-đăng-bài-và-đọc-lỗi-build)
7. [Checklist trước khi bỏ chọn Nháp](#7-checklist-trước-khi-bỏ-chọn-nháp)

---

## 1. Viết bài trong Pages CMS

Mở [Bài viết trên Pages CMS](https://app.pagescms.org/github/baodinh-ai/baodinh-ai.github.io/main/collection/posts-vi) rồi đăng nhập bằng GitHub nếu cần. Kiểm tra tên repo `baodinh-ai/baodinh-ai.github.io` và nhánh `main` trước khi lưu.

| Mục | Dùng để |
| --- | --- |
| **Bài viết** | Viết, sửa, đăng, ẩn bài tiếng Việt |
| **Dự án** | Case study dự án (chỉ hiện trên site khi bật cờ `projects`) |
| **Giới thiệu** | Sửa trang Giới thiệu |
| **Ảnh**, **Video** | Tải lên và quản lý file media |

### Sửa ngày của bài đã đăng

Mở **Bài viết**, chọn tiêu đề bài rồi sửa **Ngày đăng** ngay dưới tiêu đề. Giữ nguyên đường dẫn và bấm **Save**. Blog và RSS sẽ sắp xếp lại theo ngày mới sau khi GitHub Actions chạy xong.

Nếu chỉ muốn ghi nhận lần sửa gần nhất, điền **Ngày cập nhật** và giữ nguyên **Ngày đăng**. Ngày cập nhật không làm bài nhảy lên đầu trang chủ.

**Chọn một ngày trong tương lai không hẹn giờ đăng bài.** Giữ **Nháp** bật cho đến lúc bạn muốn đăng. Khi tắt **Nháp** và lưu trên nhánh `main`, bài sẽ hiện sau lần deploy thành công tiếp theo.

### Màu giao diện trên máy cá nhân

Pages CMS lấy các cột và trường từ `.pages.yml`. Nếu muốn dùng màu của blog trong Edge hoặc Chrome, mở `edge://extensions` hoặc `chrome://extensions`, bật **Developer mode**, chọn **Load unpacked** và trỏ tới thư mục [tools/pages-cms-theme](../tools/pages-cms-theme). Mở lại link **Bài viết** ở trên hoặc tải lại tab sau khi vào repo. Tiện ích chỉ nạp CSS khi mở đường dẫn của repo này và dùng chế độ sáng/tối đang chọn trong Pages CMS.

### Viết bài mới

Vào **Bài viết** rồi bấm **Viết bài mới**.

| Trường | Ghi chú |
| --- | --- |
| Tiêu đề | Tối đa 120 ký tự |
| Mô tả ngắn | Hiện trong danh sách bài, trên Google, khi chia sẻ. Tối đa 200 ký tự |
| Đường dẫn (slug) | Chữ thường không dấu, số, gạch ngang: `ml-la-gi`. URL bài là `/vi/writing/ml-la-gi/`. **Không đổi sau khi đăng** (GitHub Pages không chuyển hướng được link cũ) |
| Loại bài | Bài (phân tích), Hướng dẫn (từng bước), Ghi chú (ngắn) |
| Ngày đăng, Ngày cập nhật | Chọn ngày đăng. Có thể để trống ngày cập nhật. Cả hai lưu theo dạng `yyyy-MM-dd` |
| Chủ đề | Chọn 1–4 chủ đề có sẵn. Thêm chủ đề mới: sửa `config/tags.ts`, chạy `npm run cms:sync`, commit |
| Nháp | Mặc định bật. **Bỏ chọn rồi lưu là đăng bài** |
| Series, Chương, Thứ tự | Chỉ điền khi bài thuộc series. Có series thì phải có chương (1–12) và thứ tự (số nhỏ đọc trước, không trùng nhau trong cả series, được nhảy số để chừa chỗ cho bài sẽ viết). Trên trang, chương hiện bằng số La Mã, còn số bài trong chương tự đánh 1, 2, 3 theo thứ tự này (riêng bài mở đầu series, thứ tự 0, là Bài 0) |
| Bài liên quan | Chọn tối đa 5 bài, hiện ở cuối bài |
| Ảnh xem trước khi chia sẻ | Tùy chọn. Bỏ trống thì site tự tạo ảnh 1200×630 từ tiêu đề |
| Hình minh họa | Xem [mục 2](#2-thêm-hình-bằng-khối-hình-minh-họa) |
| Nội dung | Markdown/MDX thô. Xem [mục 3](#3-gõ-hình-thẳng-trong-nội-dung) và [mục 4](#4-công-thức-code-hộp-lưu-ý-và-các-thành-phần-khác) |

Mỗi lần bấm **Save** là một commit vào nhánh `main`; GitHub Actions build lại site trong vài phút. Bài nháp không hiện trên site nên cứ lưu thoải mái.

> **Nội dung là trình soạn thảo code, không phải rich text.** Đây là chủ đích (SPEC): rich text làm hỏng các thẻ như `<Visual />`, `<Steps>`. Bạn gõ markdown thuần.

---

## 2. Thêm hình bằng khối "Hình minh họa"

Đây là cách dễ nhất khi viết trên CMS: điền form, không cần nhớ cú pháp.

**Bước 1.** Trong mục **Hình minh họa**, bấm **Add**, chọn loại khối: Ảnh, Bộ ảnh, Biểu đồ, Sơ đồ, Video.

**Bước 2.** Điền **Mã hình**: chữ thường không dấu, ví dụ `so-do-kien-truc`. Mỗi bài có thể có nhiều khối, mỗi khối một mã khác nhau.

**Bước 3.** Trong ô **Nội dung**, đặt con trỏ ở chỗ muốn hình xuất hiện và gõ một dòng riêng (có dòng trống trước và sau):

```mdx
Đoạn văn phía trên.

<Visual id="so-do-kien-truc" />

Đoạn văn phía dưới.
```

Build sẽ **báo lỗi** nếu `<Visual id="...">` trỏ tới mã không có, và **cảnh báo** nếu bạn tạo khối mà quên chèn.

### Khối "Ảnh"

| Trường | Ghi chú |
| --- | --- |
| Ảnh | Chọn hoặc tải ảnh lên thư mục Ảnh |
| Ảnh cho chế độ tối | Tùy chọn. Dùng khi ảnh nền trắng hay chữ đen khó nhìn trên nền tối; site tự đổi ảnh theo theme |
| Mô tả ảnh (alt) | Bắt buộc. Tả điều ảnh cho thấy, ví dụ "Biểu đồ loss giảm dần qua 10 epoch" |
| Chú thích | Hiện dưới ảnh, ví dụ "Hình 1. …" |
| Kích thước | Rộng bằng cột chữ (mặc định), Vừa, Nhỏ. Ảnh chụp màn hình điện thoại nên chọn Nhỏ |

### Khối "Bộ ảnh"

Đặt 2–6 ảnh cạnh nhau (2 hoặc 3 cột; trên điện thoại tự xếp lại). Mỗi ảnh có alt và chú thích nhỏ riêng, cả bộ có một chú thích chung. Hợp với so sánh trước/sau, các bước của một quy trình.

### Khối "Biểu đồ" — vẽ từ số liệu

Biểu đồ được vẽ thành hình lúc build: sắc nét ở mọi cỡ màn hình, tự đổi màu theo theme sáng/tối, có tooltip khi rê chuột lên điểm, và có nút **Xem bảng số liệu** cho người cần số chính xác.

| Trường | Ghi chú |
| --- | --- |
| Loại biểu đồ | **Đường**: xu hướng theo thời gian hoặc bước (loss theo epoch). **Phân tán**: quan hệ giữa hai đại lượng. **Cột**: so sánh giữa các nhóm |
| Tiêu đề, Tên trục ngang, Tên trục dọc | Nên ghi cả đơn vị: "Giá (tỷ đồng)" |
| Số liệu (CSV) | Xem bên dưới |
| Cột vẽ thành đường | Chỉ cho biểu đồ phân tán: tên cột cần nối thành đường, ví dụ đường hồi quy |
| Trục dọc bắt đầu từ / kết thúc ở | Tùy chọn. Bỏ trống thì tự chọn. Biểu đồ cột luôn tính từ 0 |
| Chú thích | Câu rút ra từ biểu đồ: "Test loss tăng lại từ epoch 5 — dấu hiệu overfitting." |

**Số liệu** là bảng CSV. Dòng đầu là tên cột: cột 1 là trục ngang, mỗi cột sau là một đường (hoặc một nhóm cột), tối đa 6.

```text
epoch, Train, Test
1, 0.92, 0.95
2, 0.61, 0.70
3, 0.44, 0.58
```

- Số thập phân gõ bằng **dấu chấm** (`0.5`), giống trong code. Trên site, bài tiếng Việt tự hiển thị thành `0,5`.
- Ô để trống nghĩa là không có điểm ở đó (dùng khi các đường có giá trị x khác nhau).
- Copy thẳng từ Excel/Google Sheets cũng được: cột cách nhau bằng tab vẫn đọc đúng.
- Biểu đồ cột: cột 1 là nhãn chữ (tên mô hình, tên tháng…).

Ví dụ phân tán kèm đường hồi quy (cột "Mô hình" chỉ có giá trị ở hai đầu, ghi `Mô hình` vào ô **Cột vẽ thành đường**):

```text
x, Dữ liệu, Mô hình
30, , 2.02
35.7, 1.89,
50.5, 3.32,
120, , 6.38
```

Lời khuyên: số liệu nên lấy từ chính code bạn chạy (in ra rồi dán vào), đừng gõ tay ước lượng.

### Khối "Sơ đồ" — Mermaid

Gõ sơ đồ bằng chữ theo cú pháp [Mermaid](https://mermaid.js.org); site vẽ thành hình lúc build, màu tự theo theme. Hỗ trợ: `graph`/`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `xychart-beta`. Thử trước ở <https://mermaid.live>.

```text
graph LR
  D[Dữ liệu] --> M[Mô hình]
  M --> L[Hàm mất mát]
  L --> G[Gradient]
  G -->|cập nhật tham số| M
```

Mẹo: `LR` (trái sang phải) hợp với chuỗi ngắn; chuỗi dài hơn 4–5 bước dùng `TD` (trên xuống) để không quá rộng trên điện thoại.

### Khối "Video"

Cho video ngắn (demo vài giây, thao tác trên giao diện). File `.mp4` hoặc `.webm`, nên dưới 10 MB (GitHub giới hạn file 100 MB, và video lớn làm repo nặng). Bật **Tự phát, lặp lại, không tiếng** để video chạy như ảnh động. Video dài: đăng YouTube rồi dán link vào nội dung.

---

## 3. Gõ hình thẳng trong nội dung

Khi viết trong VS Code, gõ thẳng thường nhanh hơn. Các cách này cũng dùng được trong ô Nội dung của CMS.

### Ảnh có chú thích

Ảnh đứng riêng một đoạn sẽ thành hình có chú thích; chú thích là phần trong ngoặc kép:

```md
![Mô tả ảnh cho người không nhìn thấy](/images/posts/ten-bai/hinh-1.png "Hình 1. Chú thích hiện dưới ảnh.")
```

Muốn có ảnh riêng cho chế độ tối hoặc đổi kích thước, dùng thẻ `<Figure>`:

```mdx
<Figure
  src="/images/posts/ten-bai/kien-truc.png"
  srcDark="/images/posts/ten-bai/kien-truc-dark.png"
  alt="Sơ đồ kiến trúc gồm ba khối: bộ mã hóa, bộ giải mã, đầu ra"
  caption="Hình 2. Kiến trúc encoder–decoder."
  size="medium"
/>
```

`size`: `full` (mặc định), `medium`, `small`.

### Bộ ảnh và video

```mdx
<Gallery
  columns={2}
  caption="Trước và sau khi chuẩn hóa dữ liệu."
  images={[
    { src: '/images/posts/ten-bai/truoc.png', alt: 'Phân bố dữ liệu lệch về bên phải', caption: 'Trước' },
    { src: '/images/posts/ten-bai/sau.png', alt: 'Phân bố dữ liệu cân đối quanh 0', caption: 'Sau' },
  ]}
/>

<Video src="/videos/demo.mp4" poster="/images/posts/ten-bai/demo.png" alt="Demo agent tự tìm kiếm rồi trả lời" caption="Demo 15 giây." />
```

### Sơ đồ

````md
```mermaid caption="Hình 3. Vòng lặp huấn luyện."
graph LR
  A[Dữ liệu] --> B[Mô hình] --> C[Dự đoán]
```
````

### Biểu đồ

Cùng các trường như khối Biểu đồ trong CMS, viết dạng YAML. Giá trị có dấu `:` thì đặt trong ngoặc kép.

````md
```chart
type: line
title: Loss trên tập train và tập test
x: Epoch
y: Loss
data: |
  epoch, Train, Test
  1, 0.92, 0.95
  2, 0.61, 0.70
  3, 0.44, 0.58
caption: "Hình 4. Test loss ngừng giảm từ epoch 3."
```
````

Các khóa: `type` (`line`, `scatter`, `bar`), `title`, `x`, `y`, `data`, `lines`, `yMin`, `yMax`, `xLog`, `caption`. `xLog: true` vẽ trục ngang theo thang log, hợp khi x tăng theo cấp số nhân như 500, 2000, 10000.

---

## 4. Công thức, code, hộp lưu ý và các thành phần khác

### Công thức (KaTeX)

- Nội dòng: `$\hat{y} = wx + b$`
- Khối riêng:

```md
$$
\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2
$$
```

Số thập phân kiểu Việt trong công thức: `$0{,}05$` (ngoặc nhọn để không có khoảng trắng sau dấu phẩy).

> **Không gõ tiếng Việt có dấu trong `\text{...}`**: font của KaTeX thiếu chữ Việt nên dấu bị lệch. Viết phần chữ ra ngoài công thức, ví dụ: `*giá = 0,05 × diện tích*` thay vì `$\text{giá} = ...$`.

### Code

````md
```python title="train.py" {3-4}
import numpy as np

w = w - lr * grad_w   # dòng 3 và 4 được tô sáng
b = b - lr * grad_b
```
````

- `title="..."` hiện tên file phía trên khối code.
- `{3-4}` hoặc `{1,3}` tô sáng dòng.
- Khối code tự có nút **Sao chép**; code dài tự cuộn ngang trong khung.
- Kết quả chạy: dùng ` ```text `.

### Hộp lưu ý

```md
> [!NOTE]
> Thông tin bổ sung.

> [!TIP] Tiêu đề tự đặt
> Mẹo làm nhanh hơn.
```

Năm loại: `NOTE` (Ghi chú), `TIP` (Mẹo), `IMPORTANT` (Quan trọng), `WARNING` (Cảnh báo), `CAUTION` (Thận trọng). Tiêu đề sau `[!...]` là tùy chọn.

### Các bước, trích nguồn, nội dung thu gọn, bảng

```mdx
<Steps>
1. Cài đặt môi trường.
2. Tải dữ liệu.
3. Huấn luyện và đánh giá.
</Steps>

Transformer ra đời năm 2017 <Cite href="https://arxiv.org/abs/1706.03762">Vaswani và cộng sự, 2017</Cite>.

<details>
<summary>Bấm để xem lời giải</summary>

Lời giải, có thể chứa **markdown** và code.

</details>

| Mô hình | Độ chính xác |
| --- | --- |
| Logistic | 84% |
```

Bảng rộng tự cuộn ngang trên điện thoại.

### Lưu ý cú pháp MDX

- Dấu `<` và `{` trong văn bản thường bị MDX hiểu là thẻ/biểu thức. Viết `&lt;` hoặc đặt trong code: `` `a < b` ``. Trong công thức `$...$` thì không sao.
- Ghi chú ẩn (không hiện trên site): `{/* ghi chú */}`.

---

## 5. Chuẩn bị ảnh

- **Định dạng:** `.webp` hoặc `.png` cho ảnh chụp màn hình, `.jpg`/`.webp` cho ảnh chụp, `.svg` cho hình vẽ (nét, sắc ở mọi cỡ).
- **Kích thước:** rộng 1200–1600 px là đủ; nén trước khi tải lên (ví dụ <https://squoosh.app>). Mỗi ảnh nên dưới 300 KB.
- **Tên file:** chữ thường không dấu, gạch ngang: `loss-theo-epoch.png`. CMS tự chuẩn hóa tên khi tải lên.
- **Thư mục:** gom ảnh của một bài vào `public/images/posts/<slug>/` (trong CMS: mục Ảnh → tạo thư mục). Đường dẫn trong bài bắt đầu bằng `/images/...`.
- **Chế độ tối:** ảnh nền trắng sẽ thành mảng sáng chói trên nền tối. Nếu tự vẽ hình (matplotlib…), xuất thêm bản nền tối và dùng trường "Ảnh cho chế độ tối" hoặc `srcDark`. Hoặc dùng khối Biểu đồ/Sơ đồ — chúng tự đổi màu.
- **Ảnh xem trước khi chia sẻ (cover):** 1200×630 px.

Build kiểm tra mọi ảnh: thiếu file, thiếu alt đều làm build thất bại kèm thông báo chỉ rõ file.

---

## 6. Đăng bài và đọc lỗi build

1. Viết với **Nháp** đang bật, lưu bao nhiêu lần cũng được.
2. Bài nhiều code/công thức: xem trước trên máy bằng `npm run dev` (bài nháp hiện ở chế độ dev).
3. Bỏ chọn **Nháp**, lưu.
4. Mở tab **Actions** của repo, chờ workflow **Deploy** xong (dấu tích xanh, thường 2–3 phút).
5. Mở bài trên site, kiểm tra trên điện thoại và ở chế độ tối.
6. Đăng thread trên X cùng ngày.

**Nếu Deploy có dấu X đỏ:** site vẫn giữ bản cũ, không có gì hỏng. Bấm vào lần chạy lỗi → bước **Build** hoặc **Kiểm tra link, ảnh, JavaScript** → đọc dòng có `✗`. Thông báo ghi rõ file và nguyên nhân, ví dụ:

| Thông báo | Cách sửa |
| --- | --- |
| `Invalid enum value ... type` | Trường chọn có giá trị lạ; chọn lại trong form |
| `<Visual id="x" /> nhưng bài không có hình minh họa nào mang mã "x"` | Sửa mã trong `<Visual>` cho khớp khối Hình minh họa |
| `biểu đồ lỗi — Dòng 3, cột "Test": "abc" không phải là số` | Sửa số liệu CSV |
| `Khối chart không phải YAML hợp lệ` | Giá trị có dấu `:` cần ngoặc kép |
| `không tìm thấy file "/images/..." trong thư mục public/` | Tải ảnh lên hoặc sửa đường dẫn |
| `related trỏ tới "x" nhưng không có bài ... mang slug này` | Sửa hoặc bỏ bài liên quan |
| `Bài thuộc series cần có chapter (1–12) và order` | Điền Chương và Thứ tự |
| `link hỏng: /vi/writing/x/` | Sửa link trong nội dung |

Sửa trong CMS rồi lưu lại là build chạy lần nữa.

---

## 7. Checklist trước khi bỏ chọn Nháp

- [ ] Có mô tả ngắn và 1–4 chủ đề; series, chương, thứ tự đúng nếu thuộc series.
- [ ] Code trong bài chạy được, hoặc có link repo.
- [ ] Số liệu trong biểu đồ lấy từ kết quả chạy thật.
- [ ] Nguồn được dẫn cho nhận định quan trọng.
- [ ] Bài loại Bài và Hướng dẫn có mục **Giới hạn** ở cuối.
- [ ] Mọi ảnh có alt; ảnh xem trước hiển thị đúng dấu tiếng Việt.
- [ ] Đã xem bài trên điện thoại và ở chế độ tối.
