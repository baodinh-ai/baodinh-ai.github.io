/**
 * Cấu hình chung của site. Sửa các giá trị đánh dấu "TODO" trước khi ra mắt.
 *
 * - siteUrl và repoUrl được GitHub Actions tự điền khi deploy (biến môi trường
 *   SITE_URL và GITHUB_REPOSITORY), nên thường không cần sửa ở đây.
 * - Liên kết mạng xã hội để trống thì không hiện trên site.
 */

export type Lang = 'vi' | 'en'

/** Tên miền chính dùng khi build cục bộ và kiểm tra pull request. */
const fallbackSiteUrl = 'https://baodinhai.cv'

function normalizeUrl(url: string) {
  return url.replace(/\/+$/, '')
}

export const siteConfig = {
  /** Tên blog: hiện ở header, title, ảnh xem trước. TODO: đổi thành tên bạn chọn ở M0. */
  name: 'Bao Dinh',
  /** Tên tác giả: dùng cho JSON-LD, RSS, bản quyền. TODO: viết đúng dấu tên của bạn. */
  author: 'Bao Dinh',
  /** Khi deploy, SITE_URL lấy từ cấu hình GitHub Pages. */
  siteUrl: normalizeUrl(process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || fallbackSiteUrl),
  /** Repo nguồn, hiện ở footer. CI tự đặt GITHUB_REPOSITORY (baodinh-ai/baodinh-ai.github.io). */
  repoUrl: `https://github.com/${process.env.GITHUB_REPOSITORY || 'baodinh-ai/baodinh-ai.github.io'}`,
  links: {
    /** Tên tài khoản X, không có @. Dùng cho twitter:creator và nút chia sẻ. TODO */
    x: 'baodinh_ai',
    /** Tên tài khoản GitHub. TODO */
    github: 'Johnlrr',
    /** Địa chỉ email công khai để liên hệ. TODO */
    email: 'dinhbaolrr123@gmail.com',
    /** URL hồ sơ LinkedIn đầy đủ, để trống nếu chưa có. */
    linkedin: 'https://www.linkedin.com/in/dbbao05/',
  },
  /** Cờ bật/tắt tính năng (SPEC: "Code sẵn cho trang Dự án và nhánh /en, tắt bằng cờ cấu hình"). */
  flags: {
    /** Bật trang /en/projects và mục Projects trên menu. */
    projects: true,
    /** Bật nhánh /en (mặc định của site) và mục Bài viết (EN) trong Pages CMS. */
    english: true,
  },
  /**
   * Token Cloudflare Web Analytics (không phải bí mật, nằm công khai trong HTML).
   * Lấy ở Cloudflare dashboard → Web Analytics → Add a site → chọn "manual install".
   * Có thể đặt bằng biến CF_BEACON_TOKEN trong GitHub Actions thay vì sửa ở đây.
   */
  cloudflareBeaconToken: process.env.CF_BEACON_TOKEN || '',
  /**
   * Mã xác minh Google Search Console (phương thức "Thẻ HTML": chỉ phần content="..."), tùy chọn.
   * Đặt bằng biến GOOGLE_SITE_VERIFICATION trong GitHub Actions hoặc điền thẳng vào đây.
   */
  googleSiteVerification: process.env.GOOGLE_SITE_VERIFICATION || '',
  /** Số bài trên trang chủ và trong RSS. */
  homePostCount: 5,
  rssPostCount: 20,
} as const

/**
 * Ngôn ngữ của site: giao diện, trang chủ, danh sách bài, chủ đề, series, About đều ở /en/.
 * Bài tiếng Việt vẫn nằm ở /vi/writing/<slug>/ (giữ link cũ) và được liệt kê trên các trang /en/.
 */
export const defaultLang: Lang = 'en'

/** Các ngôn ngữ đang được sinh trang, theo cờ english. */
export const enabledLangs: Lang[] = siteConfig.flags.english ? ['en', 'vi'] : ['vi']

export function isLang(value: string): value is Lang {
  return (enabledLangs as string[]).includes(value)
}
