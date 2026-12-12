export const BAYER_4X4: readonly (readonly number[])[] = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function bayerThreshold(row: number, col: number): number {
  const rowArr = BAYER_4X4[row & 3];
  const rank = rowArr ? (rowArr[col & 3] ?? 0) : 0;
  return (rank + 0.5) / 16;
}
