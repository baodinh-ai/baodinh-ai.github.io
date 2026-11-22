# Proposal (bản chốt) — Blog cá nhân về CS & AI (Việt trước, Anh sau)

Oct 17, 2026 · @Bao Dinh

## Các quyết định đã chốt

Blog chia sẻ kiến thức CS và AI bằng tiếng Việt, ra mắt Nov 17, 2026 trên GitHub Pages miễn phí, bắt đầu bằng mục Bài viết với series dạy học từ ML cơ bản đến AI Agent.

| Hạng mục | Quyết định |
| --- | --- |
| Chủ đề | CS và AI nói chung; trọng tâm đầu tiên là series dạy học từ ML cơ bản đến AI Agent |
| Ngôn ngữ | Tiếng Việt trước; tiếng Anh thêm sau, dịch có chọn lọc |
| Xưng hô | Mình và bạn |
| Trang khi ra mắt | Trang chủ, Bài viết, Giới thiệu; Dự án mở khi có case study đầu tiên |
| Tên miền | tên-bạn.github.io trên GitHub Pages, miễn phí; tên lấy theo username hoặc tên organization GitHub |
| Quản lý nội dung | Pages CMS: giao diện web để viết, sửa, đăng bài, lưu thẳng vào repo GitHub, miễn phí |
| Kênh chia sẻ | X trước; LinkedIn thêm sau |
| Nhịp đăng | Một bài hoặc note mỗi hai tuần |
| Ngày ra mắt | 17/11/2026, một tháng từ khi bắt đầu |
| Kỹ thuật | Next.js xuất tĩnh, MDX, không server, không database |

Chi tiết kỹ thuật nằm trong tài liệu SPEC đi kèm.

## Định vị và giọng văn

Blog là nơi mình học CS và AI bằng cách tự làm, rồi giảng lại cho rõ, có code và có kiểm chứng. Mình không cạnh tranh về uy tín với những người đi trước như Chip Huyen; mình viết từ vị thế người vừa đi qua chỗ khó, nên giải thích được những điểm người lâu năm đã quên là từng khó.

**Tagline:** Học CS và AI bằng cách tự làm, rồi viết lại cho rõ.

**Người đọc ưu tiên:** sinh viên CS/AI Việt Nam và người tự học. Giáo sư, nhà tuyển dụng vẫn đọc được qua bằng chứng nằm sẵn trong bài.

**Giọng văn:**

- Xưng mình, gọi người đọc là bạn.
- Mỗi bài có ít nhất một bằng chứng: code chạy được, một thí nghiệm nhỏ, hoặc nguồn dẫn rõ ràng.
- Bài dài kết thúc bằng mục Giới hạn: điều mình chưa chắc, điều bài chưa đề cập.
- Thuật ngữ giữ tiếng Anh khi đó là cách người trong ngành dùng, giải thích tiếng Việt ở lần đầu xuất hiện, ví dụ gradient descent (hạ gradient).

## Nội dung: bắt đầu từ Bài viết

Mục Bài viết đi trước với một series dạy học có thứ tự sẵn, để mỗi kỳ đăng không phải nghĩ lại “viết gì”: bài tiếp theo luôn là chương kế tiếp.

**Series “Từ ML cơ bản đến AI Agent”** gồm 5 chương, đi từ nền tảng lên dần:

1. Nền tảng ML: học từ dữ liệu, hồi quy tuyến tính, gradient descent, đánh giá mô hình, phân loại.
2. Deep learning: mạng nơ-ron, backpropagation, mẹo huấn luyện, CNN.
3. Biểu diễn ngôn ngữ: embedding, attention, Transformer.
4. LLM: pretraining, fine-tuning, prompting, RAG và truy hồi.
5. AI Agent: tool use, lập kế hoạch, bộ nhớ, đánh giá agent.

Số bài mỗi chương không cố định; chương nào cần thì chia thành nhiều bài.

**Các bài đầu tiên.** Bài 0 chỉ cần viết lộ trình, không cần code, nên là điểm vào dễ nhất khi bạn chưa sẵn sàng. Từ bài 1 trở đi là nội dung nền tảng bạn đã nắm vững.

