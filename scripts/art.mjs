// Original isometric voxel illustration for the Blockbench field notes.
// MOSS LANTERN is a stylized companion piece to the Moss Lamp tutorial model.

const materials = {
  grass: { top: ['#7ec46b', '#76ba68', '#8acb75', '#70b263', '#83c571'], left: ['#5a9b60', '#56945e', '#63a267'], right: ['#3d7a58', '#3b7354', '#43805a'] },
  dirt: { top: ['#9c6c4d', '#946246', '#a57451'], left: ['#966347', '#8e5c42', '#9e6a4d'], right: ['#684534', '#603e30', '#704a36'] },
  subsoil: { top: ['#855741', '#7d503c'], left: ['#85563f', '#7e503b', '#8b5a42'], right: ['#56382d', '#50332a', '#5c3c2e'] },
  stone: { top: ['#65766e', '#5c6e67', '#6e7d75'], left: ['#485c56', '#425650', '#4e625b'], right: ['#2f4540', '#2b3f3a', '#334943'] },
  base: { top: ['#4d7a6c', '#426f64', '#5a8975', '#3c665d', '#477369'], left: ['#325e53', '#2d574e', '#38665a', '#2b544c'], right: ['#1c4038', '#193a33', '#20453b', '#183830'] },
  post: { top: ['#cb8e52', '#b97c48'], left: ['#a56b41', '#965f39', '#ad7044'], right: ['#70482e', '#653e29', '#7b5133'] },
  glow: { top: ['#fff0b5', '#ffe9a3', '#ffecab'], left: ['#ffdd8b', '#ffd67d', '#ffe19a', '#ffd27a'], right: ['#f6aa52', '#f1a14b', '#f7b25a', '#ee9b49'] },
  roof: { top: ['#82b37e', '#73a779', '#8fbb86', '#6da172'], left: ['#4e876d', '#467d66', '#578e72'], right: ['#2d6254', '#285a4e', '#32695a'] },
  gold: { top: ['#ffe19a'], left: ['#f6b555', '#f3ad51'], right: ['#c78336'] },
};

const hash = (x, y, z, salt = 0) => {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(salt, 1274126177)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};

