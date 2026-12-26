import * as THREE from 'three';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { createMan, createWoman, updateCharacterIdle } from './characters.js';

const SKY_VERT = `
varying vec3 vDir;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vDir = normalize(world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const SKY_FRAG = `
precision highp float;
varying vec3 vDir;
uniform float uTime;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + 11.7;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec3 dir = normalize(vDir);
  float h = dir.y;
  vec3 zenith = vec3(0.012, 0.02, 0.055);
  vec3 horizon = vec3(0.05, 0.07, 0.14);
  vec3 col = mix(horizon, zenith, smoothstep(-0.15, 0.72, h));

  float milky = exp(-pow(dot(dir, normalize(vec3(0.25, 0.18, -0.95))) * 2.4, 2.0));
  float clouds = fbm(dir * 3.2 + vec3(uTime * 0.008, 0.0, uTime * 0.005));
  col += vec3(0.18, 0.22, 0.42) * milky * clouds * 0.7;

  float nebA = fbm(dir * 2.1 + 4.0);
  float nebB = fbm(dir * 3.4 - 8.0);
  col += vec3(0.28, 0.08, 0.32) * smoothstep(0.48, 0.82, nebA) * 0.28;
  col += vec3(0.05, 0.22, 0.3) * smoothstep(0.52, 0.86, nebB) * 0.22;

  float horizonGlow = exp(-abs(h + 0.02) * 7.0);
  col += vec3(0.12, 0.16, 0.28) * horizonGlow * 0.35;
  gl_FragColor = vec4(col, 1.0);
}
`;

const STAR_VERT = `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
varying vec3 vColor;
varying float vTwinkle;
uniform float uTime;
uniform float uPixelRatio;
void main() {
  vColor = aColor;
  vTwinkle = 0.55 + 0.45 * sin(uTime * (1.2 + aPhase) + aPhase * 6.2831);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * uPixelRatio * (180.0 / -mv.z) * (0.75 + vTwinkle * 0.45);
  gl_Position = projectionMatrix * mv;
}
`;

const STAR_FRAG = `
precision highp float;
varying vec3 vColor;
varying float vTwinkle;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float core = smoothstep(0.5, 0.0, d);
  float glow = smoothstep(0.5, 0.12, d);
  float alpha = pow(core, 1.4) * vTwinkle;
  vec3 col = vColor * (0.65 + glow * 1.4);
  gl_FragColor = vec4(col, alpha);
}
`;

const MOON_VERT = `
varying vec3 vNormal;
varying vec3 vWorld;
varying vec2 vUv;
void main() {
  vUv = uv;
  vNormal = normalize(normalMatrix * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const MOON_FRAG = `
precision highp float;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec2 vUv;
uniform vec3 uLightDir;
uniform float uTime;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.07;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec3 n = normalize(vNormal);
  float ndl = clamp(dot(n, normalize(uLightDir)), 0.0, 1.0);
  float maria = fbm(vUv * 6.0);
  float craters = fbm(vUv * 18.0);
  float pits = smoothstep(0.62, 0.9, fbm(vUv * 28.0));
  vec3 base = mix(vec3(0.72, 0.68, 0.58), vec3(0.93, 0.88, 0.74), maria);
  base -= pits * 0.18;
  base -= (1.0 - craters) * 0.08;
  float wrap = ndl * 0.82 + 0.18;
  vec3 lit = base * wrap;
  float rim = pow(1.0 - max(dot(n, vec3(0.0, 0.0, 1.0)), 0.0), 2.4);
  lit += vec3(0.55, 0.78, 1.0) * rim * 0.18;
  lit += vec3(1.0, 0.86, 0.62) * pow(ndl, 6.0) * 0.1;
  gl_FragColor = vec4(lit * 0.82, 1.0);
}
`;

const GLOW_VERT = `
varying vec3 vNormal;
void main() {
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const GLOW_FRAG = `
precision highp float;
varying vec3 vNormal;
uniform vec3 uColor;
uniform float uIntensity;
void main() {
  float f = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.2);
  gl_FragColor = vec4(uColor, clamp(f * uIntensity, 0.0, 1.0));
}
`;

function isMobile() {
  return window.matchMedia('(max-width: 720px), (pointer: coarse)').matches;
}

function makeStarField(count, radius) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const palette = [
    new THREE.Color('#f7f3ea'),
    new THREE.Color('#d7ecff'),
    new THREE.Color('#ffe6b8'),
    new THREE.Color('#c9d7ff'),
    new THREE.Color('#ffd6ea'),
  ];

  for (let i = 0; i < count; i += 1) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = radius * (0.72 + Math.random() * 0.28);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) * 0.92 + 1.2;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    const color = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
    sizes[i] = Math.random() > 0.92 ? 2.8 + Math.random() * 2.4 : 0.7 + Math.random() * 1.5;
    phases[i] = Math.random();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: STAR_VERT,
    fragmentShader: STAR_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return new THREE.Points(geometry, material);
}

function makeLabel(text, kind) {
  const el = document.createElement('div');
  el.className = `nameplate ${kind}`;
  el.textContent = text;
  const obj = new CSS2DObject(el);
  obj.position.set(0, 2.52, 0);
  return obj;
}

export function createExperience({ canvas, labelRoot, onMoonPick }) {
  const mobile = isMobile();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !mobile,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setClearColor('#050814', 1);

  const labelRenderer = new CSS2DRenderer({ element: labelRoot });
  labelRenderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#070b18', 0.018);

  const camera = new THREE.PerspectiveCamera(mobile ? 58 : 48, window.innerWidth / window.innerHeight, 0.1, 200);
  const cameraHome = new THREE.Vector3(0, mobile ? 1.62 : 1.48, mobile ? 7.6 : 6.5);
  const lookHome = new THREE.Vector3(0, mobile ? 1.55 : 1.28, 0.2);
  camera.position.copy(cameraHome);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(90, 48, 32),
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  );
  scene.add(sky);

  const stars = makeStarField(mobile ? 2200 : 4800, 70);
  scene.add(stars);

  const moonBase = new THREE.Vector3(mobile ? 0.1 : 1.35, mobile ? 5.15 : 5.05, -7.6);
  const moonGroup = new THREE.Group();
  moonGroup.position.copy(moonBase);
  scene.add(moonGroup);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 64, 64),
    new THREE.ShaderMaterial({
      uniforms: {
        uLightDir: { value: new THREE.Vector3(-0.45, 0.25, 0.85).normalize() },
        uTime: { value: 0 },
      },
      vertexShader: MOON_VERT,
      fragmentShader: MOON_FRAG,
    }),
  );
  moonGroup.add(moon);

  const moonHit = new THREE.Mesh(
    new THREE.SphereGeometry(2.05, 16, 16),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  moonGroup.add(moonHit);

  const moonGlow = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 32, 32),
    new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#f3e0b0') },
        uIntensity: { value: 0.42 },
      },
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    }),
  );
  moonGroup.add(moonGlow);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(2.7, 32, 32),
    new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#8fd4ff') },
        uIntensity: { value: 0.16 },
      },
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    }),
  );
  moonGroup.add(halo);

  const ringMat = new THREE.MeshBasicMaterial({
    color: '#9fe7ff',
    transparent: true,
    opacity: 0.42,
  });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.012, 8, 160), ringMat);
  ringA.rotation.x = Math.PI / 2.4;
  moonGroup.add(ringA);
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(2.62, 0.008, 8, 160),
    new THREE.MeshBasicMaterial({ color: '#f0d7a4', transparent: true, opacity: 0.28 }),
  );
  ringB.rotation.x = Math.PI / 1.9;
  ringB.rotation.y = 0.4;
  moonGroup.add(ringB);

  const moonLight = new THREE.PointLight('#f4e2b8', 8, 40, 1.6);
  moonLight.position.copy(moonGroup.position);
  scene.add(moonLight);
  scene.add(new THREE.HemisphereLight('#9eb7ff', '#1a1420', 0.7));
  const fill = new THREE.DirectionalLight('#d7e7ff', 0.7);
  fill.position.set(-3, 4, 5);
  scene.add(fill);

  const hill = new THREE.Mesh(
    new THREE.SphereGeometry(9, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({
      color: '#141b2c',
      roughness: 0.88,
      metalness: 0.06,
      emissive: '#1a2438',
      emissiveIntensity: 0.35,
    }),
  );
  hill.scale.set(1.7, 0.2, 1.2);
  hill.position.set(0, -1.78, 1.8);
  scene.add(hill);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(10, 64),
    new THREE.MeshStandardMaterial({
      color: '#101624',
      roughness: 0.86,
      metalness: 0.12,
      emissive: '#182033',
      emissiveIntensity: 0.28,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.001;
  scene.add(ground);

  const orbit = new THREE.Mesh(
    new THREE.RingGeometry(1.55, 1.62, 80),
    new THREE.MeshBasicMaterial({
      color: '#9fe7ff',
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    }),
  );
  orbit.rotation.x = -Math.PI / 2;
  orbit.position.y = 0.02;
  scene.add(orbit);

  const ridge = new THREE.Mesh(
    new THREE.SphereGeometry(14, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: '#080c16', roughness: 1, metalness: 0 }),
  );
  ridge.scale.set(1.8, 0.18, 0.7);
  ridge.position.set(0, -2.15, -8);
  scene.add(ridge);

  const man = createMan();
  man.position.set(mobile ? -0.78 : -1.05, 0.02, 0.55);
  man.scale.setScalar(mobile ? 0.88 : 1);
  man.add(makeLabel('超 潘', 'him'));
  scene.add(man);

  const woman = createWoman();
  woman.position.set(mobile ? 0.78 : 1.05, 0.02, 0.55);
  woman.scale.setScalar(mobile ? 0.88 : 1);
  woman.add(makeLabel('盘旭', 'her'));
  scene.add(woman);

  const moteCount = mobile ? 80 : 160;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i += 1) {
    motePos[i * 3] = (Math.random() - 0.5) * 10;
    motePos[i * 3 + 1] = Math.random() * 5;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }
  const motes = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(motePos, 3)),
    new THREE.PointsMaterial({
      color: '#f7e7c0',
      size: 0.035,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(motes);

  const giftCount = 90;
  const giftPos = new Float32Array(giftCount * 3);
  const giftGeo = new THREE.BufferGeometry();
  giftGeo.setAttribute('position', new THREE.BufferAttribute(giftPos, 3));
  const gift = new THREE.Points(
    giftGeo,
    new THREE.PointsMaterial({
      color: '#ffe9b8',
      size: 0.08,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(gift);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    mobile ? 0.22 : 0.32,
    0.42,
    0.88,
  );
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const clock = new THREE.Clock();
  let confessing = false;
  let confessT = 0;
  let running = true;
  let shooting = null;

  function spawnShootingStar() {
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-1.8, -0.5, 0),
    ]);
    const line = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color: '#f7f1de', transparent: true, opacity: 0.9 }),
    );
    line.position.set((Math.random() - 0.2) * 10, 6 + Math.random() * 3, -10 - Math.random() * 6);
    scene.add(line);
    shooting = { line, life: 0 };
  }

  function resize() {
    const w = Math.max(1, canvas.clientWidth || window.innerWidth);
    const h = Math.max(1, canvas.clientHeight || window.innerHeight);
    const nowMobile = w <= 720;
    camera.aspect = w / h;
    camera.fov = nowMobile ? 58 : 48;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.setSize(w, h);
    labelRenderer.setSize(w, h);
    stars.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    cameraHome.set(0, nowMobile ? 1.62 : 1.48, nowMobile ? 7.6 : 6.5);
    lookHome.set(0, nowMobile ? 1.55 : 1.28, 0.2);
    moonBase.set(nowMobile ? 0.1 : 1.35, nowMobile ? 5.15 : 5.05, -7.6);
    moonGroup.position.copy(moonBase);
    moonLight.position.copy(moonGroup.position);
    man.position.x = nowMobile ? -0.78 : -1.05;
    woman.position.x = nowMobile ? 0.78 : 1.05;
    man.scale.setScalar(nowMobile ? 0.88 : 1);
    woman.scale.setScalar(nowMobile ? 0.88 : 1);
  }

  function onPointerMove(event) {
    const point = event.touches ? event.touches[0] : event;
    const rect = canvas.getBoundingClientRect();
    pointer.tx = ((point.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.ty = ((point.clientY - rect.top) / rect.height) * 2 - 1;
  }

  function pickMoon(event) {
    const point = event.changedTouches ? event.changedTouches[0] : event;
    const rect = canvas.getBoundingClientRect();
    pointerNdc.x = ((point.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((point.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObject(moonHit, false);
    if (hits.length) onMoonPick?.();
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerMove);
  canvas.addEventListener('click', pickMoon);
  window.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);

  function setConfessing(next) {
    confessing = next;
    confessT = 0;
    gift.material.opacity = next ? 0.95 : 0;
    bloom.strength = next ? (mobile ? 0.38 : 0.5) : mobile ? 0.22 : 0.32;
    moonGlow.material.uniforms.uIntensity.value = next ? 0.7 : 0.42;
  }

  function updateGift(dt) {
    if (!confessing) return;
    confessT += dt;
    const positions = gift.geometry.attributes.position.array;
    const start = moonGroup.position;
    const end = woman.position.clone().add(new THREE.Vector3(0, 1.15, 0.2));
    for (let i = 0; i < giftCount; i += 1) {
      const t = (confessT * 0.35 + i / giftCount) % 1;
      const wobble = Math.sin(t * 12 + i) * 0.12;
      positions[i * 3] = THREE.MathUtils.lerp(start.x, end.x, t) + wobble;
      positions[i * 3 + 1] = THREE.MathUtils.lerp(start.y, end.y, t) + Math.sin(t * Math.PI) * 0.8;
      positions[i * 3 + 2] = THREE.MathUtils.lerp(start.z, end.z, t);
    }
    gift.geometry.attributes.position.needsUpdate = true;
  }

  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    sky.material.uniforms.uTime.value = t;
    stars.material.uniforms.uTime.value = t;
    stars.rotation.y = t * 0.008;
    moon.rotation.y = t * 0.03;
    moonGroup.position.set(moonBase.x, moonBase.y + Math.sin(t * 0.4) * 0.08, moonBase.z);
    moonLight.position.copy(moonGroup.position);
    ringA.rotation.z = t * 0.12;
    ringB.rotation.z = -t * 0.08;
    motes.rotation.y = t * 0.02;
    motes.position.y = Math.sin(t * 0.3) * 0.08;

    updateCharacterIdle(man, t, confessing);
    updateCharacterIdle(woman, t, confessing);
    updateGift(dt);

    if (!shooting && Math.random() < 0.004) spawnShootingStar();
    if (shooting) {
      shooting.life += dt;
      shooting.line.position.x -= dt * 6.5;
      shooting.line.position.y -= dt * 1.8;
      shooting.line.material.opacity = Math.max(0, 0.9 - shooting.life * 1.1);
      if (shooting.life > 0.9) {
        scene.remove(shooting.line);
        shooting.line.geometry.dispose();
        shooting.line.material.dispose();
        shooting = null;
      }
    }

    const targetCam = cameraHome.clone();
    const targetLook = lookHome.clone();
    if (confessing) {
      targetCam.set(0, mobile ? 1.72 : 1.58, mobile ? 6.4 : 5.5);
      targetLook.set(0.05, 1.45, -0.2);
    }
    targetCam.x += pointer.x * 0.55;
    targetCam.y += -pointer.y * 0.22;
    targetLook.x += pointer.x * 0.35;
    targetLook.y += -pointer.y * 0.18;
    camera.position.lerp(targetCam, 0.045);
    camera.lookAt(targetLook);

    composer.render();
    labelRenderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  resize();
  frame();

  return {
    confess() {
      setConfessing(true);
    },
    reset() {
      setConfessing(false);
    },
    dispose() {
      running = false;
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerMove);
      canvas.removeEventListener('click', pickMoon);
      window.removeEventListener('resize', resize);
      window.visualViewport?.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
