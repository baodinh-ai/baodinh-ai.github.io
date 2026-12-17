/**
 * Tham số tĩnh cho output: 'export'.
 *
 * Next gọi generateStaticParams của trang con một lần cho mỗi tham số của trang cha và báo lỗi
 * nếu một lần gọi trả về mảng rỗng — nên khi bật nhánh /en mà chưa có bài tiếng Anh, build sẽ hỏng.
 * Vì vậy layout [lang] không sinh tham số; mỗi trang tự trả về đủ cặp { lang, ... } cho mọi ngôn ngữ
 * ("bottom-up"), và trang chi tiết chỉ được bật khi có ít nhất một mục để build (xem next.config.ts).
 */
import { defaultLang } from '@/config/site'

/** Trang danh sách chỉ sinh cho ngôn ngữ mặc định; URL /vi/ cũ được postbuild chuyển hướng sang /en/. */
export function langParams() {
  return [{ lang: defaultLang }]
}
