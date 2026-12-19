/**
 * Nút EN / VI trên header. Header nằm trong layout nên không biết trang đang xem có bản dịch hay không:
 * public/site.js đọc các thẻ <link rel="alternate" hreflang> trong <head>, điền link rồi mới hiện nút.
 * Trang không có bản dịch thì nút vẫn ẩn. Khi tắt JavaScript, link bản dịch trong trang bài vẫn còn.
 */
export function LangToggle({ label }: { label: string }) {
  return (
    <nav className="lang-toggle" data-lang-toggle aria-label={label} hidden>
      <a data-lang="en" hrefLang="en" lang="en">
        EN
      </a>
      <a data-lang="vi" hrefLang="vi" lang="vi">
        VI
      </a>
    </nav>
  )
}
