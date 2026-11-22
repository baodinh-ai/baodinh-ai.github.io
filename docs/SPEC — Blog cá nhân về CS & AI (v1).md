# SPEC — Blog cá nhân về CS & AI (bản chốt)

Oct 17, 2026 · @Bao Dinh

## Tổng quan và phạm vi

MVP là site tĩnh tiếng Việt gồm 3 trang, nội dung MDX trong repo GitHub công khai, chạy trên tên-bạn.github.io, quản lý qua Pages CMS, ra mắt Nov 17, 2026. Tài liệu này hiện thực hóa Proposal (bản chốt); khi hai tài liệu khác nhau về kỹ thuật, SPEC là bản đúng.

**Trong phạm vi MVP:**

- Trang chủ, Bài viết, Giới thiệu dưới /vi; trang series và trang chủ đề.
- Ba loại bài: Bài, Ghi chú, Hướng dẫn; series “Từ ML cơ bản đến AI Agent”.
- Pages CMS để viết, sửa, đăng, ẩn bài qua giao diện web.
- Deploy tự động lên GitHub Pages bằng GitHub Actions.
- RSS, sitemap, metadata, ảnh xem trước cho X, analytics không cookie.
- Tô màu code, công thức toán, dark mode.
- Code sẵn cho trang Dự án và nhánh /en, tắt bằng cờ cấu hình.

**Ngoài phạm vi MVP:** nội dung tiếng Anh (trừ trang Giới thiệu sau mốc 2), trang Tools và Research, newsletter, bình luận, tìm kiếm toàn văn, tên miền trả phí, server, database, đăng nhập riêng của site.

## Routes và sitemap

Mọi trang nội dung nằm dưới tiền tố ngôn ngữ; slug không dấu, chữ thường, nối bằng gạch ngang, mỗi trang là một thư mục có index.html (trailingSlash) để GitHub Pages phục vụ đúng.

| Route | Nội dung | Trạng thái khi ra mắt |
| --- | --- | --- |
| / | Trang HTML tĩnh chuyển hướng sang /vi/ (meta refresh + link canonical) | Bật |
| /vi/ | Trang chủ | Bật |
| /vi/writing/ | Danh sách bài, lọc theo loại và chủ đề | Bật |
| /vi/writing/\[slug\]/ | Một bài viết | Bật |
| /vi/series/\[series\]/ | Các bài của một series theo chương | Bật |
| /vi/tags/\[tag\]/ | Bài theo một chủ đề | Bật |
| /vi/about/ | Giới thiệu, CV, liên hệ | Bật |
| /vi/rss.xml | RSS bài tiếng Việt | Bật |
| /sitemap.xml, /robots.txt, /404.html | Cho công cụ tìm kiếm và trang lỗi | Bật |
| /vi/projects/, /vi/projects/\[slug\]/ | Danh sách và case study dự án | Tắt (cờ projects) |
| /en/... | Cùng cấu trúc, chỉ sinh trang có bản dịch | Tắt (cờ english) |

URL bài viết không chứa ngày, để cập nhật bài không đổi link. GitHub Pages không có chuyển hướng phía server, nên khi đổi slug phải giữ một trang HTML tĩnh ở slug cũ chuyển hướng sang slug mới; tốt nhất là tránh đổi slug sau khi đăng.

## Mô hình nội dung

Hai collection posts và projects; mỗi mục là một file MDX có frontmatter được kiểm tra schema lúc build, sai schema thì build thất bại và site giữ bản cũ.

**Frontmatter của bài viết:**

| Trường | Kiểu | Bắt buộc | Ghi chú |
| --- | --- | --- | --- |
| title | chuỗi, tối đa 120 ký tự | Có |  |
| description | chuỗi, tối đa 200 ký tự | Có | Dùng cho meta, RSS, ảnh xem trước |
| slug | chuỗi không dấu | Có | Duy nhất trong cùng ngôn ngữ; không đổi sau khi đăng |
| lang | vi hoặc en | Có | Mặc định vi |
| type | article, note hoặc guide | Có | Hiển thị là Bài, Ghi chú, Hướng dẫn |
| date | ngày ISO | Có | Ngày đăng |
| updated | ngày ISO | Không | Hiện “Cập nhật lần cuối” |
| tags | danh sách chuỗi | Có, 1 đến 4 | Lấy từ danh sách tag chuẩn |
| draft | true hoặc false | Không, mặc định false | Nháp không xuất hiện trên site |
| series | chuỗi | Không | Ví dụ ml-den-agent |
| chapter | số nguyên 1–5 | Khi có series | Chương trong series |
| order | số nguyên | Khi có series | Thứ tự bài, Bài 0 là 0 |
| related | danh sách slug | Không | Bài hoặc dự án liên quan |
| translationOf | slug | Không | Trỏ sang bản ngôn ngữ kia |
| cover | đường dẫn ảnh | Không | Ghi đè ảnh xem trước tự sinh |

