/** Màu của từng chương, dùng chung cho gáy sách trên bàn, kệ sách và thẻ bài viết ([data-tone] trong globals.css). */
export type Tone = 'green' | 'leather' | 'blue' | 'slate'

const TONES: Tone[] = ['green', 'blue', 'leather', 'slate']

/** Bài không thuộc chương nào thì màu đá phiến. */
export function chapterTone(chapter?: number): Tone {
  return chapter ? TONES[(chapter - 1) % TONES.length] : 'slate'
}
