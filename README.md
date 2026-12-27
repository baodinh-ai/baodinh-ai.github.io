# Blog cá nhân về CS & AI

Blog tĩnh có đủ hai ngôn ngữ, `/en/` (mặc định) và `/vi/`, đổi bằng nút EN/VI trên header. Site hiện thực hóa [`docs/SPEC — Blog cá nhân về CS & AI (v1).md`](docs/) và Proposal v2. Nội dung là file MDX trong repo; viết qua [Pages CMS](https://pagescms.org) hoặc VS Code; GitHub Actions build và deploy lên GitHub Pages.

- **Giọng văn và quy tắc viết copy (đọc trước khi viết/sửa nội dung):** [`WRITING_STYLE.md`](WRITING_STYLE.md).
- **Viết bài có hình minh họa:** xem [`docs/huong-dan-viet-bai.md`](docs/huong-dan-viet-bai.md) — ảnh (kèm bản cho chế độ tối), bộ ảnh, biểu đồ vẽ từ số liệu, sơ đồ Mermaid, video, công thức, hộp lưu ý.
- **Bài mẫu mọi loại hình:** `content/posts/vi/mau-trinh-bay.mdx` (bản nháp, chỉ hiện khi chạy `npm run dev`).

## Công nghệ

| Phần | Lựa chọn |
| --- | --- |
| Khung | Next.js 16 (App Router, `output: 'export'`), React 19, TypeScript |
| Nội dung | Velite (MDX + frontmatter, schema Zod kiểm tra lúc build) |
| Giao diện | Tailwind CSS 4 + `@tailwindcss/typography`, font Geist, Newsreader và JetBrains Mono tự host qua `next/font` |
| MDX | remark-gfm, remark-math, rehype-katex, rehype-slug, rehype-autolink-headings, rehype-pretty-code (Shiki) |
| Hình minh họa | Biểu đồ SVG tự vẽ lúc build; sơ đồ Mermaid vẽ lúc build bằng `beautiful-mermaid`; không JavaScript phía người đọc |
| Ảnh xem trước | Satori + resvg, sinh PNG 1200×630 cho từng bài |
| CMS | Pages CMS (`.pages.yml` sinh từ config) |
| Deploy | GitHub Actions → GitHub Pages |
| Analytics | Cloudflare Web Analytics (không cookie), tùy chọn |

## Chạy trên máy

Cần Node.js 22 trở lên (repo dùng 24, xem `.nvmrc`).

```bash
npm ci
npm run dev          # http://localhost:3000 — hiện cả bài nháp, tự build lại khi sửa nội dung
```

| Lệnh | Việc |
| --- | --- |
| `npm run dev` | Chạy thử, có bài nháp |
| `npm run build` | Build production vào `out/` (không có bài nháp). `INCLUDE_DRAFTS=1 npm run build` để xem cả nháp |
| `npm run preview` | Phục vụ thư mục `out/` tại cổng 3000 |
| `npm run check:site` | Kiểm tra `out/`: link và neo hỏng, ảnh thiếu alt/kích thước, thẻ head, ngưỡng JavaScript 100 KB, RSS, sitemap, bài nháp lọt ra ngoài |
| `npm run typecheck` | Build nội dung (strict) + kiểm tra kiểu TypeScript |
| `npm run lint` | ESLint |
| `npm run content` | Chỉ build nội dung (Velite) |
| `npm run cms:sync` | Sinh lại `.pages.yml` sau khi sửa tag, series hoặc cờ |
| `npm run cms:check` | Kiểm tra `.pages.yml` có khớp config không (chạy trong CI) |

## Triển khai lên baodinhai.cv

Khi push lên `main`, GitHub Actions build và kiểm tra thư mục `out/` trước khi đăng lên GitHub Pages. Workflow Deploy lấy `SITE_URL` từ cấu hình Pages. Khi chạy cục bộ và kiểm tra pull request, site dùng mặc định `https://baodinhai.cv` trong `config/site.ts`.

Ảnh nền, ảnh phòng làm việc và hình minh họa trang chủ nằm trong `public/images/`. Khi cập nhật giao diện, đưa các ảnh này vào Git cùng mã nguồn. Thư mục `out/` được sinh lại khi build.

## Ra mắt lần đầu

1. **Điền thông tin** trong `config/site.ts` (các dòng `TODO`): `name`, `author`, `links.x`, `links.github`, `links.email`, `links.linkedin`. Để trống mục nào thì mục đó không hiện. Sửa trang Giới thiệu trong `content/pages/about.vi.mdx`.
2. **Tạo organization `baodinh-ai` và repo công khai `baodinh-ai.github.io`.** Site dùng đường dẫn gốc `/vi/...` trên tên miền riêng <https://baodinhai.cv>. Đẩy code lên nhánh `main`:
   ```bash
   git add -A
   git commit -m "Khởi tạo blog"
   git branch -M main
   git remote add origin https://github.com/baodinh-ai/baodinh-ai.github.io.git
   git push -u origin main
   ```
3. **Bật GitHub Pages:** repo → Settings → Pages → Build and deployment → Source: **GitHub Actions**. Vào tab Actions, chạy lại workflow **Deploy** nếu lần đầu thất bại vì Pages chưa bật.
4. **Kết nối Pages CMS:** mở <https://app.pagescms.org>, đăng nhập bằng GitHub. Khi cài GitHub App của Pages CMS, cài vào organization `baodinh-ai`, chọn **Only select repositories** và chỉ chọn repo `baodinh-ai.github.io` (SPEC: không cấp quyền toàn tài khoản). Thử tạo, sửa, đăng, ẩn một bài.
5. **Analytics (tùy chọn)**. Trong Cloudflare Web Analytics, thêm `baodinhai.cv` và lưu token vào biến `CF_BEACON_TOKEN` của GitHub Actions. Deploy lại.
6. **Google Search Console**. Thêm thuộc tính kiểu *Tiền tố URL* `https://baodinhai.cv/`, chọn xác minh bằng **Thẻ HTML**, chép phần `content="..."` vào biến `GOOGLE_SITE_VERIFICATION` của GitHub Actions, deploy lại và bấm Xác minh. Sau đó gửi sitemap `https://baodinhai.cv/sitemap.xml`.
7. **CV:** đặt file `public/cv.pdf`; trang Giới thiệu tự hiện link tải CV.

## Cấu trúc

```text
.github/workflows/   deploy.yml (push main → build, kiểm tra, deploy), check.yml (pull request)
.pages.yml           cấu hình Pages CMS — tự sinh, đừng sửa tay
app/[lang]/          trang chủ, writing, writing/[slug], series/[series], tags/[tag], about, projects
app/global-not-found.tsx  trang 404, viết bằng cả hai ngôn ngữ
components/          header, footer, danh sách bài, mục lục; components/mdx/: Figure, Gallery, Video,
                     Chart, Mermaid, Callout, Cite, Steps, Visual
config/              site.ts (tên, link, cờ), tags.ts, series.ts
content/             posts/vi, posts/en, projects/vi, pages (about.vi.mdx, about.en.mdx)
docs/                SPEC, Proposal, hướng dẫn viết bài
i18n/                vi.json, en.json — mọi chữ trên giao diện
lib/                 truy vấn nội dung, metadata, biểu đồ, Mermaid, plugin MDX, kiểm tra nội dung
public/              images/, videos/, site.js (JavaScript duy nhất của site), index.html (chuyển hướng / → /en/ khi dev)
scripts/             postbuild.ts (RSS, ảnh xem trước, gọn HTML), check-site.ts, generate-pages-config.ts
velite.config.ts     schema bài viết, dự án, trang
```

## Nội dung và cấu hình

- **Thêm chủ đề (tag) hoặc series:** sửa `config/tags.ts` hoặc `config/series.ts`, chạy `npm run cms:sync`, commit cả `.pages.yml`. Tag không có trong `config/tags.ts` sẽ bị cảnh báo lúc build.
- **Bật trang Dự án:** đặt `flags.projects: true` trong `config/site.ts`, chạy `npm run cms:sync`. Mẫu dự án: `content/projects/vi/mau-du-an.mdx`.
- **Bật tiếng Anh:** đặt `flags.english: true`, chạy `npm run cms:sync`, viết `content/pages/about.en.mdx` (đã có bản nháp) và các bài trong `content/posts/en/` (trường `translationOf` trỏ tới slug bài tiếng Việt để hai bài liên kết với nhau).
- **Hai ngôn ngữ:** mỗi trang có một bản `/en/` và một bản `/vi/`. `lib/languages.ts` ghép hai bản với nhau; nút EN/VI, hreflang và sitemap đều đọc từ đó. Bài chưa dịch vẫn nằm trong danh sách của ngôn ngữ kia kèm ghi chú, và nút EN/VI ở bài đó dẫn về trang danh sách. Thêm chữ trên giao diện thì thêm vào cả `i18n/en.json` và `i18n/vi.json`.
- **Đổi slug bài đã đăng:** tránh nếu được. Nếu bắt buộc, tạo `public/vi/writing/<slug-cũ>/index.html` chuyển hướng sang slug mới (copy `public/index.html`, sửa cả ba chỗ `/vi/` thành `/vi/writing/<slug-mới>/`; `npm run check:site` kiểm tra đích chuyển hướng có tồn tại).

## Kiểm tra tự động

Build thất bại (site giữ bản cũ, lỗi hiện ở tab Actions) khi:

- Frontmatter sai schema (thiếu trường, giá trị chọn lạ, slug sai định dạng, quá 4 tag…).
- `<Visual id>` trỏ tới hình không có; biểu đồ sai số liệu; sơ đồ Mermaid sai cú pháp; ảnh thiếu alt hoặc không có file.
- `related`, `translationOf`, series/chương trỏ tới thứ không tồn tại; trùng slug.
- Link nội bộ hoặc neo `#heading` hỏng, ảnh thiếu kích thước, công thức KaTeX lỗi, JavaScript vượt 100 KB nén (`check:site`).

## Ghi chú kỹ thuật

- **JavaScript** nằm trong `public/site.js` (khoảng 6 KB nén) cho theme, sao chép code, bộ lọc, mục lục, dấu bài đã đọc và con mèo ở trang chủ. Liên kết EN/VI được tạo sẵn trong HTML, `site.js` chỉ nhớ lựa chọn để trang `/` mở đúng ngôn ngữ. Sau khi xuất tĩnh, `scripts/postbuild.ts` bỏ runtime Next.js và React.
- **Font** được tải trước theo ngôn ngữ của trang. Khi đổi font hoặc nâng cấp Next, kiểm tra `prepareFonts()` trong `scripts/postbuild.ts` và chạy `npm run check:site`.
- **Ảnh thu nhỏ** dùng bản WebP gốc trong `public/images/thumbnails/`. Khi build, Sharp sinh thêm bản rộng 384 và 640 px trong `out/thumbs/` nếu ảnh gốc lớn hơn. Không cần commit các bản thu nhỏ.
- **Giao diện** mô tả trong [`DESIGN.md`](DESIGN.md). Cảnh góc bàn ở trang chủ nằm trong `components/desk-scene.tsx`; ngày và đêm dùng chung màu đồ vật, chỉ khác nguồn sáng.
- **Hình của từng bài** nằm trong `content/figures/`, vẽ từ dữ liệu của bài bằng `python tools/figures/build.py` (cần `numpy`, `scikit-learn`). Bài mới cần thêm một hàm vẽ vào file đó; chưa có hình thì trang vẫn build được.
- **RSS** toàn văn (`/en/rss.xml` và `/vi/rss.xml`, mỗi bên 20 bài mới nhất); sơ đồ và biểu đồ trong RSS được thay bằng link về bài vì chúng dùng CSS của site.
- **Ảnh xem trước** (`/og/vi/<slug>.png`) sinh lúc build bằng font Be Vietnam Pro trong `assets/fonts/` (giấy phép OFL), hiển thị đủ dấu tiếng Việt.
- **Sitemap** (`/sitemap.xml`) và `robots.txt` sinh bằng metadata route của Next.js; bài nháp không có trong sitemap.