**Series:** khai báo trong config/series.ts gồm slug, tên, mô tả, danh sách 5 chương. Series đầu tiên là ml-den-agent, tên “Từ ML cơ bản đến AI Agent”.

**Frontmatter của dự án:** title, description, slug, lang, date, status (done, ongoing, archived), tags, links (repo, demo, paper; tùy chọn), featured, related, translationOf, draft. Thân bài theo 4 mục: Bài toán, Cách làm, Kết quả và giới hạn, Code và demo.

**Tag chuẩn** nằm trong config/tags.ts, có nhãn tiếng Việt và tiếng Anh; build cảnh báo khi gặp tag lạ.

**Quy ước biên tập:** bài loại article và guide kết thúc bằng mục “Giới hạn”; không kiểm tra tự động.

## Yêu cầu chức năng theo trang

Mọi trang đọc được đầy đủ khi tắt JavaScript; JavaScript chỉ thêm bộ lọc, nút chuyển theme và nút copy code. Giao diện xưng “mình”, gọi người đọc là “bạn”; menu dùng nhãn tiếng Việt.

**Trang chủ (/vi/)**

- Hai câu giới thiệu và tagline “Học CS và AI bằng cách tự làm, rồi viết lại cho rõ.”
- Khối series: tên, mô tả, tiến độ (số bài đã đăng), link vào trang series.
- 5 bài mới nhất: tiêu đề, loại, ngày, mô tả một dòng.
- Liên kết X, GitHub, email, RSS.

**Bài viết (/vi/writing/)**

- Mọi bài không phải nháp, mới nhất trước.
- Bộ lọc theo loại và chủ đề, giữ trên URL (ví dụ ?type=guide&tag=ml) để chia sẻ được; khi tắt JavaScript vẫn hiện toàn bộ danh sách.
- Không phân trang cho đến khi vượt 50 bài.

**Trang series (/vi/series/ml-den-agent/)**

- Mô tả series, rồi 5 chương; mỗi chương liệt kê bài theo order. Chương chưa có bài hiện “Sắp có”.

**Trang bài viết**

- Tiêu đề, ngày đăng, ngày cập nhật nếu có, thời gian đọc ước tính, loại, chủ đề.
- Với bài thuộc series: dòng “Series … · Chương N” ở đầu; link bài trước và bài sau ở cuối.
- Mục lục tự sinh từ heading cấp 2 và 3, chỉ hiện khi có từ 3 heading.
- Code tô màu lúc build, có nút copy và tên file tùy chọn; công thức bằng KaTeX lúc build.
- Thành phần MDX: Callout (ghi chú, cảnh báo), Figure (ảnh có chú thích), Cite (nguồn).
- Neo cho mọi heading; cuối bài có related, nút chia sẻ lên X, link bản dịch nếu có.

**Giới thiệu (/vi/about/)**

- Viết bằng MDX; link CV dạng PDF, GitHub, X, LinkedIn khi có, email.

**Dự án (tắt khi ra mắt):** thẻ dự án gồm tiêu đề, mô tả, trạng thái, chủ đề, link repo hoặc demo; trang chi tiết theo khung 4 mục và liệt kê bài có related trỏ đến dự án.

**Toàn site:** header với tên blog và menu Trang chủ, Bài viết, Giới thiệu (thêm Dự án khi bật cờ); footer với bản quyền, RSS, link repo nguồn; trang 404 tiếng Việt có link về Trang chủ và Bài viết.

## Song ngữ

Nội dung tiếng Việt và tiếng Anh là các file riêng, nối với nhau qua translationOf; site chỉ sinh trang /en cho bài thật sự có bản dịch.

1. File nằm ở content/posts/vi/ và content/posts/en/; slug hai bản có thể khác nhau.
2. Chuỗi giao diện (menu, nhãn ngày, “Cập nhật lần cuối”) nằm trong hai file từ điển vi.json và en.json, không viết cứng trong component.
3. Nút chuyển ngôn ngữ chỉ hiện trên trang có bản dịch và dẫn thẳng đến bản dịch đó, không về trang chủ ngôn ngữ kia.
4. Mỗi cặp bản dịch khai báo hreflang vi, en và x-default (trỏ về /vi) trong thẻ head và trong sitemap.
5. Danh sách /en/writing chỉ liệt kê bài tiếng Anh; không trộn hai ngôn ngữ trong một danh sách.
6. Định dạng ngày theo ngôn ngữ: “17 tháng 10, 2026” cho vi, “Oct 17, 2026” cho en.
7. Trong MVP, nhánh /en và nút chuyển ngôn ngữ tắt bằng một cờ cấu hình; bật cờ khi có bản About tiếng Anh.

