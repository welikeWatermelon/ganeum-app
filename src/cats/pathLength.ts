const STEPS = 8;

/**
 * SVG 선의 길이. 선이 점수만큼 그려지게 하려면 전체 길이를 알아야 한다.
 * 그림 파일을 디자인팀이 준 그대로 쓰려고 미리 계산해 넣지 않고 여기서 잰다. 파일에 쓰인 M, L, C, Z(모두 절대 좌표)만 안다.
 */
export function pathLength(d: string): number {
  let length = 0;
  let [x, y, startX, startY] = [0, 0, 0, 0];
  const lineTo = (nx: number, ny: number) => {
    length += Math.hypot(nx - x, ny - y);
    [x, y] = [nx, ny];
  };
  for (const [, command, rest] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    if (command === 'M') [x, y, startX, startY] = [n[0], n[1], n[0], n[1]];
    if (command === 'Z') lineTo(startX, startY);
    if (command === 'L') for (let i = 0; i < n.length; i += 2) lineTo(n[i], n[i + 1]);
    if (command === 'C') {
      for (let i = 0; i < n.length; i += 6) {
        const [x0, y0] = [x, y];
        const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6);
        for (let step = 1; step <= STEPS; step++) {
          const t = step / STEPS;
          const u = 1 - t;
          const at = (a: number, b: number, c: number, e: number) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e;
          lineTo(at(x0, x1, x2, x3), at(y0, y1, y2, y3));
        }
      }
    }
  }
  return length;
}