| Ngày đăng | Bài | Loại |
| --- | --- | --- |
| 17/11/2026 | Bài 0: Lộ trình series, ai nên đọc, cần biết gì trước | Bài |
| 17/11/2026 | Bài 1: Machine learning là gì, qua ví dụ hồi quy tuyến tính viết bằng NumPy | Hướng dẫn |
| 01/12/2026 | Bài 2: Tự cài đặt gradient descent từ đầu | Hướng dẫn |
| 15/12/2026 | Bài 3: Đánh giá mô hình: chia train/test, overfitting, các metric cơ bản | Hướng dẫn |
| 29/12/2026 | Một note ngắn tự chọn, ví dụ ghi chú về một paper | Ghi chú |
| 12/01/2027 | Bài 4: Hồi quy logistic và bài toán phân loại | Hướng dẫn |

**Mẹo giữ nhịp:** khi ra mắt, có sẵn bản nháp bài 2. Luôn đi trước một bài giúp một tuần bận không làm vỡ lịch.

**Projects và Tools:** chưa có trang riêng khi ra mắt. Trang Dự án mở khi bạn viết xong case study đầu tiên; Tools mở khi có một demo gắn với một bài trong series.

## Cấu trúc website khi ra mắt

Ra mắt với ba trang dưới /vi: Trang chủ, Bài viết, Giới thiệu. Menu dùng nhãn tiếng Việt; đường dẫn giữ tiếng Anh không dấu để ổn định khi thêm /en.

- **Trang chủ:** hai câu giới thiệu, tagline, 5 bài mới nhất, liên kết tới series.
- **Bài viết:** mọi bài, lọc theo loại (Bài, Ghi chú, Hướng dẫn) và chủ đề; trang riêng cho series liệt kê bài theo chương.
- **Giới thiệu:** bạn là ai, quan tâm gì, CV, GitHub, X, email.
- **Dự án:** đã có sẵn trong code nhưng ẩn, bật khi có case study đầu tiên.

&#91;embedded content: cấu trúc site · 3 trang khi ra mắt\]

Nét đứt là phần đã chừa chỗ trong code nhưng chưa bật khi ra mắt.

## Lộ trình 90 ngày

Bắt đầu thứ Hai 19/10/2026, ra mắt 17/11/2026, kết thúc giai đoạn đầu 17/1/2027.

&#91;embedded content: lộ trình 90 ngày · 19/10/2026 – 17/1/2027\]

Nếu trễ mốc, giảm phạm vi của giai đoạn đó thay vì dời ngày: ví dụ ra mắt với một bài thay vì hai. Ngày 17/1/2027 tổng kết xem nhịp có bền không và chọn ưu tiên cho 90 ngày tiếp theo.

## Tên miền và hosting miễn phí

Dùng GitHub Pages với địa chỉ tên-bạn.github.io: miễn phí, tự chọn được tên, và gắn với tài khoản GitHub nên bền lâu như chính tài khoản đó.

