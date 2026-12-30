// Area-preserving squash around the contact point, with ballistic flights.
export function bounce(c: CanvasRenderingContext2D, t: number) {
  const r = 60,
    floor = 365,
    x = 400;
  let height = 0,
    scale = 1;
  for (const [start, end, peak, stretch] of [
    [0.58, 1.65, 224, 0.17],
    [1.81, 2.33, 56, 0.09],
    [2.43, 2.67, 12, 0.035],
  ]) {
    if (t >= start && t < end) {
      const u = (t - start) / (end - start);
      height = 4 * peak * u * (1 - u);
      scale += stretch * Math.pow(1 - 2 * u, 2);
    }
  }
  for (const [a, b, from, via, to] of [
    [0.2, 0.58, 1, 0.62, 1.17],
    [1.65, 1.81, 1.17, 0.55, 1.09],
    [2.33, 2.43, 1.09, 0.76, 1.035],
    [2.67, 2.83, 1.035, 0.91, 1],
  ]) {
    if (t >= a && t < b) {
      const u = (t - a) / (b - a),
        mid = a === 0.2 ? 0.75 : 0.4;
      scale =
        u < mid
          ? from + (via - from) * (0.5 - 0.5 * Math.cos((Math.PI * u) / mid))
          : via +
            (to - via) *
              (0.5 - 0.5 * Math.cos((Math.PI * (u - mid)) / (1 - mid)));
    }
  }
  c.fillStyle = '#152133';
  c.fillRect(0, 0, 800, 450);
  c.fillStyle = '#22354b';
  c.fillRect(0, floor, 800, 450 - floor);
  c.fillStyle = '#7c93a6';
  c.fillRect(70, floor - 1, 660, 1);
  c.fillStyle = 'rgba(0,0,0,' + (0.54 - (0.4 * height) / 224) + ')';
  c.beginPath();
  c.ellipse(x, floor, 83 - (49 * height) / 224, 9, 0, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.translate(x, floor - height - r * scale);
  c.scale(1 / scale, scale);
  const grad = c.createRadialGradient(-20, -26, 4, 0, 0, 62);
  grad.addColorStop(0, '#ffdf9b');
  grad.addColorStop(0.6, '#ff9643');
  grad.addColorStop(1, '#e84a21');
  c.fillStyle = grad;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
