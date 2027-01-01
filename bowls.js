// A bowl with as much osh in it as there is left, drawn as the app draws it (BowlPicture.swift).
const inner = [[20, 76], [28, 86], [45, 94], [70, 102.5], [100, 110], [130, 115], [160, 118], [190, 118.5], [220, 117.5], [250, 112], [270, 106], [286, 99], [295, 89]];
const outer = [[304, 84], [301, 101], [293, 111], [280, 126.5], [260, 145], [240, 158], [220, 167], [206, 174], [202, 181], [185, 188], [160, 190.5], [135, 189.5], [110, 184], [95, 176], [91, 168], [79, 163], [60, 150], [45, 134], [30, 111], [20, 92], [12, 76]];
const dome = [[28, 84], [34, 67], [45, 59], [56, 50], [70, 37], [85, 33], [100, 25], [116, 21], [128, 23], [140, 15], [158, 14], [172, 20], [184, 20], [200, 25], [215, 31], [230, 39], [245, 45], [256, 51], [264, 65], [275, 73], [285, 90], [287, 99], [250, 120], [190, 126], [130, 124], [70, 110]];
const turn = 3.1 * Math.PI / 180;

/** A soft line through the middles of the sides. */
function soft(points) {
  const path = new Path2D(), n = points.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  path.moveTo(...mid(points[n - 1], points[0]));
  for (let i = 0; i < n; i++) path.quadraticCurveTo(...points[i], ...mid(points[i], points[(i + 1) % n]));
  path.closePath();
  return path;
}
const shell = soft([...inner, ...outer]);
const rim = new Path2D(), inside = new Path2D();
rim.ellipse(157.5, 80, 146, 41, turn, 0, 7); inside.ellipse(157.5 - Math.sin(turn) * 1.5, 81.5, 137.5, 37, turn, 0, 7);

export async function bowl(src) {
  const image = new Image(); image.src = src; await image.decode();
  return (canvas, level) => {
    const c = canvas.getContext("2d", { willReadFrequently: true }), k = canvas.width / 320;
    const shade = (colors, from, to) => { const g = c.createLinearGradient(0, from, 0, to); colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color)); c.fillStyle = g; };
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.scale(k, k);
    c.translate(158, 105); c.rotate(-turn); c.translate(-158, -105); // The bowl leans a little in the picture; here it stands straight.
    shade(["#F4F1EE", "#C9C6C8"], 38, 120); c.fill(rim);
    shade(["#0B1C4E", "#1B3F93", "#2C57B4"], 44, 120); c.fill(inside);
    if (level > .004) {
      const sx = .3 + .7 * level ** .8, sy = Math.min(1, .14 + .86 * level);
      const points = dome.map(([x, y]) => [158 + (x - 158) * sx, 119 + (y - 119) * sy]), heap = soft(points);
      c.save(); c.clip(inside); c.shadowColor = "#000B"; c.shadowBlur = 9 * k; c.shadowOffsetY = 3 * k; c.fillStyle = "#C98A2C"; c.fill(heap); c.restore();
      const edge = new Path2D(heap);
      if (level < .97) { // Grains make the edge, not a cut.
        const xs = points.map(p => p[0]), left = Math.min(...xs), wide = Math.max(...xs) - left, top = Math.min(...points.map(p => p[1])), n = Math.max(1, Math.floor(wide / 5));
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
        for (let i = 0; i <= n; i++) {
          const x = left + wide * i / n, s = 5.2 + 1.6 * Math.sin(i * 2.4);
          let y = top; while (y < 118 && !c.isPointInPath(heap, x, y)) y++;
          edge.moveTo(x + s, y + s * .3); edge.ellipse(x, y + s * .3, s, s * .85, 0, 0, 7);
        }
        c.restore();
      }
      c.save(); c.clip(edge); c.drawImage(image, 0, (1 - sy) * 62, 320, 210); c.restore();
    }
    c.save(); c.clip(shell); c.drawImage(image, 0, 0, 320, 210); c.restore();
  };
}
