import * as THREE from 'three';

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawEye(ctx, x, y, lookUp = true) {
  ctx.fillStyle = '#fffaf6';
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2230';
  ctx.beginPath();
  ctx.ellipse(x, y + (lookUp ? -2 : 1), 7.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - 3, y - 6, 3.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawMan(ctx, pose) {
  ctx.clearRect(0, 0, 512, 896);
  ctx.save();
  ctx.translate(256, 40);

  ctx.fillStyle = 'rgba(8, 10, 20, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 800, 92, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#151b2c';
  roundRect(ctx, -58, 560, 46, 210, 18);
  ctx.fill();
  roundRect(ctx, 12, 560, 46, 210, 18);
  ctx.fill();
  ctx.fillStyle = '#0d111b';
  ctx.beginPath();
  ctx.ellipse(-35, 778, 34, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(35, 778, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1b2744';
  ctx.beginPath();
  ctx.moveTo(-92, 300);
  ctx.quadraticCurveTo(-118, 430, -86, 575);
  ctx.lineTo(86, 575);
  ctx.quadraticCurveTo(118, 430, 92, 300);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d9e7f5';
  ctx.beginPath();
  ctx.moveTo(-28, 318);
  ctx.lineTo(0, 430);
  ctx.lineTo(28, 318);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#7fe3ff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-70, 332);
  ctx.quadraticCurveTo(0, 358, 70, 332);
  ctx.stroke();

  const armRaise = pose === 'confess' ? -1.15 : -0.18;
  ctx.save();
  ctx.translate(86, 330);
  ctx.rotate(armRaise);
  ctx.fillStyle = '#1b2744';
  roundRect(ctx, -16, 0, 34, 150, 16);
  ctx.fill();
  ctx.fillStyle = '#f0cbb3';
  ctx.beginPath();
  ctx.arc(1, 158, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(-86, 330);
  ctx.rotate(0.22);
  ctx.fillStyle = '#1b2744';
  roundRect(ctx, -18, 0, 34, 150, 16);
  ctx.fill();
  ctx.fillStyle = '#f0cbb3';
  ctx.beginPath();
  ctx.arc(-1, 158, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#f0cbb3';
  roundRect(ctx, -22, 268, 44, 42, 16);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 188, 92, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1b1622';
  ctx.beginPath();
  ctx.ellipse(0, 150, 96, 78, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-78, 188, 28, 52, 0.2, 0, Math.PI * 2);
  ctx.ellipse(78, 188, 28, 52, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-70, 150);
  ctx.quadraticCurveTo(-20, 188, 8, 146);
  ctx.quadraticCurveTo(40, 186, 74, 152);
  ctx.quadraticCurveTo(20, 128, -70, 150);
  ctx.fill();

  drawEye(ctx, -32, 196, true);
  drawEye(ctx, 32, 196, true);

  ctx.fillStyle = 'rgba(240, 163, 168, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-52, 226, 16, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(52, 226, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#d98996';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 236, 18, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

function drawWoman(ctx, pose) {
  ctx.clearRect(0, 0, 512, 896);
  ctx.save();
  ctx.translate(256, 36);

  ctx.fillStyle = 'rgba(8, 10, 20, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 804, 96, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2a1b24';
  ctx.beginPath();
  ctx.moveTo(-78, 210);
  ctx.quadraticCurveTo(-150, 360, -118, 560);
  ctx.quadraticCurveTo(-70, 500, -62, 300);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(78, 210);
  ctx.quadraticCurveTo(150, 360, 118, 560);
  ctx.quadraticCurveTo(70, 500, 62, 300);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f3d0be';
  roundRect(ctx, -46, 575, 34, 190, 16);
  ctx.fill();
  roundRect(ctx, 12, 575, 34, 190, 16);
  ctx.fill();
  ctx.fillStyle = '#6d3d4d';
  ctx.beginPath();
  ctx.ellipse(-29, 774, 30, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(29, 774, 30, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d9a0b4';
  ctx.beginPath();
  ctx.moveTo(-70, 360);
  ctx.quadraticCurveTo(-120, 500, -108, 590);
  ctx.lineTo(108, 590);
  ctx.quadraticCurveTo(120, 500, 70, 360);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f4e6ea';
  ctx.beginPath();
  ctx.moveTo(-86, 292);
  ctx.quadraticCurveTo(-108, 390, -78, 455);
  ctx.lineTo(78, 455);
  ctx.quadraticCurveTo(108, 390, 86, 292);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f0c27a';
  ctx.beginPath();
  ctx.ellipse(0, 318, 28, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(84, 328);
  ctx.rotate(pose === 'confess' ? 0.55 : 0.2);
  ctx.fillStyle = '#f4e6ea';
  roundRect(ctx, -14, 0, 30, 142, 15);
  ctx.fill();
  ctx.fillStyle = '#f3d0be';
  ctx.beginPath();
  ctx.arc(1, 150, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(-84, 328);
  ctx.rotate(pose === 'confess' ? -0.7 : -0.22);
  ctx.fillStyle = '#f4e6ea';
  roundRect(ctx, -16, 0, 30, 142, 15);
  ctx.fill();
  ctx.fillStyle = '#f3d0be';
  ctx.beginPath();
  ctx.arc(-1, 150, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#f3d0be';
  roundRect(ctx, -20, 262, 40, 40, 16);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 186, 90, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2a1b24';
  ctx.beginPath();
  ctx.ellipse(0, 150, 98, 82, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-78, 148);
  ctx.quadraticCurveTo(-10, 196, 18, 150);
  ctx.quadraticCurveTo(48, 198, 80, 150);
  ctx.quadraticCurveTo(10, 122, -78, 148);
  ctx.fill();

  ctx.fillStyle = '#f0c27a';
  ctx.beginPath();
  ctx.arc(62, 128, 12, 0, Math.PI * 2);
  ctx.fill();

  drawEye(ctx, -30, 196, true);
  drawEye(ctx, 30, 196, true);

  ctx.strokeStyle = '#1a1218';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-30, 184, 16, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(30, 184, 16, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();

  ctx.fillStyle = 'rgba(242, 160, 176, 0.58)';
  ctx.beginPath();
  ctx.ellipse(-50, 226, 16, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(50, 226, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#d98996';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 236, 17, 0.18 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

function makeTexture(drawer, pose) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 896;
  drawer(canvas.getContext('2d'), pose);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createFigure(drawer, kind) {
  const group = new THREE.Group();
  const idleMap = makeTexture(drawer, 'idle');
  const confessMap = makeTexture(drawer, 'confess');
  const material = new THREE.SpriteMaterial({
    map: idleMap,
    transparent: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.58, 2.76, 1);
  sprite.center.set(0.5, 0.02);
  group.add(sprite);
  group.userData = {
    kind,
    sprite,
    idleMap,
    confessMap,
    body: sprite,
    head: sprite,
    rightArm: sprite,
    leftArm: sprite,
  };
  return group;
}

export function createMan() {
  const root = createFigure(drawMan, 'him');
  root.name = 'chao-pan';
  return root;
}

export function createWoman() {
  const root = createFigure(drawWoman, 'her');
  root.name = 'pan-xu';
  return root;
}

export function updateCharacterIdle(character, time, confessing) {
  const { sprite, idleMap, confessMap, kind } = character.userData;
  sprite.material.map = confessing ? confessMap : idleMap;
  sprite.material.needsUpdate = true;
  const bob = Math.sin(time * 1.5 + (kind === 'her' ? 0.7 : 0)) * 0.025;
  sprite.position.y = bob;
  sprite.material.rotation = Math.sin(time * 0.8 + (kind === 'her' ? 1 : 0)) * 0.015;
}
