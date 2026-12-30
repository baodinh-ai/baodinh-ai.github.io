/** Số La Mã cho chương: 8 → "VIII". Bài trong chương dùng số thường 1, 2, 3. */
export function roman(n: number): string {
  let rest = n
  let result = ''
  for (const [value, symbol] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as const) {
    while (rest >= value) {
      result += symbol
      rest -= value
    }
  }
  return result
}