- **Chọn tên:** địa chỉ lấy theo username GitHub, mỗi tài khoản có đúng một site dạng này ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Nếu username hiện tại chưa hợp làm thương hiệu, tạo một organization GitHub miễn phí đặt đúng tên bạn muốn, khi đó địa chỉ là tên-org.github.io.
- **Điều kiện miễn phí:** repo phải công khai khi dùng gói GitHub Free ([GitHub Docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)). Repo công khai cũng là một bằng chứng năng lực.
- **Giới hạn:** site tối đa 1 GB, băng thông mềm 100 GB mỗi tháng; build bằng GitHub Actions tự viết thì không bị giới hạn 10 lần build mỗi giờ ([GitHub Docs](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Với blog chủ yếu là chữ, các mức này dư nhiều.
- **Về lâu dài:** GitHub Pages hỗ trợ gắn tên miền riêng bất kỳ lúc nào, ví dụ tên-bạn.com ([GitHub Docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)). Tên miền riêng tốn phí hằng năm nên để sau; nếu định đổi, nên đổi trong năm đầu khi còn ít link trỏ về.

Đánh đổi chấp nhận được: GitHub Pages không có chuyển hướng phía server và không có bản xem thử cho mỗi pull request. SPEC xử lý hai điểm này bằng trang chuyển hướng tĩnh và xem trước trên máy.

Không chọn các dịch vụ subdomain miễn phí do cộng đồng vận hành, vì không có cam kết duy trì lâu dài.

## Trang quản lý nội dung

Dùng Pages CMS: một giao diện web để viết, sửa, đăng và ẩn bài, lưu thẳng vào repo GitHub, nên site vẫn không cần server hay database.

- **Vì sao chọn:** miễn phí, mã nguồn mở MIT, đăng nhập bằng tài khoản GitHub và dùng bản online được ngay ([Pages CMS](https://pagescms.org)). Chỉ cần thêm một file cấu hình .pages.yml mô tả các loại nội dung ([GitHub](https://github.com/pages-cms/pages-cms)).
- **Cách hoạt động:** bạn sửa bài trong giao diện web, bấm lưu, Pages CMS tạo commit vào repo; GitHub Actions build lại và site cập nhật sau vài phút.
- **Viết nháp:** mỗi bài có ô Nháp. Bài đang là nháp được lưu trong repo nhưng không xuất hiện trên site cho đến khi bỏ chọn.
- **Viết bằng máy vẫn được:** CMS chỉ là một cách sửa file MDX; bạn vẫn có thể viết trong VS Code và đẩy lên GitHub như bình thường.

Không tự xây trang admin trong site, vì việc đó cần đăng nhập, server và lưu trữ riêng, trái với nguyên tắc site tĩnh và tốn công bảo trì.

## Phân phối

X là kênh chia sẻ chính; LinkedIn thêm sau khi nhịp đăng đã ổn định.

- **Trên X:** mỗi bài một thread ngắn gồm vấn đề bài giải quyết, một hình hoặc đoạn code nổi bật, và link bài. Đăng cùng ngày bài lên site.
- **Liên kết ngược:** link site có trong bio X, GitHub profile, README các repo liên quan, CV và chữ ký email trước ngày ra mắt.
- **RSS:** có sẵn từ ngày đầu để người đọc theo dõi blog mà không phụ thuộc mạng xã hội.
- **LinkedIn:** bắt đầu đăng lại các bài khi đã có ít nhất 4 bài, tức sau mốc 15/12/2026.
- **Newsletter:** chưa làm trong 90 ngày đầu.

## Song ngữ

Viết tiếng Việt trước; cấu trúc /vi và /en dựng sẵn từ ngày đầu để không phải đổi đường dẫn về sau.

- Bản tiếng Anh đầu tiên là trang Giới thiệu, dự kiến trong tháng 1/2027, vì giáo sư và nhà tuyển dụng quốc tế đọc trang này trước.
- Bài viết chỉ dịch khi có giá trị lâu dài; bản tiếng Anh viết lại cho người đọc quốc tế, không dịch từng chữ.
- Nút chuyển ngôn ngữ chỉ hiện trên trang có bản dịch.

## Tiêu chí thành công và những điều không làm

Trong 90 ngày đầu, thành công là ra mắt đúng hạn và giữ được nhịp, không phải lượng truy cập.

- [ ] Site chạy trên github.io và quản lý được bằng Pages CMS trước 17/11/2026.
- [ ] Đăng đủ 6 nội dung theo lịch đến 12/1/2027, hoặc chủ động giảm nhịp có kế hoạch.
- [ ] Mỗi bài đều có thread trên X.
- [ ] Ít nhất một người ngoài bạn bè phản hồi hoặc dùng nội dung.
- [ ] Thời gian duy trì kỹ thuật dưới vài giờ mỗi tháng, không tính thời gian viết.

**Không làm:** không tạo trang Dự án và Tools khi chưa có nội dung; không tự xây server, database, đăng nhập; không viết chỉ để đủ số lượng; không đặt mục tiêu kiếm tiền; không dịch toàn bộ sang tiếng Anh; không sao chép cấu trúc hay giọng văn của Chip Huyen.
