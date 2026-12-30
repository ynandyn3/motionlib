// Original didactic previews. Each recipe illustrates a visual cue, not the underlying production pipeline.
type C = CanvasRenderingContext2D;
// Test scenes separate chroma response, detection, halftone and spatial effects.
function chart(k: C, a: number) {
  const g = k.createLinearGradient(0, 0, W, 0);
  for (let j = 0; j <= 6; j++)
    g.addColorStop(j / 6, 'hsl(' + (j * 60 + sin(a) * 31) + ',83%,55%)');
  k.fillStyle = g;
  k.fillRect(0, 0, W, H);
  for (let j = 0; j < 12; j++) {
    const v = 22 * j;
    k.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
    k.fillRect(j * 40, 220, 40, 50);
  }
  for (let j = 0; j < 5; j++) {
    const x = 50 + j * 95,
      y = 108 + 32 * cos(a + j);
    const b = k.createRadialGradient(x - 13, y - 16, 3, x, y, 42);
    b.addColorStop(0, '#fff');
    b.addColorStop(0.33, 'hsl(' + (j * 70 + cos(a) * 36) + ',100%,66%)');
    b.addColorStop(1, '#15172a');
    k.fillStyle = b;
    k.beginPath();
    k.arc(x, y, 42, 0, Math.PI * 2);
    k.fill();
  }
}
function skyline(k: C, a: number) {
  k.fillStyle = '#102642';
  k.fillRect(-400, -400, 1280, 1070);
  disc(k, 336, 73, 44, '#ffd8a4');
  for (let j = 0; j < 3; j++) {
    for (let i = -6; i < 25; i++) {
      const x = i * 38 + sin(a) * (j + 1) * 44,
        h = 41 + noise(i * 6 + j) * 135 - j * 15;
      k.fillStyle = ['#456786', '#2d486c', '#15192e'][j];
      k.fillRect(x, H - h - 39 + j * 14, 36, h + 62);
      for (let w = 0; w < 4; w++)
        for (let l = 0; l < 10; l++)
          if (noise(w + i * 4 + j * 18 + l * 7) > 0.58) {
            k.fillStyle = j === 1 ? '#ffa865' : '#aed2de';
            k.fillRect(x + 5 + w * 7, H - h - 34 + j * 14 + l * 13, 3, 6);
          }
    }
  }
  k.fillStyle = '#071326';
  k.fillRect(-420, 228, 1320, 240);
  for (let n = 0; n < 12; n++) {
    const x = (n * 41 + sin(a) * 210 + 480) % 480;
    line(
      k,
      x,
      239 + (n % 4) * 7,
      x + 18,
      239 + (n % 4) * 7,
      n % 2 ? '#ff4b31' : '#fffbd0',
      2,
    );
  }
}
const { sin, cos, PI, abs, sqrt, floor, pow, atan2, min, max } = Math,
  tau = 2 * PI;
const W = 480,
  H = 270;
