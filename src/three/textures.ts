import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 4,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export interface ProceduralTextureSet {
  grass: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
  paver: THREE.CanvasTexture;
  solar: THREE.CanvasTexture;
  sportsField: THREE.CanvasTexture;
  windowLight: THREE.CanvasTexture;
  windowDark: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. Lush campus grass with subtle mowing bands & organic grain
  const [gc, gctx] = makeCanvas(256, 256);
  gctx.fillStyle = '#2e5938';
  gctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    gctx.fillStyle = i % 2 === 0 ? 'rgba(65, 118, 72, 0.22)' : 'rgba(28, 56, 36, 0.18)';
    gctx.fillRect(i * 32, 0, 32, 256);
  }
  for (let i = 0; i < 2400; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 19341.123) % 1;
    const px = Math.abs(x) * 256;
    const py = Math.abs(y) * 256;
    gctx.fillStyle = i % 3 === 0 ? 'rgba(92,150,86,0.28)' : 'rgba(22,44,28,0.22)';
    gctx.fillRect(px, py, 2, 2);
  }
  const grass = finalizeTexture(gc, 28, 28, aniso, true);

  // 2. Smooth asphalt with subtle aggregate noise
  const [ac, actx] = makeCanvas(256, 256);
  actx.fillStyle = '#242c38';
  actx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const px = (Math.abs(Math.sin(i * 19.31) * 41234.1) % 1) * 256;
    const py = (Math.abs(Math.sin(i * 93.17) * 21783.7) % 1) * 256;
    const v = 30 + (i % 26);
    actx.fillStyle = `rgba(${v},${v + 4},${v + 12},0.35)`;
    actx.fillRect(px, py, 2, 2);
  }
  const asphalt = finalizeTexture(ac, 16, 16, aniso, true);

  // 3. Architectural stone walkway pavers
  const [pc, pctx] = makeCanvas(256, 256);
  pctx.fillStyle = '#6f7c8c';
  pctx.fillRect(0, 0, 256, 256);
  pctx.strokeStyle = 'rgba(28, 38, 52, 0.35)';
  pctx.lineWidth = 2;
  const tile = 32;
  for (let y = 0; y < 256; y += tile) {
    const offset = (y / tile) % 2 === 0 ? 0 : tile / 2;
    for (let x = -tile; x < 256 + tile; x += tile) {
      const shade = 112 + ((x * 7 + y * 13) & 15);
      pctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 17})`;
      pctx.fillRect(x + offset + 1, y + 1, tile - 2, tile - 2);
      pctx.strokeRect(x + offset, y, tile, tile);
    }
  }
  const paver = finalizeTexture(pc, 6, 6, aniso, true);

  // 4. Solar panel canopy grid
  const [sc, sctx] = makeCanvas(128, 128);
  sctx.fillStyle = '#0d2642';
  sctx.fillRect(0, 0, 128, 128);
  sctx.strokeStyle = '#38bdf8';
  sctx.globalAlpha = 0.28;
  sctx.lineWidth = 2;
  for (let i = 0; i <= 128; i += 16) {
    sctx.beginPath();
    sctx.moveTo(i, 0);
    sctx.lineTo(i, 128);
    sctx.stroke();
    sctx.beginPath();
    sctx.moveTo(0, i);
    sctx.lineTo(128, i);
    sctx.stroke();
  }
  sctx.globalAlpha = 1;
  const solar = finalizeTexture(sc, 4, 2, aniso, true);

  // 5. Football & cricket turf field markings
  const [fc, fctx] = makeCanvas(512, 768);
  fctx.fillStyle = '#1f6a3b';
  fctx.fillRect(0, 0, 512, 768);
  for (let y = 0; y < 768; y += 64) {
    fctx.fillStyle = (y / 64) % 2 === 0 ? 'rgba(54, 152, 82, 0.28)' : 'rgba(20, 74, 42, 0.18)';
    fctx.fillRect(0, y, 512, 64);
  }
  fctx.strokeStyle = 'rgba(255,255,255,0.85)';
  fctx.lineWidth = 5;
  fctx.strokeRect(36, 36, 440, 696);
  // Halfway line
  fctx.beginPath();
  fctx.moveTo(36, 384);
  fctx.lineTo(476, 384);
  fctx.stroke();
  // Center circle
  fctx.beginPath();
  fctx.arc(256, 384, 68, 0, Math.PI * 2);
  fctx.stroke();
  // Penalty boxes
  fctx.strokeRect(136, 36, 240, 108);
  fctx.strokeRect(136, 624, 240, 108);
  // Inner pitch rectangle
  fctx.fillStyle = 'rgba(210, 190, 145, 0.35)';
  fctx.fillRect(242, 326, 28, 116);
  const sportsField = finalizeTexture(fc, 1, 1, aniso, true);

  // 6. Architectural curtain-wall window grid (daytime sleek cyan)
  const [wdc, wdctx] = makeCanvas(256, 256);
  wdctx.fillStyle = '#0e293d';
  wdctx.fillRect(0, 0, 256, 256);
  const cols = 4;
  const rows = 4;
  const cw = 256 / cols;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const grad = wdctx.createLinearGradient(0, r * rh, 0, (r + 1) * rh);
      grad.addColorStop(0, '#3e8fb0');
      grad.addColorStop(0.45, '#1d5673');
      grad.addColorStop(1, '#12374c');
      wdctx.fillStyle = grad;
      wdctx.fillRect(c * cw + 4, r * rh + 6, cw - 8, rh - 14);
      // subtle sky highlight streak
      wdctx.fillStyle = 'rgba(186, 242, 255, 0.2)';
      wdctx.fillRect(c * cw + 6, r * rh + 8, (cw - 12) * 0.35, rh - 18);
    }
  }
  const windowDark = finalizeTexture(wdc, 2, 1, aniso, true);

  // 7. Window emissive texture for night mode warm lit interior offices
  const [wlc, wlctx] = makeCanvas(256, 256);
  wlctx.fillStyle = '#060c14';
  wlctx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hash = Math.abs(Math.sin((r * 7 + c * 13 + 3) * 43.13));
      if (hash > 0.34) {
        wlctx.fillStyle = hash > 0.72 ? '#ffd28a' : '#80e5ff';
        wlctx.fillRect(c * cw + 6, r * rh + 8, cw - 12, rh - 18);
      } else {
        wlctx.fillStyle = '#132638';
        wlctx.fillRect(c * cw + 6, r * rh + 8, cw - 12, rh - 18);
      }
    }
  }
  const windowLight = finalizeTexture(wlc, 2, 1, aniso, true);

  // 8. Architectural concrete subtle finish
  const [cc, cctx] = makeCanvas(256, 256);
  cctx.fillStyle = '#cfd7df';
  cctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const px = (Math.abs(Math.sin(i * 41.7) * 51123.1) % 1) * 256;
    const py = (Math.abs(Math.sin(i * 27.3) * 19231.9) % 1) * 256;
    cctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(90,108,128,0.12)';
    cctx.fillRect(px, py, 3, 2);
  }
  cctx.strokeStyle = 'rgba(110,126,144,0.18)';
  cctx.lineWidth = 1;
  for (let y = 0; y < 256; y += 64) {
    cctx.beginPath();
    cctx.moveTo(0, y);
    cctx.lineTo(256, y);
    cctx.stroke();
  }
  const concrete = finalizeTexture(cc, 2, 2, aniso, true);

  return {
    grass,
    asphalt,
    paver,
    solar,
    sportsField,
    windowLight,
    windowDark,
    concrete,
    dispose: () => {
      grass.dispose();
      asphalt.dispose();
      paver.dispose();
      solar.dispose();
      sportsField.dispose();
      windowLight.dispose();
      windowDark.dispose();
      concrete.dispose();
    },
  };
}

/**
 * Generates crisp floating DOM-style architectural callout label sprites in 3D space.
 */
export function createBuildingLabelSprite(
  title: string,
  accentHex = '#22d3ee',
  isSelected = false
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Rounded dark glass tag
  const x = 24;
  const y = 16;
  const w = canvas.width - 48;
  const h = 72;
  const r = 18;

  ctx.fillStyle = isSelected ? 'rgba(6, 36, 56, 0.96)' : 'rgba(8, 18, 33, 0.88)';
  ctx.strokeStyle = isSelected ? '#22d3ee' : 'rgba(148, 163, 184, 0.38)';
  ctx.lineWidth = isSelected ? 4 : 2;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Accent vertical pip inside left side
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(x + 28, y + h / 2, 7, 0, Math.PI * 2);
  ctx.fill();

  // Text
  ctx.font = '600 32px Outfit, DM Sans, system-ui, sans-serif';
  ctx.fillStyle = isSelected ? '#e0f2fe' : '#f1f5f9';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 50, y + h / 2 + 1, w - 72);

  // Small downward pointer triangle
  ctx.fillStyle = isSelected ? '#22d3ee' : 'rgba(8, 18, 33, 0.88)';
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 12, y + h);
  ctx.lineTo(canvas.width / 2 + 12, y + h);
  ctx.lineTo(canvas.width / 2, y + h + 16);
  ctx.closePath();
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(17, 3.7, 1);
  sprite.renderOrder = 20;
  return sprite;
}