## SEO và phân phối

Mọi trang có metadata đầy đủ để hiện đúng trên Google và hiện thẻ lớn khi chia sẻ lên X.

- **Thẻ meta:** title theo mẫu “Tiêu đề bài · Tên blog”, description từ frontmatter, canonical URL tuyệt đối theo cấu hình siteUrl, html lang đúng ngôn ngữ.
- **Ảnh xem trước 1200×630:** sinh lúc build từ tiêu đề, loại, tên series nếu có; font hiển thị đủ dấu tiếng Việt; cover trong frontmatter ghi đè.
- **Thẻ cho X:** twitter:card là summary\_large\_image, twitter:creator là tài khoản X của bạn.
- **Dữ liệu cấu trúc:** JSON-LD BlogPosting cho bài viết, Person cho Giới thiệu.
- **RSS:** mỗi ngôn ngữ một feed, toàn văn, 20 bài mới nhất; link feed trong head mọi trang.
- **Sitemap, robots.txt:** sinh lúc build, bỏ nháp và 404.
- **Analytics:** Cloudflare Web Analytics, miễn phí, chạy bằng một đoạn JavaScript nhỏ, không cần đổi DNS hay dùng proxy của Cloudflare ([Cloudflare Docs](https://developers.cloudflare.com/web-analytics/llms-full.txt)); chỉ xem lượt xem trang và nguồn giới thiệu.
- **Google Search Console:** xác minh site sau ngày ra mắt và gửi sitemap.

## Kiến trúc và stack

Site là bản xuất tĩnh của Next.js, build bằng GitHub Actions và phục vụ bởi GitHub Pages; không có server, database hay đăng nhập riêng.

&#91;embedded content: luồng đăng bài · 2 cách viết, 1 đường deploy\]

Dù viết bằng Pages CMS hay VS Code, mọi thay đổi đều thành commit trong repo; chỉ bản build thành công mới lên site.

| Lớp | Lựa chọn chốt | Ghi chú |
| --- | --- | --- |
| Framework | Next.js App Router, TypeScript, output: "export", trailingSlash: true, images.unoptimized: true | Không dùng API route, middleware, ISR |
| Lớp nội dung | Velite, schema Zod | Nội dung chỉ là MDX và frontmatter chuẩn để đổi sang Content Collections được nếu cần |
| MDX | remark-gfm, remark-math, rehype-katex, rehype-slug, rehype-autolink-headings, rehype-pretty-code (Shiki) | Xử lý hết lúc build |
| Giao diện | Tailwind CSS, @tailwindcss/typography; shadcn/ui chỉ khi cần |  |
| Theme | next-themes | Theo hệ thống, có nút chuyển |
| Ảnh xem trước | Script sinh PNG lúc build bằng Satori | Lưu vào thư mục xuất |
| Hosting | GitHub Pages, user site tên-bạn.github.io | Repo công khai, gói GitHub Free |
| Deploy | GitHub Actions: workflow chính thức cho Pages (upload-pages-artifact, deploy-pages) | Chạy khi có commit vào main |
| Quản lý nội dung | Pages CMS bản online | Xem mục Trang quản lý nội dung |
| Analytics | Cloudflare Web Analytics | Không cookie, không banner đồng ý |

**Về Velite:** Contentlayer đã ngừng bảo trì; Velite là lựa chọn thay thế phổ biến, nhưng có nguồn ghi nhận repo ít hoạt động từ giữa 2025 ([libraries.io](https://libraries.io/npm/@contentmap%2Funified)), dù vẫn có bản phát hành v0.4.0 tháng 6/2026 ([dev.co](https://dev.co/cms/open-source/velite)). Kiểm tra lại tình trạng repo ở M0; nếu đáng lo, dùng Content Collections mà không phải sửa nội dung.

## Trang quản lý nội dung (Pages CMS)

Pages CMS là trang quản trị: đăng nhập bằng GitHub tại bản online, viết và sửa bài qua form, bấm lưu thì nội dung được commit vào repo và site tự build lại ([Pages CMS](https://pagescms.org)).

**Cấu hình .pages.yml ở gốc repo:**

| Mục trong CMS | Thư mục | Trường hiện trên form |
| --- | --- | --- |
| Bài viết (VI) | content/posts/vi | title, description, slug, type, date, updated, tags, series, chapter, order, related, draft, cover, body |
| Bài viết (EN) | content/posts/en | Như trên, thêm translationOf; ẩn cho đến khi bật cờ english |
| Dự án | content/projects/vi | title, description, slug, date, status, tags, links, featured, related, draft, body |
| Giới thiệu | content/pages/about.vi.mdx | body |
| Ảnh | public/images | Thư mục media cho ảnh tải lên |

**Quy tắc:**

1. Trường type, tags, series dùng danh sách chọn có sẵn khớp với schema, để form không tạo giá trị lạ.
2. Thân bài sửa bằng trình soạn thảo markdown thô, không dùng chế độ rich text, để không làm hỏng component MDX như Callout.
3. Bài mới tạo từ CMS có draft: true mặc định; bỏ chọn Nháp là thao tác đăng bài.
4. Cài GitHub App của Pages CMS chỉ cho đúng repo của blog, không cấp quyền toàn tài khoản.
5. Lưu trong CMS là commit thẳng vào main; nếu schema sai, build thất bại, site giữ bản cũ và lỗi hiện trong tab Actions của repo.

**Hai cách viết song song:** CMS cho việc viết và sửa nhanh trên trình duyệt hoặc điện thoại; VS Code cho bài có nhiều code. Cả hai cùng sửa một bộ file MDX.

## Thiết kế giao diện

Giao diện tối giản, lấy chữ làm trung tâm: một cột nội dung, ít màu, không animation trang trí.

- **Font:** một font sans có đủ bộ ký tự tiếng Việt cho chữ thường, ví dụ Be Vietnam Pro hoặc Inter; một font mono cho code, ví dụ JetBrains Mono. Tự host font, chỉ tải subset latin và vietnamese, dùng font-display: swap.
- **Cỡ chữ và dòng:** thân bài 17–18 px, line-height khoảng 1.7 vì dấu tiếng Việt cần khoảng thở; độ rộng cột tối đa khoảng 70 ký tự.
- **Màu:** một màu nhấn duy nhất cho liên kết và trạng thái; nền trắng ngà ở chế độ sáng, xám đậm ở chế độ tối; theme code có bản sáng và tối.
- **Dark mode:** mặc định theo hệ thống, có nút chuyển, nhớ lựa chọn của người đọc, không nhấp nháy khi tải trang.
- **Responsive:** đọc tốt từ 360 px trở lên; bảng và khối code cuộn ngang trong khung, không làm vỡ trang.
- **Ảnh:** có alt bắt buộc, có kích thước khai báo để trang không nhảy khi tải.

## Yêu cầu phi chức năng

Các ngưỡng dưới đây là tiêu chí nghiệm thu, đo trên bản production ở chế độ mobile.

| Hạng mục | Ngưỡng | Cách đo |
| --- | --- | --- |
| Lighthouse Performance | Từ 95 trở lên | PageSpeed Insights trên Home và một bài dài |
| Lighthouse Accessibility, SEO, Best Practices | Từ 95 trở lên | Như trên |
| Largest Contentful Paint | Dưới 2,5 giây | PageSpeed Insights |
| JavaScript tải về trang bài viết | Dưới 100 KB nén | Tab Network của trình duyệt |
| Thời gian build | Dưới 3 phút với 50 bài | Log GitHub Actions |
| Tương phản chữ | Đạt WCAG AA | Lighthouse, kiểm tra cả hai theme |
| Chi phí vận hành | 0 đồng | Dùng github.io, Pages CMS và Cloudflare Web Analytics bản miễn phí |
| Thời gian bảo trì | Tối đa vài giờ mỗi tháng, không tính viết bài | Tự ghi lại |

Điều hướng được bằng bàn phím, có focus hiển thị rõ, và có liên kết “Bỏ qua đến nội dung”.

## Cấu trúc repo và quy trình publish

Repo công khai tên tên-bạn.github.io chứa cả code và nội dung; nhánh main luôn deploy được.

```text
.
├── .github/workflows/deploy.yml   # build và deploy lên GitHub Pages khi push vào main
├── .github/workflows/check.yml    # kiểm tra kiểu, lint, build, link hỏng cho mỗi pull request
├── .pages.yml                     # cấu hình Pages CMS
├── app/[lang]/                    # page, writing, series, tags, about, projects
├── components/                    # header, footer, thẻ bài, Callout, Figure, Cite
├── content/
│   ├── posts/vi/                  # bài tiếng Việt (.mdx)
│   ├── posts/en/                  # bài tiếng Anh, trống khi ra mắt
│   ├── projects/vi/
│   └── pages/                     # about.vi.mdx, about.en.mdx
├── public/                        # images/, cv.pdf, font, trang chuyển hướng gốc
├── i18n/                          # vi.json, en.json
├── config/                        # site.ts (siteUrl, tên, link, cờ projects và english), tags.ts, series.ts
├── scripts/                       # sinh ảnh xem trước, RSS, sitemap
└── velite.config.ts
```

**Đăng bài qua Pages CMS:**

1. Tạo bài mới trong mục Bài viết (VI); bài mặc định là nháp.
2. Viết, lưu nhiều lần; mỗi lần lưu là một commit, site build lại nhưng bài nháp chưa hiện.
3. Xem thử trên máy bằng lệnh dev nếu bài có nhiều code hoặc công thức.
4. Bỏ chọn Nháp, lưu; chờ GitHub Actions xong (thường vài phút) rồi mở bài trên site để kiểm tra mobile và dark mode.
5. Đăng thread trên X cùng ngày.

**Đăng bài từ máy:** tạo nhánh, viết MDX, mở pull request để check.yml chạy, merge vào main.

**Checklist trước khi bỏ chọn Nháp:**

- [ ] Có description và 1 đến 4 tag chuẩn; series, chapter, order đúng nếu thuộc series.
- [ ] Code trong bài chạy được hoặc có link repo.
- [ ] Nguồn được dẫn cho nhận định quan trọng.
- [ ] Có mục Giới hạn với bài loại article và guide.
- [ ] Ảnh có alt; ảnh xem trước hiển thị đúng dấu.

## Milestones và tiêu chí nghiệm thu

Bốn mốc theo lịch trong Proposal; một mốc chỉ đạt khi mọi ô được tick. Trễ mốc thì giảm phạm vi, không dời ngày ra mắt.

**M0 · Khởi tạo, hạn Oct 25, 2026**

- [ ] Chọn username hoặc tạo organization GitHub; tạo repo tên-bạn.github.io công khai.
- [ ] Next.js, Velite, Tailwind chạy; schema posts và projects kiểm tra được.
- [ ] deploy.yml đưa được một trang thử lên github.io.
- [ ] Một bài mẫu render đúng code, công thức, bảng, Callout.

**M1 · Ra mắt, Nov 17, 2026**

- [ ] Trang chủ, Bài viết, Giới thiệu, trang series chạy trên github.io qua HTTPS.
- [ ] Pages CMS kết nối repo; tạo, sửa, đăng, ẩn một bài thử thành công.
- [ ] Bài 0 và bài 1 đã đăng; bản nháp bài 2 có trong repo.
- [ ] RSS, sitemap, robots.txt, ảnh xem trước, thẻ X, analytics hoạt động.
- [ ] Dark mode, trang 404, đạt các ngưỡng phi chức năng.
- [ ] Link site có trong bio X, GitHub profile, CV.

**M2 · Vào nhịp, Dec 15, 2026**

- [ ] Bài 2 và bài 3 đăng đúng lịch, mỗi bài có thread trên X.
- [ ] Bộ lọc, trang chủ đề, mục lục, bài trước và sau trong series hoạt động.
- [ ] Ba người đọc thử đã góp ý; lỗi lớn đã sửa.
- [ ] Đã xác minh Google Search Console và gửi sitemap.

**M3 · Tổng kết 90 ngày, Jan 17, 2027**

- [ ] Note ngày 29/12/2026 và bài 4 ngày 12/1/2027 đã đăng.
- [ ] Trang Giới thiệu tiếng Anh xong; bật cờ english.
- [ ] Viết một ghi chú ngắn tổng kết: nhịp có bền không, bài nào được đọc nhiều, ưu tiên 90 ngày tiếp theo.

## Quyết định đã chốt

Không còn câu hỏi mở chặn việc khởi tạo; chỉ còn tên GitHub cần bạn chọn ở M0.

| Hạng mục | Quyết định |
| --- | --- |
| Tên miền | tên-bạn.github.io, miễn phí; tên miền riêng có thể gắn sau |
| Hosting và deploy | GitHub Pages qua GitHub Actions, repo công khai |
| Quản lý nội dung | Pages CMS bản online |
| Analytics | Cloudflare Web Analytics |
| Xưng hô | Mình và bạn |
| Kênh chia sẻ | X; LinkedIn sau mốc M2 |
| Nội dung đầu tiên | Series “Từ ML cơ bản đến AI Agent”, bài 0 và bài 1 khi ra mắt |
| Nhịp đăng | Một bài hoặc note mỗi hai tuần |
| Ngày ra mắt | 17/11/2026 |
| Việc còn lại | Chọn username hoặc tên organization GitHub làm tên blog |
