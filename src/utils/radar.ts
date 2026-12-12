/** Corner of a radar chart: axis 0 points up, the rest follow clockwise. */
export function radarPoint(axis: number, axes: number, share: number, cx: number, cy: number, radius: number): [number, number] {
  const angle = (axis / axes) * Math.PI * 2 - Math.PI / 2;
  return [cx + Math.cos(angle) * radius * share, cy + Math.sin(angle) * radius * share];
}