export function heroArt() {
  const voxels = new Map();
  const key = (x, y, z) => `${x},${y},${z}`;
  const put = (x, y, z, material) => voxels.set(key(x, y, z), { x, y, z, material });

  // Floating island: rounded lush top, warm soil, tapered slate underside.
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) {
    const r2 = x * x + z * z;
    if (r2 <= 21) put(x, 0, z, "grass");
    if (r2 <= 16.5) put(x, -1, z, "dirt");
    if (r2 <= 9.5) put(x, -2, z, "subsoil");
    if (r2 <= 4.5) put(x, -3, z, "stone");
  }

  // Plinth, warm lantern core in a bronze cage, mossy roof, golden finial.
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) {
    put(x, 1, z, "base");
    put(x, 6, z, "roof");
  }
  for (let y = 2; y <= 5; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) {
    const corner = Math.abs(x) === 2 && Math.abs(z) === 2;
    put(x, y, z, corner ? "post" : "glow");
  }
  put(0, 7, 0, "gold");
  for (const [dx, dz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) put(dx, 7, dz, "roof");

  const c = Math.cos(Math.PI / 6);
  const U = 27;
  const CX = 360;
  const CY = 296;
  const proj = (x, y, z) => [(CX + (x - z) * c * U).toFixed(1), (CY + ((x + z) / 2 - y) * U).toFixed(1)];
  const poly = pts => "M" + pts.map(([x, z]) => proj(x, 0, z).join(" ")).join("L") + "Z";
  // Points here are given as [horizontalX, horizontalZ]; y is passed separately.
  const facePath = (points, y) => "M" + points.map(([x, z]) => { const p = proj(x, y, z); return p.join(" "); }).join("L") + "Z";
  const pick = (arr, h) => arr[h % arr.length];

  const sorted = [...voxels.values()].sort((a, b) => (a.x + a.y + a.z) - (b.x + b.y + b.z) || a.y - b.y || a.x - b.x);
  const shapes = [];
  for (const v of sorted) {
    const { x, y, z, material } = v;
    const m = materials[material];
    const d = 0.5;
    // +Y top face
    if (!voxels.has(key(x, y + 1, z))) {
      const color = pick(m.top, hash(x, y, z, 1));
      shapes.push(`<path class="art-face v-top" style="--c:${color}" d="${facePath([[x-d,z-d],[x+d,z-d],[x+d,z+d],[x-d,z+d]], y+d)}"/>`);
    }
    // +X right face
    if (!voxels.has(key(x + 1, y, z))) {
      const color = pick(m.right, hash(x, y, z, 2));
      const pts = [[x+d,y+d,z-d],[x+d,y+d,z+d],[x+d,y-d,z+d],[x+d,y-d,z-d]];
      shapes.push(`<path class="art-face v-right" style="--c:${color}" d="M${pts.map(p=>proj(...p).join(" ")).join("L")}Z"/>`);
    }
    // +Z left face
    if (!voxels.has(key(x, y, z + 1))) {
      const color = pick(m.left, hash(x, y, z, 3));
      const pts = [[x-d,y+d,z+d],[x+d,y+d,z+d],[x+d,y-d,z+d],[x-d,y-d,z+d]];
      shapes.push(`<path class="art-face v-left" style="--c:${color}" d="M${pts.map(p=>proj(...p).join(" ")).join("L")}Z"/>`);
    }
  }

  // Floating fireflies / pixel stars around the exhibit.
  const flies = [
    { x: 143, y: 224, s: 1.15, cls: "fly-a", color: "#ffd98a" },
    { x: 174, y: 347, s: 0.8, cls: "fly-b", color: "#a5e4c1" },
    { x: 221, y: 147, s: 0.7, cls: "fly-c", color: "#ffe6ad" },
    { x: 539, y: 171, s: 1.0, cls: "fly-b", color: "#ffd98a" },
    { x: 577, y: 304, s: 1.2, cls: "fly-c", color: "#a9e8c4" },
    { x: 512, y: 398, s: 0.78, cls: "fly-a", color: "#ffe2a0" },
    { x: 131, y: 391, s: 0.56, cls: "fly-a", color: "#a9e8c4" },
    { x: 608, y: 219, s: 0.55, cls: "fly-b", color: "#ffe2a0" },
  ];
  const flyMarkup = flies.map(f => {
    const r = 5.5 * f.s;
    return `<g transform="translate(${f.x} ${f.y})"><g class="firefly ${f.cls}" fill="${f.color}"><circle r="${(r * 2.5).toFixed(1)}" opacity=".10"/><circle r="${(r * 1.45).toFixed(1)}" opacity=".18"/><rect x="${(-r).toFixed(1)}" y="${(-r).toFixed(1)}" width="${(r*2).toFixed(1)}" height="${(r*2).toFixed(1)}"/></g></g>`;
  }).join("");

  return `<svg class="hero-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 580" role="img" aria-labelledby="hero-art-title hero-art-desc">
    <title id="hero-art-title">原创等距体素插画：一座浮空草地小岛上的苔藓灯</title>
    <desc id="hero-art-desc">深绿色石座托着一盏琥珀色的灯，青铜框架与苔绿色屋顶环绕发光的灯芯，周围漂浮着萤火。它呼应教程里的苔藓灯与翠羽短刃，是手绘设定稿而非软件截图。</desc>
    <defs>
      <radialGradient id="lantern-halo" cx="50%" cy="55%" r="50%"><stop offset="0" stop-color="#ffd173" stop-opacity=".34"/><stop offset=".46" stop-color="#ffc65e" stop-opacity=".12"/><stop offset="1" stop-color="#ffc65e" stop-opacity="0"/></radialGradient>
      <pattern id="stage-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#ecf0d4" opacity=".10"/></pattern>
    </defs>
    <rect width="720" height="580" fill="url(#stage-dots)"/>
    <ellipse cx="360" cy="311" rx="238" ry="207" fill="url(#lantern-halo)" class="art-halo"/>
    <ellipse cx="360" cy="505" rx="131" ry="16" fill="#061510" opacity=".48" class="art-shadow"/>
    <g class="art-voxels">${shapes.join("")}</g>
    <g class="art-flies" aria-hidden="true">${flyMarkup}</g>
  </svg>`;
}
