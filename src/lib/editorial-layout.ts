export type EditorialSize = "large" | "small" | "third" | "half" | "full";

/**
 * Editorial row rhythm for the portfolio grid (6 columns on desktop):
 * [large + small], [third ×3], [small + large], repeat.
 * A short final row is evened out (1 item → full width, 2 → halves) so rows always fill.
 */
export function editorialLayout(count: number): EditorialSize[] {
  const rows: EditorialSize[][] = [["large", "small"], ["third", "third", "third"], ["small", "large"]];
  const out: EditorialSize[] = [];
  let r = 0;
  while (out.length < count) {
    const row = rows[r % rows.length];
    const remaining = count - out.length;
    if (remaining < row.length) out.push(...(remaining === 1 ? (["full"] as EditorialSize[]) : (Array(remaining).fill("half") as EditorialSize[])));
    else out.push(...row);
    r++;
  }
  return out.slice(0, count);
}
