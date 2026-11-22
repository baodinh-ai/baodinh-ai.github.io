/** Nút sao chép code (hành vi trong public/site.js: đọc chữ trong khối <pre> khi bấm). */
export function CopyButton({ label, doneLabel }: { label: string; doneLabel: string }) {
  return (
    <button type="button" className="copy-button js-only" data-copy-code data-label={label} data-label-done={doneLabel} aria-live="polite">
      {label}
    </button>
  )
}