const noise = (i: number) => {
  const a = sin(i * 163.31 + 14) * 18364.28;
  return a - floor(a);
};
function disc(k: C, x: number, y: number, r: number, c: string) {
  k.fillStyle = c;
  k.beginPath();
  k.arc(x, y, r, 0, tau);
  k.fill();
}
function line(
  k: C,
  x: number,
  y: number,
  X: number,
  Y: number,
  c: string,
  n = 1,
) {
  k.strokeStyle = c;
  k.lineWidth = n;
  k.beginPath();
  k.moveTo(x, y);
  k.lineTo(X, Y);
  k.stroke();
}
function island(k: C, a: number, z: number, layers: number, sky = false) {
  const g = k.createLinearGradient(0, 0, 0, H);
  const bg = sky
    ? ['#151747', '#8c6dd4', '#f896b1']
    : ['#208eb1', '#ffcc93', '#ff7950'];
  g.addColorStop(0, bg[0]);
  g.addColorStop(0.51, bg[1]);
  g.addColorStop(1, bg[2]);
  k.fillStyle = g;
  k.fillRect(-500, -300, 1500, 1000);
  if (sky)
    for (let i = 1; i < 110; i++)
      disc(k, noise(i) * 480, noise(i + 88) * 140, noise(i + 34) * 1.3, '#fff');
  disc(
    k,
    283 + sin(a) * 16,
    95 + 18 * cos(a),
    51 * z,
    sky ? '#f9dcfa' : '#ff5523',
  );
  for (let i = 0; i < 9; i++) {
    const x = noise(i) * 490 + sin(a) * 30;
    k.fillStyle = '#fff5d680';
    k.fillRect(
      x,
      noise(i + 8) * 87 + 25,
      15 + noise(i + 6) * 80,
      1.5 + (i % 3),
    );
  }
  for (let j = 0; j < 3; j++) {
    k.fillStyle = ['#b46566', '#524875', '#123c59'][j];
    k.beginPath();
    k.moveTo(-500, 200);
    for (let x = -500; x <= 990; x += 3) {
      const u = x + layers * (j + 1) * 24 * sin(a);
      k.lineTo(
        x,
        114 +
          j * 21 +
          sin(u * 0.023 + j * 3) * 27 * z +
          cos(u * 0.005 + j) * 22 +
          sin(u * 0.056) * 7 +
          noise(x) * 3,
      );
    }
    k.lineTo(990, 215);
    k.closePath();
    k.fill();
  }
  const lake = k.createLinearGradient(0, 161, 0, H);
  lake.addColorStop(0, '#84d2ce');
  lake.addColorStop(0.85, '#0c547c');
  lake.addColorStop(1, '#0b3551');
  k.fillStyle = lake;
  k.fillRect(-500, 161, 1500, 500);
  for (let i = 0; i < 215; i++) {
    const y = noise(i + 137) * 112;
    const x = noise(i) * 520 - 20 + sin(a + 4 * i) * 9;
    k.fillStyle = abs(x - 280) < 42 + y * 0.35 ? '#ffe9aeaa' : '#f3fbff5a';
    k.fillRect(x, y + 161, 5 + noise(i + 94) * 28, 0.8 + y * 0.013);
  }
}
function boat(k: C, x: number, y: number, a: number, s = 1) {
  k.save();
  k.translate(x, y);
  k.scale(s, s);
  k.rotate(0.046 * sin(a * 2));
  k.fillStyle = '#101e39';
  k.fill(new Path2D('M-48 0L46 -3L33 9H-31Z'));
  line(k, 0, -82, 0, 3, '#2c2537', 2);
  k.fillStyle = '#fff8de';
  k.fill(new Path2D('M-4 -79L-5 -5L-44 -5Z'));
  k.fillStyle = '#f8562f';
  k.fill(new Path2D('M4 -65Q31 -33 38 -9L4 -6Z'));
  line(k, -26, 14, 28, 14, '#eee4bb', 1.5);
  line(k, -18, 18, 16, 18, '#fff7cc', 1);
  k.restore();
}
function head(k: C, a: number, mode: string) {
  k.fillStyle = mode === 'faceDepth' ? '#181a28' : '#d7a575';
  k.fillRect(0, 0, W, H);
  k.save();
  k.translate(240 + 16 * sin(a), 154);
  k.rotate(0.09 * cos(a));
  const skin =
    mode === 'faceDepth'
      ? '#c6c6c6'
      : mode === 'faceblend' && sin(a) > 0
        ? '#ad584b'
        : '#f3b78a';
  disc(k, 0, -12, 104, '#28243c');
  disc(k, 0, 170, 139, mode === 'faceDepth' ? '#666' : '#286f88');
  k.fillStyle = skin;
  k.beginPath();
  k.ellipse(0, -5, 75, 89, 0, 0, tau);
  k.fill();
  k.fillStyle = '#272337';
  k.fill(
    new Path2D(
      'M-76 -20Q-70 -126 21 -100Q75 -92 76 -37Q44 -58 16 -78Q-13 -45 -76 -20',
    ),
  );
  for (const x of [-32, 32]) {
    disc(k, x, 0, 10, 'white');
    disc(k, x + 3 * sin(a), 0, 6, '#272337');
    line(k, x - 11, -16, x + 11, -20, '#272337', 4);
    if (mode === 'makeup') disc(k, x, 18, 12, '#e0484e');
    if (mode === 'face') {
      disc(k, x, 0, 26, '#3d1954da');
      disc(k, x - 9, -8, 4, 'white');
      line(k, -9, -2, 9, -2, '#262138', 4);
    }
  }
  line(k, 1, 4, 6, 26, '#99615f', 3);
  k.strokeStyle = '#932833';
  k.lineWidth = 5;
  k.beginPath();
  k.arc(0, 30, 24, 0.87, 2.27);
  k.stroke();
  k.restore();
}
function walker(
  k: C,
  x: number,
  y: number,
  a: number,
  s: number,
  col: string,
  joints: boolean,
) {
  k.save();
  k.translate(x, y);
  k.scale(s, s);
  k.lineCap = 'round';
  disc(k, 5, -59, 11, col);
  line(k, 3, -43, -2, 0, col, 11);
  for (const dir of [-1, 1]) {
    const v = dir * sin(a),
      b = dir * cos(a),
      p = v * 27;
    for (const [u, w, r, l] of [
      [0, 0, p, 30],
      [p, 30, p - 19 + b * 18, 49 + b * 12],
      [0, -40, -p, -17],
      [-p, -17, 22 - p, -22 - v * 16],
    ]) {
      line(k, u, w, r, l, col, 7);
      if (joints) disc(k, r, l, 4, '#ff7349');
    }
  }
  k.restore();
}
function ball(k: C, a: number, mode: string) {
  const x = 240 + 24 * sin(a),
    y = 128 + 7 * cos(a),
    r = 89;
  k.fillStyle = '#12243b';
  k.fillRect(0, 0, W, H);
  const light = cos(a) * (mode === 'relight' ? 86 : mode === 'ao' ? 15 : 59);
  if (mode === 'ray' || mode === 'radiosity' || mode === 'ibl') {
    k.fillStyle = mode === 'ray' ? '#f48e58' : '#197593';
    k.fillRect(0, 0, 105, H);
    k.fillStyle = '#38507c';
    k.fillRect(375, 0, 105, H);
  }
  if (mode === 'bullet') {
    for (let i = 0; i < 28; i++)
      disc(
        k,
        240 + 207 * cos(a + (i * tau) / 28),
        135 + 98 * sin(a + (i * tau) / 28),
        3,
        '#ffa85a',
      );
  }
  k.fillStyle = '#080e1c';
  k.beginPath();
  k.ellipse(x - light * 0.75, 222, 113, 15, 0, 0, tau);
  k.fill();
  const g = k.createRadialGradient(
    x + light,
    y - 40,
    mode === 'phong' ? 6 : 1,
    x,
    y,
    97,
  );
  if (mode === 'ray') {
    for (let l = 0; l < 7; l++)
      line(k, 54, 28, 198, 70 + l * 23, '#ffecc566', 1.5);
  }
  if (mode === 'radiosity') {
    k.fillStyle = '#ff996655';
    k.fillRect(0, 0, 480, 270);
  }
  const gray = mode === 'ao' || mode === 'sculpt',
    red = mode === 'sss';
  g.addColorStop(0, '#fffbea');
  g.addColorStop(0.24, gray ? '#e4e4e4' : red ? '#ffc871' : '#83ede2');
  g.addColorStop(0.77, gray ? '#626262' : red ? '#da372f' : '#166794');
  g.addColorStop(1, gray ? '#202020' : red ? '#ffbe64' : '#382b63');
  k.fillStyle = g;
  k.beginPath();
  k.arc(x, y, r, 0, tau);
  k.fill();
  k.save();
  k.clip();
  if (
    [
      'wire',
      'wireoverlay',
      'sculpt',
      'texture',
      'normal3',
      'bump',
      'gouraud',
      'voxel',
    ].includes(mode)
  ) {
    if (mode === 'wire') {
      k.fillStyle = '#07182a';
      k.fillRect(0, 0, W, H);
    }
    for (let j = 0; j < 15; j++) {
      k.strokeStyle = mode === 'wire' ? '#52fadf' : '#182943aa';
      k.beginPath();
      k.ellipse(x, y, abs(sin(a + (j * PI) / 15)) * r, r, 0, 0, tau);
      k.stroke();
      const b = (j - 7) * 0.134;
      k.beginPath();
      k.ellipse(x, y + r * b, r * sqrt(1 - b * b), 10, 0, 0, tau);
      k.stroke();
    }
  }
  if (mode === 'wireoverlay') {
    k.lineWidth = 2;
    k.strokeStyle = '#ffea77';
    for (let j = 0; j < 10; j++)
      line(k, x - 95, y - 120 + j * 20, x + 95, y - 60 + j * 20, '#ffeda8');
  }
  if (mode === 'gouraud' || mode === 'voxel')
    for (let i = 0; i < 72; i++) {
      k.fillStyle = 'rgba(255,255,255,' + noise(i) * 0.29 + ')';
      const b = x - 95 + (i % 9) * 22,
        c = y - 90 + floor(i / 9) * 24;
      k.beginPath();
      k.moveTo(b, c);
      k.lineTo(b + 22, c);
      k.lineTo(b, c + 24);
      k.fill();
    }
  if (mode === 'bump' || mode === 'normal3')
    for (let i = 0; i < 130; i++) {
      const X = x - 88 + (i % 13) * 14,
        Y = y - 84 + floor(i / 13) * 17;
      disc(k, X, Y, 6, '#12233b88');
      disc(
        k,
        X + 2 * cos(a),
        Y - 2,
        5,
        mode === 'bump' ? '#eeeeff66' : '#cf86f9aa',
      );
    }
  if (['phong', 'ray', 'ibl', 'relight', 'radiosity', 'nerf'].includes(mode))
    disc(k, x + light, y - 40, 10, '#ffffffd9');
  k.restore();
}
function abstract(k: C, f: string, a: number, u: number, seed: number) {
  const is = (list: string) => list.split(' ').includes(f);
  k.fillStyle = '#0b1029';
  k.fillRect(0, 0, W, H);
  if (is('type neon wordart chrome grunge')) {
    const word = (
      {
        type: 'MOVE',
        neon: 'NEON',
        wordart: 'WAVE',
        chrome: 'METAL',
        grunge: 'GRIT',
      } as Record<string, string>
    )[f];
    k.font = '900 95px Helvetica, sans-serif';
    k.textAlign = 'center';
    for (let j = 0; j < word.length; j++) {
      const x = 240 + 84 * (j - (word.length - 1) / 2),
        y = 166 + sin(a - j) * 24;
      const g = k.createLinearGradient(0, y - 80, 0, y);
      ['#fbffff', '#219fc6', '#f4f3d6', '#151a51', '#fcb36e'].forEach((c, i) =>
        g.addColorStop(i / 4, c),
      );
      k.fillStyle =
        f === 'chrome' ? g : f === 'wordart' ? '#ffba55' : '#f9f6e3';
      if (f === 'neon') {
        k.shadowColor = '#e33bff';
        k.shadowBlur = 22;
        k.lineWidth = 3;
        k.strokeStyle = '#f7b8ff';
        k.strokeText(word[j], x, y);
        k.strokeText(word[j], x, y);
      } else {
        k.fillText(word[j], x, y);
      }
    }
    if (f === 'grunge')
      for (let j = 0; j < 1500; j++) {
        k.fillStyle = '#0b1029';
        k.fillRect(noise(j) * 480, noise(j + 22) * 270, 6, 2);
      }
  } else if (is('particles flames points splat crowd micro stars fur')) {
    for (let j = 0; j < (f === 'crowd' ? 95 : 900); j++) {
      const t = noise(j) * tau + a,
        r = pow(noise(j + 1), 0.6) * 112;
      let x = 240 + cos(t) * r * 1.75,
        y = 135 + sin(t) * r;
      if (f === 'points' || f === 'splat') {
        x = 240 + sin(t) * (85 + 27 * cos(6 * t + a)) + r * 0.3;
        y = 135 + cos(t * 2) * 66 + (r - 60) * 0.8;
      }
      if (f === 'crowd') {
        walker(
          k,
          (noise(j) * 480 + u * 480) % 480,
          40 + noise(j + 7) * 208,
          a * 6 + j,
          0.27,
          '#ffd586',
          false,
        );
        continue;
      }
      if (f === 'fur') {
        line(k, x, y, x + 8 * cos(t * 4), y + 24 + 5 * sin(a * 3), '#dca67ca1');
        continue;
      }
      if (f === 'stars') {
        line(k, x, y, x + 9 * cos(t), y + 10 * sin(t), '#f3dda1aa');
        continue;
      }
      if (f === 'flames') {
        y = 247 - r * 1.88;
        x = 240 + (114 - r) * cos(t) * 0.72 + sin(t * 2) * 23;
      }
      disc(
        k,
        x,
        y,
        f === 'splat' ? 9 : f === 'micro' ? 4 : 1.5,
        'hsla(' +
          ((f === 'flames' ? 5 : seed) + 40 * noise(j + 1)) +
          ',95%,66%,' +
          (f === 'splat' ? 0.18 : 0.8) +
          ')',
      );
    }
  } else if (is('life truchet op moire')) {
    const n = f === 'truchet' ? 30 : 11;
    if (f === 'life') {
      let cells = Array.from({ length: 1125 }, (_, i) =>
        Number(noise(i) > 0.66),
      );
      for (let h = 0; h < floor(u * 38); h++)
        cells = cells.map((v, i) => {
          let s = 0;
          for (const offset of [-46, -45, -44, -1, 1, 44, 45, 46])
            s += cells[(i + offset + 1125) % 1125];
          return +(s === 3 || (s === 2 && v === 1));
        });
      cells.forEach((v, i) => {
        if (v) {
          k.fillStyle = '#72ffbc';
          k.fillRect((i % 45) * n, floor(i / 45) * n, n - 1, n - 1);
        }
      });
    } else if (f === 'moire') {
      for (let i = 0; i < 95; i++)
        for (const dir of [-1, 1]) {
          k.beginPath();
          k.arc(
            240 + dir * 60 * cos(a),
            135 + dir * 30 * sin(a),
            4 * i,
            0,
            tau,
          );
          k.strokeStyle = '#fae9c1';
          k.lineWidth = 1.4;
          k.stroke();
        }
    } else
      for (let y = 0; y < H; y += n)
        for (let x = 0; x < W; x += n) {
          if (f === 'truchet') {
            const q = sin(a + x * y + 12 * x + y) > 0 ? 1 : 0;
            k.strokeStyle = '#65efcc';
            k.lineWidth = 6;
            k.beginPath();
            k.arc(x + n * q, y, n * 0.5, (q * PI) / 2, ((q + 1) * PI) / 2);
            k.stroke();
            k.beginPath();
            k.arc(
              x + n * (1 - q),
              y + n,
              n * 0.5,
              PI + (q * PI) / 2,
              PI + ((q + 1) * PI) / 2,
            );
            k.stroke();
          } else
            disc(
              k,
              x,
              y,
              5 + 4 * sin(a + sqrt((x - 240) ** 2 + (y - 135) ** 2) * 0.09),
              '#faf0e0',
            );
        }
  } else if (is('plant')) {
    const branch = (
      x: number,
      y: number,
      dir: number,
      len: number,
      h: number,
    ) => {
      const X = x + len * sin(dir),
        Y = y - len * cos(dir);
      line(k, x, y, X, Y, '#8de2a9', h * 0.45);
      if (h > 1)
        for (const j of [-1, 1])
          branch(X, Y, dir + j * (0.45 + 0.18 * sin(a)), len * 0.76, h - 1);
    };
    branch(240, 270, 0, 61, 10);
  } else if (is('rain teletext ansi')) {
    k.font = 'bold 13px monospace';
    for (let i = 0; i < 47; i++)
      for (let j = 0; j < 20; j++) {
        if (f === 'teletext') {
          k.fillStyle = 'hsl(' + (i * 8 + j * 24) + ',85%,55%)';
          if (sin(i * 0.2 + j * 0.6 + a) > 0)
            k.fillRect(i * 11, j * 14, 10, 13);
          continue;
        }
        const l = (j + 60 - noise(i) * 20 - floor(u * 20)) % 20;
        k.fillStyle =
          f === 'rain'
            ? 'rgba(85,255,158,' + (l / 20) ** 3 + ')'
            : 'hsl(' + floor((j + sin(a) * 6) / 4) * 62 + ',90%,62%)';
        k.fillText(
          String.fromCharCode(48 + floor(noise(j + i * 11) * 42)),
          i * 11,
          j * 14,
        );
      }
  } else if (is('rutt spectrum raster')) {
    for (let i = 0; i < 42; i++) {
      k.beginPath();
      for (let x = 0; x <= 480; x += 4) {
        const y =
          i * 6.5 +
          12 +
          sin(x * 0.03 + a + i * 0.25) * (f === 'raster' ? 12 : 9) -
          Math.exp(-((x - 239 - 62 * sin(a)) ** 2) / 3600) *
            38 *
            abs(cos(x * 0.056 + a + i * 0.14));
        k.lineTo(x, y);
      }
      k.strokeStyle = 'hsl(' + (i * 5 + seed) + ',76%,65%)';
      k.lineWidth = f === 'raster' ? 5 : 1.2;
      k.stroke();
    }
  } else if (is('neumo skewui liquidglass aero')) {
    k.fillStyle =
      f === 'neumo'
        ? '#d6dfed'
        : f === 'skewui'
          ? '#885539'
          : f === 'aero'
            ? '#28b2d8'
            : '#135479';
    k.fillRect(0, 0, W, H);
    if (f !== 'neumo' && f !== 'skewui') {
      disc(k, 190 + sin(a) * 102, 120, 94, '#ff9165');
      disc(k, 306, 181 + cos(a) * 42, 87, '#b285f6');
    }
    k.shadowColor = '#0c173966';
    k.shadowBlur = 16;
    k.shadowOffsetY = 9;
    k.fillStyle = f === 'neumo' ? '#e0e8f1' : '#ffffff45';
    k.beginPath();
    k.roundRect(122, 92, 236, 86, 45);
    k.fill();
    k.strokeStyle = '#ffffffcc';
    k.stroke();
    if (f === 'liquidglass') {
      k.strokeStyle = '#fff';
      k.lineWidth = 3;
      k.stroke();
      line(k, 165, 99, 304, 99, '#fff9', 3);
    }
    disc(k, 240 + 74 * cos(a), 135, 35, '#fafcff');
  } else {
    const n = f === 'scope' ? 1 : f === 'plot' ? 9 : 5;
    for (let j = 0; j < n; j++) {
      k.beginPath();
      for (
        let i = 0;
        i <= (f === 'plot' || f === 'lightpaint' ? 60 + 670 * u : 730);
        i++
      ) {
        const t = (i * tau) / 730;
        let x = 167 * sin(3 * t + a + j * 0.07),
          y = 98 * sin(4 * t + 0.5 * sin(a));
        if (f === 'spiro' || f === 'spiral') {
          const r = f === 'spiral' ? t * 16 : 79 + 28 * cos(t * 9 + a);
          x =
            r *
            cos(
              t * (f === 'spiral' ? 19 : 2) +
                j * 0.023 +
                (f === 'spiral' ? a : 0),
            );
          y =
            r *
            sin(
              t * (f === 'spiral' ? 19 : 2) +
                j * 0.023 +
                (f === 'spiral' ? a : 0),
            );
        }
        k.lineTo(240 + x, 135 + y);
      }
      k.strokeStyle = 'hsla(' + ((seed + j * 26) % 360) + ',95%,70%,.83)';
      k.lineWidth = f === 'scope' ? 3 : 1.6;
      k.shadowBlur = 6;
      k.shadowColor = k.strokeStyle;
      k.stroke();
    }
  }
}
function pixels(
  k: C,
  f: string,
  a: number,
  amount: number,
  seed: number,
  slug: string,
) {
  const is = (list: string) => list.split(' ').includes(f);
  const regionCount =
    slug === 'watershed-regions'
      ? 14
      : slug === 'mean-shift-segmentation'
        ? 9
        : slug === 'random-walker-segmentation'
          ? 4
          : f === 'semantic'
            ? 3
            : 6;
  const noiseScale =
    (
      {
        grain: 24,
        rgbnoise: 67,
        autochrome: 32,
        watercolor: 13,
        generate: 277,
        img2img: 113,
        noise: 223,
      } as Record<string, number>
    )[f] ?? 47;
  const hi =
    (
      {
        hdr: 1.26,
        clahe: 0.6,
        stretch: 1.53,
        levels: 0.8,
        retinex: 1.76,
        equalize: 1.23,
      } as Record<string, number>
    )[f] ?? 1;
  const spatial =
    (
      {
        wave: 0.058,
        warp: 0.02,
        displace: 0.062,
        polawarp: 0.014,
        magnet: 0.037,
        bend: 0.09,
        distort: 0.024,
      } as Record<string, number>
    )[f] ?? 0.04;
  const data = k.getImageData(0, 0, W, H),
    d = data.data,
    s = d.slice();
  const value = (i: number) =>
    s[i] * 0.299 + s[i + 1] * 0.587 + s[i + 2] * 0.114 || 0;
  const dith = is(
    'floyd dither atkinson blue bayer threshold otsu bit adaptive mask photoGram',
  );
  const gradient = is(
    'canny dog ridge highpass control lineart laplace log kirsch contour prewitt roberts scharr sobel sobelX sobelY sketch charcoal engrave woodcut skeleton boundary xerox lbp morphgrad emboss normal',
  );
  const split = is('split anaglyph fringe register pulfrich rgbnoise ntsc');
  const field = is(
    'plasma oil fluid reaction cymatics perlin synth mandel dream elastic interference smoke chem decal',
  );
  const remap = is(
    'fish barrel pin warp kaleido polar orb swirl mobius distort wave magnet displace liquify brush slit wobble bend timewarp polawarp scan seam prism',
  );
  const thermal = is('thermal heat depthcolor gradient'),
    sep = is(
      'albumen plate bromoil calotype carbon collotype gum helio salt tin litprint sepia brown woodbury mezzo',
    );
  const bw = is(
    'daguerre platinum noir infrared luma copy photogram porcelain sem zone xray push vision',
  );
  const colored = is(
    'cyan anthotype duo ditto depth night ircolor moon uv redscale tint splitTone two',
  );
  const glitch = is(
    'block mosh jpgbug jpeg tracking tear vhs interlace scanimate',
  );
  const error = new Float32Array(W * H + W * 2);
  const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const T = sin(a),
    q = 1 + floor(amount * 7),
    angle = seed / 50;
  const Xstep =
      slug === 'voronoi-mosaic'
        ? 19
        : f === 'brick'
          ? 20
          : f === 'pixelart'
            ? 6
            : f === 'patch'
              ? 27
              : f === 'pins'
                ? 4
                : 11,
    Ystep = f === 'brick' ? 10 : Xstep;
  const grain = is(
    'grain rgbnoise autochrome salt litho gum tin plate daguerre static hot noise generate img2img watercolor sand lithprint',
  );
  const grid = is(
    'pixel pixelart brick triangle hex voronoi pins patch voxel iso subsample super',
  );
  const quant = is(
    'poster kmeans indexed toon stencil gif flat screen regions instance semantic components',
  );
  const hatch = is('halftone dots comic stipple print stitch hatch');
  const solar = is('solar negative invert'),
    chrome = is('lcd cfa');
  const old = is(
    'vintage cross grade insta kodak kinema teal vapor transfer adapter tech photochrom bleach lomo riso fried balance colorblind hsv lab mix cycle palbug channel select levels equalize gamma clahe stretch hdr retinex',
  );
  const dynamicNoise = is('noise generate img2img static');
  const duos: Record<string, number[]> = {
    cyan: [0.05, 0.22, 0.48],
    anthotype: [0.58, 0.15, 0.34],
    duo: [0.36, 0.08, 0.47],
    ditto: [0.25, 0.03, 0.55],
    depth: [0.08, 0.08, 0.08],
    night: [0, 0.07, 0.25],
    ircolor: [0.72, 0.1, 0.3],
    moon: [0.03, 0.07, 0.3],
    uv: [0.26, 0.04, 0.53],
    redscale: [0.78, 0.11, 0.02],
    tint: [0.53, 0.26, 0.1],
    splitTone: [0.08, 0.27, 0.55],
    two: [0.55, 0.1, 0.03],
  };
  for (let y = 0; y < H; y++) {
    const off = noise(floor(y / 13) + floor(a * 5));
    for (let x = 0; x < W; x++) {
      const p = y * W + x,
        i = p * 4,
        xx = x - 240,
        yy = y - 135;
      let j = i;
      if (remap) {
        let U = xx,
          V = yy;
        const r = sqrt(xx * xx + yy * yy),
          theta = atan2(yy, xx);
        if (f === 'fish' || f === 'pin' || f === 'barrel' || f === 'orb') {
          const factor =
            f === 'barrel'
              ? 1 + 0.3 * amount * (r / 240) ** 2
              : f === 'pin'
                ? 1 + 0.5 * amount * (1 - r / 230)
                : 1 -
                  amount *
                    (f === 'orb' ? 0.92 : 0.64) *
                    max(0, 1 - r / (f === 'orb' ? 100 : 260));
          U *= factor;
          V *= factor;
        } else if (f === 'kaleido' || f === 'prism') {
          const b = PI / (f === 'prism' ? 3 : 4 + (seed % 5)),
            t = abs((((theta + tau) * 1.0) % (2 * b)) - b) + a;
          U = r * cos(t);
          V = r * sin(t);
        } else if (
          f === 'swirl' ||
          f === 'mobius' ||
          f === 'liquify' ||
          f === 'brush'
        ) {
          const t =
            theta +
            (f === 'mobius' ? 1 : -1) *
              amount *
              max(0, 1 - r / (f === 'brush' ? 105 : 210)) ** 2 *
              (f === 'swirl' ? 14 : 6);
          U = r * cos(t);
          V = r * sin(t);
        } else if (f === 'polar') {
          U = (theta * W) / tau;
          V = r * 1.8 + T * 50;
        } else if (f === 'slit' || f === 'timewarp') {
          V +=
            (f === 'slit' ? 70 : 29) *
            sin(a + x * (f === 'slit' ? 0.043 : 0.017));
        } else if (f === 'seam') {
          U *= 1 - 0.5 * amount * max(0, 1 - abs(U) / 180);
        } else if (slug === 'affine-texture-warping') {
          U += yy * T * 0.5;
        } else if (f === 'magnet') {
          U += 68 * amount * cos(yy * 0.02);
          V *= 1 + 0.34 * T;
        } else {
          U += amount * 32 * sin(y * (f === 'scan' ? 0.17 : spatial) + a * 2);
          if (f !== 'wobble') V += amount * 21 * cos(x * 0.042 + a * 2);
        }
        j =
          4 *
          (((floor(V + 135) + H * 3) % H) * W + ((floor(U + 240) + W * 3) % W));
      } else if (glitch) {
        let shift = off > 0.54 ? floor((off - 0.66) * 275 * amount) : 0;
        if (f === 'tear') shift = y < 140 + 84 * T ? 0 : 71;
        if (f === 'interlace') shift = y % 2 ? floor(15 * T) : 0;
        if (f === 'tracking' || f === 'vhs')
          shift = floor(
            3 * sin(y * 0.11 + a) + ((y + uMod(a, 270)) % 270 < 20 ? 35 : 0),
          );
        if (f === 'jpeg') shift = floor(shift * 0.1);
        if (f === 'jpgbug') shift = floor(shift * 1.7);
        if (f === 'jpeg' || f === 'jpgbug' || f === 'block')
          shift *= noise(floor(x / 30) * 67 + floor(y / 13)) > 0.52 ? 1 : 0;
        if (f === 'mosh' && x > 126 && x < 394)
          shift = -floor((x - 126) * amount * off);
        j = 4 * (y * W + ((x + shift + W) % W));
      } else if (grid) {
        const n = f === 'super' ? max(1, 10 - q) : Xstep,
          h = f === 'super' ? n : Ystep;
        const ox =
          f === 'hex' || f === 'brick' ? (floor(y / h) % 2) * floor(n / 2) : 0;
        let X = floor((x + ox) / n) * n - ox,
          Y = floor(y / h) * h;
        if (f === 'triangle' && x - X + (y - Y) > n) X += n;
        if (f === 'voronoi') {
          X += floor(7 * sin(Y));
          Y += floor(7 * cos(X));
        }
        j = 4 * (max(0, min(H - 1, Y)) * W + max(0, min(W - 1, X)));
      }
      let R = s[j],
        G = s[j + 1],
        B = s[j + 2],
        l = value(j);
      if (f === 'subsample') {
        const shift = value(i) - l;
        R += shift;
        G += shift;
        B += shift;
      }
      if (f === 'patch' && (x % 27 === 0 || y % 27 === 0)) R = G = B = 252;
      if (f === 'pins') {
        R = G = B = x % 4 && y % 4 ? l : 0;
      }
      if (f === 'iso') {
        R += 24 * sin(floor(y / 11) + floor(x / 11));
        G -= 18;
      }
      if (f === 'jpeg') {
        R = floor(R / 25) * 25;
        G = floor(G / 25) * 25;
        B = floor(B / 25) * 25;
      }
      if (field) {
        const X = xx * 0.026,
          Y = yy * 0.028;
        let t =
          sin(X * 1.7 + a) +
          sin(Y * 2 - a) +
          sin(2 * sqrt(X * X + Y * Y) + a) +
          sin(X * sin(a) + Y * cos(a));
        if (f === 'mandel') {
          let b = 0,
            c = 0,
            h = 0;
          const A = xx / (103 + amount * 70) - 0.6,
            D = yy / (103 + amount * 70);
          while (b * b + c * c < 4 && h < 42) {
            const prev = b;
            b = b * b - c * c + A;
            c = 2 * prev * c + D;
            h++;
          }
          t = h === 42 ? 0 : h * 0.23;
        } else if (f === 'cymatics' || f === 'reaction') {
          t =
            abs(
              sin((f === 'reaction' ? 11 : 5) * X) * sin(3 * Y + a) +
                sin(3 * X + a) * sin(5 * Y),
            ) < 0.13
              ? 2.5
              : 0.12;
        } else t = t * (1 + 0.7 * sin(angle)) + angle;
        R = 127 + 124 * sin(t - 1.4);
        G = 119 + 112 * sin(t + 1);
        B = 142 + 108 * cos(t * 0.7 + a);
      } else if (gradient) {
        const stride =
          f === 'dog' ? 12 : f === 'log' ? 8 : f === 'highpass' ? 16 : 4;
        let dx = value(i + stride) - value(i - stride),
          dy = value(i + W * stride) - value(i - W * stride);
        const tl = value(i - W * 4 - 4),
          tr = value(i - W * 4 + 4),
          bl = value(i + W * 4 - 4),
          br = value(i + W * 4 + 4);
        if (f === 'roberts') {
          dx = l - br;
          dy = value(i + 4) - value(i + W * 4);
        }
        if (
          f === 'sobel' ||
          f === 'scharr' ||
          f === 'prewitt' ||
          f === 'sobelX' ||
          f === 'sobelY'
        ) {
          const mid = f === 'scharr' ? 10 / 3 : f === 'prewitt' ? 1 : 2;
          dx = (mid * dx + tr + br - tl - bl) / (mid + 2);
          dy = (mid * dy + bl + br - tl - tr) / (mid + 2);
        }
        if (f === 'laplace' || f === 'log') {
          dx =
            value(i + stride) +
            value(i - stride) +
            value(i + W * stride) +
            value(i - W * stride) -
            4 * l;
          dy = 0;
        }
        if (f === 'ridge') dx = 2 * l - tr - bl;
        if (f === 'kirsch') {
          dx = 5 * tr + 5 * br - 3 * tl - 3 * bl - 4 * l;
          dy = 0;
        }
        const edge =
          f === 'sobelX'
            ? abs(dx)
            : f === 'sobelY'
              ? abs(dy)
              : sqrt(dx * dx + dy * dy);
        let b = min(255, edge * (2 + amount * 5));
        if (f === 'normal') {
          R = 128 + dx * 2;
          G = 128 + dy * 2;
          B = 235;
        } else {
          if (f === 'lbp')
            b =
              (tl > l ? 128 : 0) +
              (tr > l ? 64 : 0) +
              (bl > l ? 32 : 0) +
              (br > l ? 16 : 0);
          if (f === 'morphgrad') b = max(tl, tr, bl, br) - min(tl, tr, bl, br);
          if (f === 'emboss') b = 128 + dx + dy;
          if (f === 'canny' || f === 'skeleton' || f === 'boundary')
            b =
              b > (f === 'skeleton' ? 161 : f === 'boundary' ? 66 : 103)
                ? 255
                : 0;
          if (f === 'control') {
            R = b;
            G = b * 0.75;
            B = b * 0.25;
            d[i] = R;
            d[i + 1] = G;
            d[i + 2] = B;
            continue;
          }
          if (
            f === 'sketch' ||
            f === 'charcoal' ||
            f === 'engrave' ||
            f === 'woodcut' ||
            f === 'xerox' ||
            f === 'lineart'
          )
            b =
              246 -
              b -
              (255 - l) *
                (f === 'sketch'
                  ? 0.12
                  : f === 'woodcut'
                    ? 0.75
                    : f === 'engrave'
                      ? 0.44
                      : f === 'xerox'
                        ? 0.97
                        : 0.26);
          if (f === 'engrave' && (x + y) % 4 === 0) b *= 0.42;
          if (f === 'woodcut') b = b > 74 ? 254 : 18;
          R = G = B = b;
        }
      } else if (dith) {
        const v = l + error[p];
        let b = v > 125 + T * 32 ? 255 : 0;
        if (f === 'otsu') b = l > 142 ? 255 : 0;

        if (f === 'bit') b = ((l >> floor(amount * 7)) & 1) * 255;
        if (f === 'bayer') b = l > matrix[(x % 4) + 4 * (y % 4)] * 16 ? 255 : 0;
        if (f === 'blue') b = l > noise(p) * 255 ? 255 : 0;
        if (f === 'adaptive')
          b = l > (value(i - 16) + value(i + 16)) * 0.5 ? 255 : 0;
        if (f === 'floyd' || f === 'dither' || f === 'atkinson') {
          const e = (v - b) / (f === 'atkinson' ? 20 : 16);
          error[p + 1] += e * 7;
          error[p + W - 1] += e * 3;
          error[p + W] += e * 5;
          error[p + W + 1] += e;
        }
        R = G = B = b;
      } else if (split) {
        const gap =
          4 *
          floor(
            (f === 'fringe'
              ? abs(xx) * 0.035
              : f === 'register'
                ? 4
                : f === 'ntsc'
                  ? slug === 'ntsc'
                    ? 4
                    : 2
                  : f === 'pulfrich'
                    ? 8
                    : 12) * amount,
          );
        R = s[max(0, i - gap)];
        if (f !== 'anaglyph') B = s[min(s.length - 2, i + gap + 2)];
      } else if (sep || bw || colored) {
        const gray = min(255, max(0, (l - 124) * (1.05 + amount * 0.53) + 128));
        if (colored) {
          const v = gray / 255,
            c = duos[f],
            b = v * v * 255;
          R = b + c[0] * 4 * v * (1 - v) * 210;
          G = b + c[1] * 4 * v * (1 - v) * 210;
          B = b + c[2] * 4 * v * (1 - v) * 210;
          if (f === 'moon' || f === 'night') {
            R *= 0.36;
            G *= 0.56;
            B *= 0.82;
          }
        } else if (sep) {
          R = gray * 1.06 + 12;
          G = gray * 0.91 + 4;
          B = gray * (0.53 + 0.19 * sin(angle)) + 19;
        } else {
          R =
            G =
            B =
              f === 'xray' || f === 'photogram' || f === 'infrared'
                ? 255 - gray
                : gray;
          if (f === 'vision') {
            R *= 0.16;
            B *= 0.26;
          }
          if (f === 'copy' || f === 'push')
            R = G = B = gray * (f === 'copy' ? 3.5 : 1.5) - 120;
          if (f === 'zone') R = G = B = floor(gray / 25) * 25;
        }
      } else if (f === 'gradient') {
        R = 1.13 * l;
        G = l * 0.52;
        B = 218 - l * 0.64;
      } else if (f === 'heat') {
        const D = 1.9 - ((xx - 100 * T) ** 2 + yy ** 2) / 7800;
        R = l * 0.52 + 140 * D;
        G = l * 0.44 + 72 * D;
        B = 174 - 108 * D;
      } else if (thermal) {
        R = 256 - abs(l - 174) * 2.8;
        G = 256 - abs(l - 126) * 2.65;
        B = 256 - abs(l - 62) * 3.2;
      } else if (solar) {
        if (f !== 'solar' || l > 95 + amount * 80) {
          R = 255 - R;
          G = 255 - G;
          B = 255 - B;
        }
      } else if (chrome) {
        const channel = f === 'lcd' ? x % 3 : (x % 2) + (y % 2);
        R *= channel === 0 ? 1.55 : 0.33;
        G *= channel === 1 ? 1.55 : 0.33;
        B *= channel === 2 ? 1.55 : 0.33;
      } else if (hatch) {
        const n = f === 'print' ? 5 : 8,
          X = (x % n) - 4,
          Y = (y % n) - 4;
        let ink = X * X + Y * Y < 23 * (1 - l / 255);
        if (f === 'hatch')
          ink = abs(X - Y) < (255 - l) / 94 || abs(X + Y) < (175 - l) / 80;
        if (f === 'stitch') ink = abs(X) === abs(Y) && l < 190;
        if (f === 'print') ink = x % 5 < 3 && y % 5 < 3 && l < 161;
        if (f === 'dots') ink = X * X + Y * Y < 12;
        if (f === 'stipple') ink = l < noise(p) * 255;
        if (!ink) {
          R = 255;
          G = 243;
          B = 221;
        } else if (f !== 'comic' && f !== 'dots') {
          R = 22;
          G = 26;
          B = 42;
        }
      } else if (quant) {
        const n =
          f === 'poster'
            ? 78
            : f === 'kmeans'
              ? 64
              : f === 'screen'
                ? 48
                : f === 'stencil'
                  ? 116
                  : f === 'flat'
                    ? 42
                    : f === 'indexed'
                      ? 85
                      : 53;
        R = floor(R / n) * n;
        G = floor(G / n) * n;
        B = floor(B / n) * n;
        if (
          f === 'semantic' ||
          f === 'regions' ||
          f === 'components' ||
          f === 'instance'
        ) {
          const r = floor((l * regionCount) / 256);
          R = 128 + 120 * cos(r * 2);
          G = 123 + 121 * sin(r * 4);
          B = 144 + 94 * cos(r * 3);
        }
      } else if (old) {
        if (f === 'lab') {
          R = l;
          G = 128 + (s[i] - s[i + 1]) * 0.6;
          B = 128 + (s[i + 1] - s[i + 2]) * 0.6;
        } else if (f === 'hsv') {
          R = s[i + 2];
          G = max(s[i], s[i + 1], s[i + 2]) - min(s[i], s[i + 1], s[i + 2]);
          B = l;
        } else if (f === 'palbug') {
          R = 255 - G;
          G = floor(B / 64) * 64;
          B = 255 - l;
        } else if (f === 'cycle') {
          const b = a + floor(l / 24) * 0.74;
          R = 123 + 120 * cos(b);
          G = 128 + 115 * cos(b + 2);
          B = 135 + 120 * cos(b + 4);
        } else if (f === 'channel') {
          const n = floor((a * 3) / tau);
          R *= +(n === 0);
          G *= +(n === 1);
          B *= +(n === 2);
        } else if (f === 'select') {
          if (R < G * 1.4) R = G = B = l;
        } else if (f === 'colorblind') {
          R = G = (R + G) / 2;
        } else if (
          f === 'mix' ||
          f === 'lab' ||
          f === 'hsv' ||
          f === 'palbug' ||
          f === 'cycle'
        ) {
          const tmp = R;
          R = G;
          G = B;
          B = tmp;
        } else if (f === 'gamma') {
          R = 255 * pow(R / 255, 0.35 + amount * 2);
          G = 255 * pow(G / 255, 0.35 + amount * 2);
          B = 255 * pow(B / 255, 0.35 + amount * 2);
        } else if (f === 'balance') {
          R += T * 69;
          B -= T * 69;
        } else if (f === 'teal' || f === 'grade') {
          R += l > 128 ? 43 : -59;
          G += 13;
          B += l > 128 ? -45 : 39;
        } else if (
          f === 'equalize' ||
          f === 'levels' ||
          f === 'stretch' ||
          f === 'hdr' ||
          f === 'retinex' ||
          f === 'clahe'
        ) {
          R += (l - 127) * amount * hi;
          G += (l - 127) * amount * hi;
          B += (l - 127) * amount * hi;
        } else {
          R = 1.2 * R + 45 * sin(angle);
          G = G * 0.9 + 41 * cos(angle);
          B = B * 1.2 + 47 * sin(angle + 2);
        }
      }
      if (grain) {
        const power = dynamicNoise ? amount * noiseScale : noiseScale,
          b = (noise(p + floor(a * 4)) - 0.5) * power;
        R += b;
        G += b;
        B += b;
      }
      if (f === 'hologram') {
        R *= 0.24;
        B *= 1.4;
      }
      if (f === 'sem') R = G = B = l * 0.65 + abs(value(i - 8) - l) * 3;
      if (f === 'platinum') R += 15;
      if (f === 'photogram' && l < 118) R = G = B = 255;
      if (f === 'xray') B += 44;
      if (f === 'negative') {
        R = R * 0.8 + 41;
        G *= 0.72;
        B *= 0.53;
      }
      if (f === 'threshold' && slug === 'threshold')
        R = G = B = l > amount * 235 ? 255 : 0;
      if (f === 'sand') {
        R = l * 1.2;
        G = l * 0.83;
        B = l * 0.39;
      }
      if (f === 'elastic') {
        const m = sin(a + xx * 0.09) * cos(yy * 0.06 + a);
        R += m * 91;
        B -= m * 62;
      }
      if (f === 'static') R = G = B = noise(p + floor(a * 9)) * 255;
      if (f === 'hot' && noise(p) > 0.998) {
        R = 255;
        G = 0;
        B = 0;
      }
      if (
        f === 'crt' ||
        f === 'ntsc' ||
        f === 'vhs' ||
        f === 'vision' ||
        f === 'hologram'
      )
        if (y % 3 === 0) {
          R *= 0.48;
          G *= 0.48;
          B *= 0.48;
        }
      d[i] = R;
      d[i + 1] = G;
      d[i + 2] = B;
    }
  }
  k.putImageData(data, 0, 0);
}
const uMod = (a: number, n: number) => floor((a / tau) * n);
const scratch = new WeakMap<C, C>();
function snapshot(k: C) {
  let b = scratch.get(k);
  if (!b) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    b = c.getContext('2d')!;
    scratch.set(k, b);
  }
  b.clearRect(0, 0, W, H);
  b.drawImage(k.canvas, 0, 0);
  return b.canvas;
}
export function atlas(k: C, f: string, u: number, id: string) {
  const seed = Array.from(id).reduce(
    (h, c) => (h * 31 + c.charCodeAt(0)) % 359,
    0,
  );
  const is = (list: string) => list.split(' ').includes(f);
  const a = u * tau,
    t = sin(a),
    v = cos(a),
    amount = 0.5 - 0.5 * v;
  const slug = id.replace(/^atlas-/, '');
  const city =
    [
      'generative-image-to-video',
      'film-grain',
      'fisheye-lens',
      'generative-outpainting',
      'linear-motion-blur',
      'miniature-faking',
      'image-to-image-diffusion',
      'rolling-ball-background',
      'optical-flow-vector-field',
      'skeletonization',
      'photogravure',
    ].includes(slug) ||
    is(
      'ntsc tracking vhs tear hologram halation interlace leak hdr lowpass bloom denoise tilt jump hyper shake dehaze led rear deblur retinex clahe shift sobel prewitt scan grain gabor kmeans motion rig miniature timewarp channel grid fog super',
    ) ||
    [
      'panoramic-photography',
      'multiplane-camera',
      'motion-blur',
      'tilt-shift-miniature-look',
      'ascii-art-render',
      'seamless-tiling',
      'ntsc',
      'frame-interpolation',
      'matrix-digital-rain',
      'orb-keypoints',
      'fast-corners',
      'm-lsd',
      'wave-displacement',
      'light-field-refocus',
      'zoom-blur',
      'displacement-mapping',
      'holography',
      'pixelation-2',
      'low-poly',
      'dissolving-views',
      'mirror-repeat',
      'watercolor-wash',
      'photomontage',
      'chromolithography',
    ].includes(slug);
  const useChart =
    [
      'controlnet-conditioning',
      'displacement-map',
      'ink-bleed',
      'multi-scale-retinex',
      'thin-plate-spline-warp',
      'mser-regions',
      'total-variation-denoising',
      'steel-engraving',
      'latent-space',
      'masked-generation',
    ].includes(slug) ||
    is(
      'mix hsv lab channel select levels equalize gamma cfa poster lbp sat bit shift hsv colorblind thermal palbug stretch morphgrad open close splitTone bleach subsample indexed',
    ) ||
    [
      'threshold',
      'color-negative',
      'duotone-mapping',
      'rgb-channel-split',
      'emboss-2',
      'cyanotype-simulation',
      'solarization-filter',
      'slic-superpixels',
      'sepia-matrix',
      'halftone-dot-screen',
      'affine-texture-warping',
      'stencil-coloring',
      'hue-rotation',
      'teal-and-orange-color-grading',
      'template-matching-heatmap',
      'luminance',
      'color-inversion',
      'palette-glitch',
      'gaussian-blur',
    ].includes(slug);
  const cadence = (
    {
      stopmotion: 32,
      flip: 19,
      pixilation: 22,
      limited: 9,
      gif: 15,
      cel: 44,
    } as Record<string, number>
  )[f];
  const step = cadence ? floor(u * cadence) / cadence : u;
  let time =
    f === 'reverse'
      ? -a
      : f === 'freeze'
        ? min(0.4, u) * tau
        : f === 'ramp'
          ? a - sin(a) * 0.94
          : f === 'slow'
            ? a * 0.33
            : f === 'fast'
              ? a * 3
              : f === 'timelapse'
                ? a * 4
                : step * tau;
  if (f === 'jump') time = floor(u * 7) * 0.82;
  const x = 240 + 98 * sin(time),
    y = 194 + 7 * cos(time * 2);
  const flat = is(
    'type neon wordart chrome grunge particles flames points splat crowd micro stars fur life truchet op moire plant rain teletext ansi rutt spectrum raster neumo skewui liquidglass aero scope spiro harmonic spiral vector trails plot lightpaint',
  );
  const physical = is(
    'ao sculpt sss wire wireoverlay texture normal3 bump gouraud voxel phong ray ibl relight radiosity nerf bullet',
  );
  const people = is(
    'mocap pose chrono sequence strobe puppet roto silhouette stopmotion pixilation limited cel flip phenaki zoetrope praxi chorus',
  );
  const face =
    is(
      'face faceDepth faceblend makeup young beauty portrait retouch glam snorri noir vision orton bilateral vignette spirit poster softedge plate charcoal infrared xray trimap',
    ) ||
    [
      'soft-focus',
      'generative-inpainting',
      'digital-color-grading',
      'combination-printing',
      'hand-coloring',
      'stereo-day-night-tissue',
      'carte-de-visite',
      'graph-segmentation',
      'lora-style-adapter',
      'digital-de-aging',
      'wet-plate-collodion',
      'shi-tomasi-corners',
      'floydsteinberg-dither',
      'political-retouching',
      'watercolor-wash',
      'film-colorization',
      'chan-vese-level-set',
      'neural-style-transfer',
      'stereoscopic-3d-cinema',
      'aliasing-jaggies',
      'deep-focus-photography',
      'airbrush-illustration',
      'cliche-verre',
      'palette-cycling',
      'pencil-sketch',
      'pinhole-photography',
      'beauty-filter',
    ].includes(slug);
  k.clearRect(0, 0, W, H);
  k.save();
  if (useChart) chart(k, a);
  else if (flat) abstract(k, f, a, u, seed);
  else if (slug === 'raycasting') {
    k.fillStyle = '#131d34';
    k.fillRect(0, 0, W, H);
    k.fillStyle = '#352436';
    k.fillRect(0, 135, W, 135);
    for (let i = 0; i < 160; i++) {
      const theta = (i - 80) / 124 + t,
        dx = cos(theta),
        dy = sin(theta),
        X = 2.5 + 0.7 * v,
        Y = 2.5 + 0.7 * t;
      let d = 0,
        side = false;
      for (; d < 10; d += 0.02) {
        const bx = floor(X + dx * d),
          by = floor(Y + dy * d);
        if (bx < 1 || bx > 3 || by < 1 || by > 3 || (bx === 3 && by === 3)) {
          side = bx < 1 || bx > 3;
          break;
        }
      }
      const h = 118 / max(0.12, d * cos((i - 80) / 124));
      k.fillStyle =
        'hsl(' + (side ? 183 : 217) + ',72%,' + (78 - d * 19) + '%)';
      k.fillRect(i * 3, 135 - h / 2, 3, h);
    }
  } else if (physical) {
    ball(k, a, f);
    if (slug === 'recursive-ray-tracing') {
      for (let i = 1; i < 6; i++) {
        const r = 0.46 ** i;
        k.save();
        k.translate(240 + 24 * t - r * 240, 128 + 7 * v - r * 135);
        k.scale(r, r);
        k.beginPath();
        k.arc(240, 135, 124, 0, tau);
        k.clip();
        ball(k, a + i, 'ray');
        k.restore();
      }
    }
  } else if (face) {
    head(k, a, f);
    if (is('retouch young portrait')) {
      k.globalAlpha = 1 - amount;
      for (let j = 0; j < 9; j++)
        line(k, 191 + t * 16, 165 + j, 212 + 16 * t, 167 + j, '#773a3c66', 0.8);
      k.globalAlpha = 1;
    }
    if (slug === 'gan-portraits') {
      k.globalAlpha = 0.6 * amount;
      head(k, a + PI, 'faceblend');
      k.globalAlpha = 1;
    }
    if (f === 'retouch') {
      disc(k, 199 + t * 16, 167, 5, 'rgba(85,22,26,' + (1 - amount) + ')');
    }
    if (f === 'snorri') {
      k.fillStyle = '#ff6c31';
      for (let i = 0; i < 8; i++) k.fillRect(48 * i + sin(a) * 80, 0, 7, 26);
    }
  } else {
    let zoom = 1;
    if (f === 'crash') zoom += min(1, amount ** 4 * 5) * 1.6;
    if (
      f === 'hyper' ||
      f === 'aerial' ||
      f === 'perspective' ||
      f === 'dve' ||
      f === 'sprite'
    )
      zoom += amount * 0.53;
    if (f === 'match') zoom = u < 0.5 ? 1.9 : 1;
    k.translate(240, 135);
    k.scale(zoom, zoom);
    if (f === 'tilt' || f === 'freelens') k.rotate(0.25 * t);
    if (f === 'perspective') k.transform(1, 0, t * 0.54, 1, 0, 0);
    if (f === 'shake') k.translate(10 * sin(a * 21), 8 * cos(17 * a));
    if (f === 'steadicam' || f === 'rig') k.translate(t * 25, v * 9);
    if (f === 'pan' || f === 'whip')
      k.translate(
        (slug === '360-panorama' ? 205 : 105) *
          (f === 'whip' ? Math.tanh(t * 7) : t),
        0,
      );
    if (f === 'mode7') k.transform(1, 0, t * 0.55, 0.64, 0, 0);
    k.translate(-240, -135);
    if (city) skyline(k, time);
    else
      island(
        k,
        time,
        f === 'dolly' ? 1 + amount * 1.5 : 1,
        is('parallax terrain') ? 2.6 : 1,
        is('moon night lightpaint vapor vision led backlit'),
      );
    k.restore();
    k.save();
    if (city) {
      if (f === 'rear') {
        walker(k, 225, 166, a * 2, 1.32, '#071425', false);
      }
      if (f === 'led') {
        for (let j = 0; j < 120; j++)
          line(k, j * 4, 0, j * 4, H, '#07162780', 1);
        k.fillStyle = '#191a21';
        k.fillRect(0, 222, W, 48);
        walker(k, 240, 151, a, 1.6, '#0a101c', false);
      }
      if (slug === 'generative-image-to-video') {
        k.fillStyle = '#fafaf0';
        for (let i = 0; i < 10; i++)
          disc(k, (i * 71 + u * 480) % 480, 45 + 42 * sin(i + a), 2, '#fff');
      }

      if (f === 'motion') {
        for (let j = 0; j < 12; j++) {
          k.globalAlpha = 0.14;
          boat(k, 240 + 120 * t - j * 4, 185, a);
        }
      }
      if (f === 'parallax' && slug === 'multiplane-camera')
        for (let j = 0; j < 4; j++)
          line(k, j * 190 + t * 95, 0, j * 190 + t * 95, 270, '#111936', 9);
    } else if (people) {
      const joint = f === 'pose' || f === 'mocap';
      if (is('chrono sequence strobe')) {
        const count =
          f === 'strobe'
            ? 12
            : f === 'sequence'
              ? 5
              : slug === 'photodynamism'
                ? 19
                : 8;
        for (let j = 0; j < count; j++) {
          k.globalAlpha = f === 'sequence' ? 1 : 0.12 + (j * 0.84) / count;
          walker(
            k,
            36 + (j * 424) / count,
            144,
            a * 2 + j,
            1.2,
            f === 'strobe' ? 'white' : '#152340',
            false,
          );
        }
      } else if (is('phenaki zoetrope praxi chorus')) {
        disc(k, 240, 135, 130, '#172245');
        const segments =
          f === 'phenaki' ? 10 : f === 'zoetrope' ? 14 : f === 'praxi' ? 9 : 16;
        for (let j = 0; j < segments; j++) {
          k.save();
          k.translate(240, 135);
          k.rotate(a + (j * tau) / segments);
          walker(k, 0, -92, (j * tau) / segments, 0.45, '#ffdfa8', false);
          if (f === 'zoetrope' || f === 'phenaki')
            line(k, 0, -124, 0, -116, '#fff', 4);
          k.restore();
        }
      } else {
        if (f === 'silhouette') {
          k.fillStyle = '#ef7632';
          k.fillRect(0, 0, W, H);
        }
        if (f === 'mocap') {
          k.fillStyle = '#111629';
          k.fillRect(0, 0, W, H);
        }
        if (f === 'flip') {
          k.fillStyle = '#fff7ea';
          k.fillRect(23, 12, 434, 246);
          line(k, 33 + 45 * ((u * 19) % 1), 12, 33, 258, '#ccc', 4);
        }
        walker(
          k,
          x,
          151,
          time * 4,
          slug === 'dynamation' ? 1.95 : 1.52,
          joint ? '#23ffe6' : f === 'roto' ? '#fff' : '#111a30',
          joint,
        );
      }
    } else {
      if (is('motion echo gomotion water diff interpolate')) {
        const stride =
          f === 'echo'
            ? 12
            : f === 'gomotion'
              ? 2
              : f === 'diff'
                ? 18
                : f === 'interpolate'
                  ? 7
                  : 4;
        if (f === 'water') {
          for (let j = 0; j < 53; j++)
            line(
              k,
              56 * sin(j),
              164 + j * 2,
              420 + 32 * sin(j),
              164 + j * 2,
              '#e8fff785',
              1,
            );
        } else
          for (let j = 9; j > 0; j--) {
            k.globalAlpha = (0.27 * (10 - j)) / 10;
            boat(k, x - j * stride * cos(a), y, time);
          }
      }
      if (is('projection rear led snorri')) {
        k.fillStyle = '#191a21';
        k.fillRect(0, 211, W, 60);
        walker(k, 120, 180, a, 1.45, '#1a2335', false);
      }
      k.globalAlpha = 1;
      if (f === 'key' || f === 'duoKey' || f === 'sodium' || f === 'grab') {
        k.fillStyle =
          slug === 'williams-process'
            ? '#191919'
            : f === 'grab'
              ? '#a05569'
              : f === 'sodium'
                ? '#ffd400'
                : f === 'duoKey'
                  ? '#1242bd'
                  : '#1bcb77';
        k.fillRect(amount * 480, 0, W, H);
      }
      if (f === 'ghost' || f === 'spirit' || f === 'alpha')
        k.globalAlpha = amount;
      if (f === 'stop' && u > 0.5) ball(k, a, 'phong');
      else if (f === 'morph' || f === 'latent') {
        disc(k, x, y - 35, 53 * amount, f === 'latent' ? '#a766cb' : '#f86e43');
        k.globalAlpha = 1 - amount;
        boat(k, x, y, a, 1 - amount * 0.4);
      } else if (f === 'cinemagraph') boat(k, 218, 196, 0);
      else if (f === 'dolly' || f === 'forced') boat(k, 240, 195, a, 1.3);
      else boat(k, x, y, time, f === 'sprite' ? 1 + amount * 0.7 : 1);
    }
  }
  k.restore();
  if (flat) return;
  k.save();
  const raw = snapshot(k);
  if (slug === 'linear-motion-blur') {
    for (let i = 0; i < 16; i++) {
      k.globalAlpha = 0.16;
      k.drawImage(raw, (i - 8) * amount * 6, 0);
    }
  } else if (slug === 'rolling-ball-background') {
    k.filter = 'blur(15px)';
    k.globalCompositeOperation = 'difference';
    k.drawImage(raw, 0, 0);
  } else if (f === 'softedge') {
    pixels(k, 'sketch', a, amount, seed, slug);
    const edge = snapshot(k);
    k.filter = 'blur(1px)';
    k.drawImage(edge, 0, 0);
    k.filter = 'none';
    k.fillStyle = '#ffffff88';
    k.fillRect(0, 0, W, H);
  } else if (f === 'instance') {
    k.fillStyle = '#13203d';
    k.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) {
      const X = 58 + 118 * i + sin(a + i) * 21;
      walker(
        k,
        X,
        142,
        a * 3 + i,
        1.5,
        ['#63ecb5', '#fd9651', '#a384ff', '#fb6584'][i],
        false,
      );
    }
  } else if (is('mask alpha trimap') || slug === 'traveling-mat') {
    const dark = f === 'mask' ? 'black' : '#202b4a';
    k.fillStyle = dark;
    k.fillRect(0, 0, W, H);
    if (f === 'mask') {
      k.save();
      k.translate(x, y);
      k.rotate(0.046 * sin(a * 2));
      k.fillStyle = 'white';
      k.fill(
        new Path2D(
          'M-48 0L46 -3L33 9H-31Z M-4 -79L-5 -5L-44 -5Z M4 -65Q31 -33 38 -9L4 -6Z',
        ),
      );
      k.restore();
    } else if (f === 'trimap') {
      disc(k, 240 + t * 16, 135, 115, '#aaa');
      disc(k, 240 + t * 16, 135, 87, 'white');
    } else {
      for (let i = 0; i < 36; i++)
        for (let j = 0; j < 19; j++)
          if ((i + j) % 2 === 0) {
            k.fillStyle = '#364064';
            k.fillRect(i * 15, j * 15, 15, 15);
          }
      k.beginPath();
      if (slug === 'traveling-mat') k.rect(0, 0, W * amount, H);
      else k.arc(x, 145, 87, 0, tau);
      k.clip();
      k.drawImage(raw, 0, 0);
    }
  } else if (f === 'terrain') {
    k.fillStyle = '#19233588';
    for (let h = 0; h < 33; h++) {
      k.beginPath();
      for (let j = 0; j <= 480; j += 3)
        k.lineTo(
          j,
          128 +
            h * 5 +
            24 * sin(j * 0.03 + a) +
            8 * cos(j * 0.07 + h * 0.14) +
            noise(j + h) * 4,
        );
      k.strokeStyle = '#ffbc80';
      k.stroke();
    }
  } else if (f === 'gradfilter') {
    const grad = k.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgba(25,22,96,' + amount + ')');
    grad.addColorStop(0.72, '#11112200');
    k.fillStyle = grad;
    k.fillRect(0, 0, W, H);
  } else if (
    is(
      'wipe iris dissolve splitview matte double printer lighting colorize join montage lenticular',
    )
  ) {
    k.save();
    if (f === 'iris') {
      k.beginPath();
      k.arc(240, 135, 280 * amount, 0, tau);
      k.clip();
    } else if (is('wipe splitview matte colorize')) {
      k.beginPath();
      k.rect(0, 0, W * amount, H);
      k.clip();
    } else if (f === 'lenticular' || f === 'join' || f === 'montage') {
      k.beginPath();
      for (let j = 0; j < 30; j++)
        k.rect(j * 16, 0, 16 * (f === 'join' ? noise(j) * amount : amount), H);
      k.clip();
    } else
      k.globalAlpha =
        f === 'double' ? 0.5 : f === 'dissolve' ? amount ** 2 : amount;
    if (f === 'colorize') {
      if (slug === 'hand-coloring') {
        k.beginPath();
        k.rect(0, 0, W, 157);
        k.clip();
      }
      k.filter = 'grayscale(1)';
      k.drawImage(raw, 0, 0);
    } else {
      island(k, -a, 1.35, 2, true);
      if (f === 'splitview') skyline(k, a);
      else if (is('printer montage matte')) ball(k, a, 'phong');
    }
    k.restore();
  } else if (
    is('droste feedback dve pyramid tile stereo stereopair mirror booth')
  ) {
    if (f === 'feedback' || f === 'droste') {
      for (let j = 1; j < 12; j++) {
        k.translate(240, 135);
        k.scale(0.77, 0.77);
        k.rotate(f === 'feedback' ? t * 0.16 : 0);
        k.translate(-240, -135);
        k.drawImage(raw, 0, 0);
      }
    } else if (f === 'mirror') {
      k.translate(W, 0);
      k.scale(-1, 1);
      k.drawImage(raw, 0, 0, W / 2, H, 0, 0, W / 2, H);
    } else {
      const n = f === 'tile' ? 3 : f === 'stereo' ? 6 : f === 'booth' ? 2 : 2;
      for (let j = 0; j < n * n; j++) {
        const X = ((j % n) * W) / n,
          Y = (floor(j / n) * H) / n;
        if (f === 'pyramid') k.drawImage(raw, 0, 0, W / 2 ** j, H / 2 ** j);
        else if (f === 'stereopair')
          k.drawImage(raw, (j % 2) * 240 + (j % 2) * sin(a) * 5, 50, 237, 170);
        else k.drawImage(raw, X, Y, W / n, H / n);
        if (f === 'booth') {
          k.strokeStyle = '#fff';
          k.lineWidth = 7;
          k.strokeRect(X, Y, W / n, H / n);
        }
      }
    }
  } else if (is('ascii sort')) {
    const src = k.getImageData(0, 0, W, H);
    if (f === 'sort') {
      for (let c = 0; c < W; c++) {
        const ys = Array.from(
          { length: floor(85 + amount * 135) },
          (_, j) => 4 * (j * W + c),
        ).sort((p, q) => src.data[p] - src.data[q]);
        const copy = ys.map((j) => src.data.slice(j, j + 4));
        copy.forEach((s, j) => src.data.set(s, 4 * (j * W + c)));
      }
      k.putImageData(src, 0, 0);
    } else {
      k.fillStyle = '#0b1023';
      k.fillRect(0, 0, W, H);
      k.font = 'bold 9px monospace';
      k.fillStyle = '#a0f5da';
      for (let r = 0; r < H; r += 9)
        for (let c = 0; c < W; c += 6)
          k.fillText(
            ' .:-=+*#%@'[floor(src.data[(r * W + c) * 4 + 1] / 25.61)],
            c,
            r + 8,
          );
    }
  } else if (is('zoomblur shake whip')) {
    for (let j = 1; j < 12; j++) {
      const z = j * amount * 4;
      k.globalAlpha = 0.1;
      k.drawImage(raw, -z, (-z * H) / W, W + z * 2, H + (z * 2 * H) / W);
    }
  } else if (
    is(
      'boxes blobs circles corners flow hog lines snake hull sift trimap scribble distance wireoff',
    )
  ) {
    const col = '#54ffb0';
    k.strokeStyle = col;
    k.lineWidth = 2;
    if (f === 'hull') {
      k.beginPath();
      k.moveTo(x - 52, y);
      k.lineTo(x, y - 90);
      k.lineTo(x + 47, y);
      k.lineTo(x + 35, y + 14);
      k.lineTo(x - 35, y + 14);
      k.closePath();
      k.stroke();
    } else if (f === 'snake' || f === 'distance') {
      for (let j = 0; j < (f === 'distance' ? 10 : 1); j++) {
        k.beginPath();
        k.ellipse(
          face ? 240 + t * 16 : x,
          face ? 135 : y - 31,
          (face ? 80 : 51) + 24 * amount + j * 6,
          (face ? 98 : 58) + 18 * amount + j * 6,
          0,
          0,
          tau,
        );
        k.stroke();
      }
    } else if (f === 'boxes') {
      k.strokeRect(x - 53, y - 87, 105, 101);
      k.fillStyle = col;
      k.font = 'bold 15px monospace';
      k.fillText('BOAT', x - 53, y - 94);
    } else if (f === 'wireoff') {
      line(k, x, y - 79, x, 0, 'rgba(0,0,0,' + (1 - amount) + ')', 2);
    } else if (f === 'blobs') {
      for (let h = 0; h < 13; h++) {
        k.beginPath();
        k.arc(48 + h * 32, 130 + sin(a + h) * 36, 8 + 12 * noise(h), 0, tau);
        k.stroke();
      }
    } else if (f === 'circles') {
      k.beginPath();
      k.arc(283 + 16 * t, 95 + 18 * v, 53, 0, tau);
      k.stroke();
    } else if (f === 'lines') {
      line(k, 0, 161, W, 161, col, 2);
      line(k, x, y, x, y - 95, col, 2);
    } else if (f === 'scribble') {
      line(k, x - 24, y, x + 27, y - 7, col, 9);
      line(k, x - 5, y - 30, x - 5, y - 62, '#f88', 9);
    } else
      for (let j = 0; j < 94; j++) {
        const X = noise(j) * 480,
          Y = noise(j + 65) * 270;
        if (f === 'hog' || f === 'flow') {
          line(
            k,
            X,
            Y,
            X + (slug === 'hog-gradients' ? 9 : 19) * cos(a + X * 0.01),
            Y + 13 * sin(a + Y * 0.06),
            col,
            1.6,
          );
          disc(k, X, Y, 2, col);
        } else {
          k.strokeRect(
            X - 3,
            Y - 3,
            slug === 'orb-keypoints'
              ? 11
              : slug === 'shitomasi-corners'
                ? 4
                : 6,
            6,
          );
          if (f === 'sift') {
            k.beginPath();
            k.arc(X, Y, 4 + 9 * noise(j + 7), 0, tau);
            k.stroke();
          }
        }
      }
  } else if (
    is('cinema wide slide polaroid extend inpaint repair paint thauma')
  ) {
    k.fillStyle = f === 'polaroid' ? '#fffbe6' : '#091223';
    k.fillRect(0, 0, W, H);
    if (f === 'wide' || f === 'cinema') {
      k.drawImage(raw, 0, f === 'wide' ? 38 : 57, W, f === 'wide' ? 194 : 156);
    } else if (f === 'thauma') {
      k.translate(240, 135);
      k.scale(cos(a * 3), 1);
      k.beginPath();
      k.arc(0, 0, 125, 0, tau);
      k.clip();
      k.drawImage(raw, -240, -135);
    } else {
      const gap = f === 'extend' ? 75 * (1 - amount) : 23;
      k.drawImage(raw, gap, gap, W - 2 * gap, H - 2 * gap);
      if (is('inpaint repair paint')) {
        k.fillStyle = '#fffcef';
        k.fillRect(
          x - 50,
          104,
          (slug === 'paint-on-glass-animation'
            ? 164
            : slug === 'quantel-paintbox'
              ? 226
              : 100) *
            (1 - amount),
          98,
        );
      }
    }
  } else if (
    is(
      'gaussian boxblur lowpass frost softedge bilateral soft smooth denoise young median orton rack diopter mini freelens focus kuwahara pinhole beauty glam bloom bleed halation backlit glass close open',
    )
  ) {
    if (f === 'frost' || f === 'glass') {
      k.beginPath();
      k.roundRect(90, 51, 300, 168, 28);
      k.clip();
    }
    if (f === 'mini' || f === 'diopter') {
      k.beginPath();
      k.rect(0, 0, 480, 94);
      k.rect(0, 191, 480, 81);
      k.clip();
    }
    if (f === 'diopter' || f === 'rack' || f === 'focus') {
      k.beginPath();
      k.rect(0, 0, W * amount, 270);
      k.clip();
    }
    if (is('bloom halation backlit orton glam'))
      k.globalCompositeOperation = 'screen';
    const radii: Record<string, number> = {
      boxblur: 5,
      frost: 14,
      softedge: 3,
      gaussian: 12,
      bilateral: 6,
      mini: slug === 'tilt-shift-miniature-look' ? 17 : 9,
      close: 1,
      open: 2,
      beauty: 2,
      young: 4,
      glam: 7,
      rack: 14,
      soft: slug === 'soft-focus' ? 7 : 3,
      median: 3.2,
      lowpass: 17,
      bloom: 18,
      halation: 10,
      smooth: slug === 'total-variation-denoising' ? 12 : 4,
      focus: 8,
      bleed: 5,
      kuwahara: 6,
      denoise: 2.4,
      glass: 4,
      pinhole: 1,
      backlit: 8,
      orton: 5,
      diopter: 13,
    };
    k.filter =
      'blur(' +
      (0.5 + amount * radii[f]) +
      'px)' +
      (f === 'halation'
        ? ' sepia(1) saturate(5)'
        : f === 'glam'
          ? ' sepia(.4)'
          : '');
    k.globalAlpha = f === 'bilateral' || f === 'smooth' ? 0.55 : 0.94;
    k.drawImage(raw, 0, 0);
  } else if (
    is('bokeh swirlbokeh star flare leak volume flash fog corona burn')
  ) {
    k.globalCompositeOperation = 'screen';
    for (
      let j = 0;
      j < (f === 'star' || f === 'flare' || f === 'leak' ? 1 : 20);
      j++
    ) {
      const X = j ? noise(j) * 480 + 17 * t : 283 + 16 * t,
        Y = j ? noise(j + 19) * 270 + 20 * v : 95 + 18 * v;
      const r =
        f === 'corona'
          ? 70
          : f === 'fog'
            ? 155
            : f === 'leak'
              ? 224
              : 17 + noise(j + 11) * 36;
      if (f === 'swirlbokeh') {
        k.beginPath();
        k.ellipse(X, Y, r, r * 0.4, a + j, 0, tau);
        k.fillStyle = '#ffffcc55';
        k.fill();
      } else if (f === 'star' || f === 'flare') {
        k.shadowColor = '#fefdd9';
        k.shadowBlur = 12;
        for (let n = 0; n < 4; n++) {
          k.save();
          k.translate(X, Y);
          k.rotate((n * PI) / 4);
          const L = f === 'flare' && n === 0 ? 255 : 70 * amount;
          line(k, -L, 0, L, 0, '#fffada', 2);
          k.restore();
        }
      } else if (f === 'volume') {
        line(k, X, Y, X - 105, H, '#fff8b51a', 18);
      } else {
        const g = k.createRadialGradient(X, Y, 0, X, Y, r);
        g.addColorStop(
          0,
          f === 'leak' || f === 'burn' ? '#ff7331' : '#fff4bd77',
        );
        g.addColorStop(1, '#fef2d900');
        k.fillStyle = g;
        k.fillRect(X - r, Y - r, r * 2, r * 2);
      }
    }
    if (f === 'flash') {
      k.fillStyle = 'rgba(255,255,255,' + pow(amount, 16) + ')';
      k.fillRect(0, 0, W, H);
    }
  } else if (
    is(
      'vignette vignette scratch mordance gravure flicker gabor dehaze deblur sharpen sat hue psyche schlieren',
    )
  ) {
    if (f === 'vignette') {
      const g = k.createRadialGradient(240, 135, 65, 240, 135, 230);
      g.addColorStop(0, '#0000');
      g.addColorStop(1, '#000f');
      k.fillStyle = g;
      k.fillRect(0, 0, W, H);
    } else if (is('scratch mordance gravure gabor')) {
      for (let j = 0; j < 220; j++)
        line(
          k,
          noise(j) * 480,
          0,
          noise(j) * 480 +
            t * (f === 'mordance' ? 82 : f === 'gravure' ? 4 : 15),
          H,
          '#17182744',
        );
    } else {
      k.filter =
        f === 'sat'
          ? 'saturate(3)'
          : is('psyche hue schlieren')
            ? 'hue-rotate(' + u * (f === 'schlieren' ? 180 : 360) + 'deg)'
            : f === 'flicker'
              ? 'brightness(' + (1 + 0.22 * sin(a * 3)) + ')'
              : 'contrast(' + (1 + amount * (f === 'deblur' ? 1.6 : 0.8)) + ')';
      k.drawImage(raw, 0, 0);
    }
  } else pixels(k, f, a, amount, seed, slug);
  k.restore();
}
