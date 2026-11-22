/**
 * Nút đổi sáng/tối (hành vi nằm trong public/site.js). Biểu tượng chọn bằng CSS theo class .dark
 * trên <html>, nên HTML tĩnh luôn đúng và không nhấp nháy. Ẩn khi tắt JavaScript (.js-only).
 */
export function ThemeToggle({ label }: { label: string }) {
  return (
    <button type="button" className="theme-toggle js-only" data-theme-toggle aria-label={label} title={label}>
      <svg className="icon-moon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
      <svg className="icon-sun" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  )
}
