import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type CameraPreset = 'perspective' | 'elevation' | 'plan';

interface HeroScene3DProps {
  preset: CameraPreset;
}

const CAMERA_TARGETS: Record<
  CameraPreset,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  perspective: { pos: [7.6, 5.2, 8.8], look: [0.2, 1.35, 0] },
  elevation: { pos: [0.4, 2.2, 11.4], look: [0.2, 1.5, 0] },
  plan: { pos: [0.4, 12.2, 2.8], look: [0.2, 0.2, 0] },
};

// Pre-allocated math helpers outside render loop (zero per-frame GC)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0.2, 1.35, 0);
const _dummy = new THREE.Object3D();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

function createTravertineTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#CFC6B8';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal sedimentary veining
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 512 + Math.sin(i * 0.7) * 4;
    const alpha = 0.04 + (i % 7) * 0.015;
    ctx.fillStyle = i % 3 === 0 ? `rgba(244,241,236,${alpha})` : `rgba(122,108,89,${alpha})`;
    ctx.fillRect(0, y, 512, 1 + (i % 4));
  }
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 18 + Math.random() * 64;
    ctx.fillStyle = 'rgba(92,80,66,0.06)';
    ctx.fillRect(x, y, w, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createWalnutTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#4B2F22';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 220; i++) {
    const x = (i / 220) * 512;
    const wave = Math.sin(i * 0.19) * 3;
    ctx.strokeStyle =
      i % 5 === 0
        ? 'rgba(28,16,11,0.34)'
        : i % 2 === 0
          ? 'rgba(104,68,48,0.22)'
          : 'rgba(60,36,24,0.25)';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(x + wave, 0);
    ctx.bezierCurveTo(x - wave, 170, x + wave * 1.4, 340, x, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGraniteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#191B1F';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const s = 1 + Math.random() * 1.6;
    const tone = Math.random();
    if (tone > 0.92) ctx.fillStyle = 'rgba(201,164,110,0.16)';
    else if (tone > 0.55) ctx.fillStyle = 'rgba(255,255,255,0.06)';
    else ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(x, y, s, s);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  grad.addColorStop(0, 'rgba(201,164,110,0.28)');
  grad.addColorStop(0.42, 'rgba(201,164,110,0.08)');
  grad.addColorStop(1, 'rgba(10,11,13,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBlueprintGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 1024);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(201,164,110,0.16)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let i = 0; i <= 1024; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Major floorplan datum axes
  ctx.strokeStyle = 'rgba(201,164,110,0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(192, 224, 640, 576);
  ctx.beginPath();
  ctx.moveTo(192, 544);
  ctx.lineTo(544, 544);
  ctx.lineTo(544, 224);
  ctx.stroke();

  // Registration crosses
  ctx.strokeStyle = 'rgba(244,241,236,0.5)';
  ctx.lineWidth = 2;
  const marks: [number, number][] = [
    [192, 224],
    [832, 224],
    [192, 800],
    [832, 800],
    [544, 544],
  ];
  for (const [mx, my] of marks) {
    ctx.beginPath();
    ctx.moveTo(mx - 12, my);
    ctx.lineTo(mx + 12, my);
    ctx.moveTo(mx, my - 12);
    ctx.lineTo(mx, my + 12);
    ctx.stroke();
  }

  // Subtle dimension arcs
  ctx.strokeStyle = 'rgba(201,164,110,0.3)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(512, 512, 420, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Fade outer edge via destination-in mask
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createRadialGradient(512, 512, 160, 512, 512, 505);
  mask.addColorStop(0, 'rgba(255,255,255,1)');
  mask.addColorStop(0.75, 'rgba(255,255,255,0.65)');
  mask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function HeroScene3D({ preset }: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef<CameraPreset>(preset);
  const [webglFailed, setWebglFailed] = useState<boolean>(() => !isWebGLSupported());

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !isWebGLSupported()) {
      setWebglFailed(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = false; // Zero-lag rule: no heavy real-time shadow maps
    renderer.setClearColor(0x0a0b0d, 1);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0b0d);
    scene.fog = new THREE.FogExp2(0x0a0b0d, 0.048);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    const initial = CAMERA_TARGETS[presetRef.current];
    camera.position.set(initial.pos[0], initial.pos[1], initial.pos[2]);
    _currentLook.set(initial.look[0], initial.look[1], initial.look[2]);
    camera.lookAt(_currentLook);

    // Procedural studio environment map for crisp metallic and glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Strictly lightweight lighting rig: 1 ambient light + 1 warm directional light
    const ambientLight = new THREE.AmbientLight(0xd9e1ec, 0.52);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffe5c2, 2.35);
    directionalLight.position.set(7, 11, 8);
    scene.add(directionalLight);

    // Procedural textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const travertineTex = createTravertineTexture(maxAniso);
    const walnutTex = createWalnutTexture(maxAniso);
    const graniteTex = createGraniteTexture(maxAniso);
    const glowTex = createSoftGlowTexture();
    const gridTex = createBlueprintGridTexture(maxAniso);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // PBR Materials inspired by the real project photos (obsidian granite, warm travertine, walnut, smoked glass, brass)
    const travertineMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: travertineTex,
        color: 0xe6dfd4,
        roughness: 0.72,
        metalness: 0.06,
      }),
    );

    const graniteMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: graniteTex,
        color: 0x262930,
        roughness: 0.28,
        metalness: 0.32,
      }),
    );

    const walnutMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: walnutTex,
        color: 0x7b523e,
        roughness: 0.64,
        metalness: 0.04,
      }),
    );

    const brassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc9a46e,
        roughness: 0.22,
        metalness: 0.92,
      }),
    );

    const glassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xdce4ee,
        transparent: true,
        opacity: 0.16,
        roughness: 0.08,
        metalness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        depthWrite: false,
      }),
    );

    const edgeBrassMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xc9a46e,
        transparent: true,
        opacity: 0.55,
      }),
    );

    const edgeSoftMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xf4f1ec,
        transparent: true,
        opacity: 0.22,
      }),
    );

    // Master architectural group (pivots cleanly around center)
    const archGroup = new THREE.Group();
    scene.add(archGroup);

    // 1. Blueprint floorplan plane with glowing grid (polygonOffset prevents z-fighting)
    const gridPlaneGeo = trackGeo(new THREE.PlaneGeometry(14, 14));
    const gridPlaneMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: gridTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const gridPlane = new THREE.Mesh(gridPlaneGeo, gridPlaneMat);
    gridPlane.rotation.x = -Math.PI / 2;
    gridPlane.position.y = 0.02;
    archGroup.add(gridPlane);

    // 2. Soft volumetric-style glow disc beneath structure (contact lighting mood)
    const glowPlaneGeo = trackGeo(new THREE.PlaneGeometry(10.5, 10.5));
    const glowPlaneMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const glowPlane = new THREE.Mesh(glowPlaneGeo, glowPlaneMat);
    glowPlane.rotation.x = -Math.PI / 2;
    glowPlane.position.y = 0.01;
    archGroup.add(glowPlane);

    // Helper for crisp architectural slabs with optional wireframe trim
    const addArchitecturalBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      edgeMat?: THREE.LineBasicMaterial,
      parent: THREE.Object3D = archGroup,
      renderOrder = 0,
    ) => {
      const geo = trackGeo(new THREE.BoxGeometry(w, h, d));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.renderOrder = renderOrder;
      parent.add(mesh);
      if (edgeMat) {
        const edges = trackGeo(new THREE.EdgesGeometry(geo));
        const line = new THREE.LineSegments(edges, edgeMat);
        mesh.add(line);
      }
      return mesh;
    };

    // 3. Base plinth slab (dark obsidian granite foundation inspired by countertop)
    addArchitecturalBox(5.6, 0.22, 4.4, 0, 0.11, 0, graniteMat, edgeBrassMat);

    // 4. Stepped travertine entry terrace
    addArchitecturalBox(3.8, 0.18, 2.5, -0.7, 0.31, 0.85, travertineMat, edgeSoftMat);

    // 5. Rear structural travertine L-wall (primary architectural anchor)
    addArchitecturalBox(4.8, 2.7, 0.26, -0.1, 1.56, -1.65, travertineMat, edgeSoftMat);
    addArchitecturalBox(0.26, 2.7, 3.1, -2.38, 1.56, -0.22, travertineMat, edgeSoftMat);

    // 6. Floating cantilevered travertine canopy roof slab
    const canopyGroup = new THREE.Group();
    archGroup.add(canopyGroup);
    addArchitecturalBox(5.4, 0.2, 3.7, 0.2, 3.04, -0.18, travertineMat, edgeBrassMat, canopyGroup);
    // Warm recessed brass trim band around canopy edge
    addArchitecturalBox(5.46, 0.045, 3.76, 0.2, 2.95, -0.18, brassMat, undefined, canopyGroup);

    // 7. Dark walnut fluted vertical architectural screen (inspired by vanity & wardrobe panels)
    const louverGroup = new THREE.Group();
    archGroup.add(louverGroup);
    const louverCount = 9;
    for (let i = 0; i < louverCount; i++) {
      const lx = -1.9 + i * 0.2;
      addArchitecturalBox(0.085, 2.66, 0.16, lx, 1.56, -1.42, walnutMat, undefined, louverGroup);
    }

    // 8. Interior modular kitchen island massing (dark granite top + ivory cabinetry block)
    addArchitecturalBox(2.25, 0.72, 0.92, 0.55, 0.58, 0.2, travertineMat, edgeSoftMat);
    addArchitecturalBox(2.42, 0.09, 1.06, 0.55, 0.985, 0.2, graniteMat, edgeBrassMat);
    // Subtle brushed brass kickplate strip under island
    addArchitecturalBox(2.15, 0.06, 0.84, 0.55, 0.25, 0.2, brassMat);

    // 9. Vertical walnut wardrobe / column core block on right flank
    addArchitecturalBox(1.15, 2.55, 0.65, 1.68, 1.48, -1.2, walnutMat, edgeSoftMat);

    // 10. Structural brushed brass columns
    const columnGeo = trackGeo(new THREE.BoxGeometry(0.08, 2.8, 0.08));
    const columnPositions: [number, number, number][] = [
      [2.52, 1.56, 1.35],
      [2.52, 1.56, -1.55],
      [-0.52, 1.56, 1.35],
    ];
    for (const [cx, cy, cz] of columnPositions) {
      const col = new THREE.Mesh(columnGeo, brassMat);
      col.position.set(cx, cy, cz);
      archGroup.add(col);
    }

    // 11. Floating translucent glass facade planes (renderOrder after opaques)
    const frontGlass = addArchitecturalBox(2.96, 2.68, 0.04, 1.0, 1.56, 1.35, glassMat, edgeBrassMat, archGroup, 2);
    const sideGlass = addArchitecturalBox(0.04, 2.68, 2.84, 2.52, 1.56, -0.1, glassMat, edgeSoftMat, archGroup, 2);

    // 12. Floating upper mezzanine/drafting plane (subtle animated hover accent)
    const floatPlaneGroup = new THREE.Group();
    archGroup.add(floatPlaneGroup);
    addArchitecturalBox(3.1, 0.05, 1.75, 0.72, 3.68, -0.35, glassMat, edgeBrassMat, floatPlaneGroup, 3);
    addArchitecturalBox(1.25, 0.07, 0.9, -0.95, 3.92, -0.78, travertineMat, edgeBrassMat, floatPlaneGroup);

    // 13. Subtle metallic floating reference beacon ring
    const ringGeo = trackGeo(new THREE.TorusGeometry(4.15, 0.014, 12, 96));
    const ringMesh = new THREE.Mesh(ringGeo, brassMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = 0.06;
    archGroup.add(ringMesh);

    // 14. Instanced floating architectural survey nodes (high perf single draw call)
    const nodeCount = 36;
    const nodeGeo = trackGeo(new THREE.OctahedronGeometry(0.042, 0));
    const nodeMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xc9a46e,
        transparent: true,
        opacity: 0.65,
      }),
    );
    const nodeInstances = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const nodeSeeds: { x: number; y: number; z: number; phase: number; speed: number }[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = 3.2 + (i % 5) * 0.62;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = 0.5 + ((i * 37) % 100) * 0.038;
      nodeSeeds.push({ x, y, z, phase: i * 0.85, speed: 0.4 + (i % 4) * 0.14 });
      _dummy.position.set(x, y, z);
      _dummy.scale.setScalar(0.75 + (i % 3) * 0.3);
      _dummy.updateMatrix();
      nodeInstances.setMatrixAt(i, _dummy.matrix);
    }
    nodeInstances.instanceMatrix.needsUpdate = true;
    nodeInstances.computeBoundingSphere();
    archGroup.add(nodeInstances);

    // Pre-compile shaders on real GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Offset sculpture subtly to the right on desktop so left hero typography has clean contrast
    const updateArchPosition = (w: number) => {
      archGroup.position.x = w >= 1024 ? 1.7 : 0;
      archGroup.position.y = w >= 1024 ? -0.35 : -0.5;
    };
    updateArchPosition(width);

    // Interactive state refs
    let mouseX = 0;
    let mouseY = 0;
    let scrollFactor = 0;
    let gyroX = 0;
    let gyroY = 0;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let isLost = false;
    let frameId = 0;
    let isTimer = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onScroll = () => {
      const vh = window.innerHeight || 1;
      scrollFactor = Math.min(Math.max(window.scrollY / vh, 0), 1.4);
    };

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        gyroX = THREE.MathUtils.clamp(e.gamma / 30, -1, 1);
        gyroY = THREE.MathUtils.clamp((e.beta - 40) / 30, -1, 1);
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      updateArchPosition(w);
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isInView && !isLost) {
        lastTime = performance.now();
        scheduleNext();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      isLost = true;
      cancelLoop();
    };

    const onContextRestored = () => {
      isLost = false;
      lastTime = performance.now();
      scheduleNext();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInView = entry.isIntersecting;
        if (isInView && isTabVisible && !isLost) {
          lastTime = performance.now();
          scheduleNext();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const cancelLoop = () => {
      if (frameId) {
        if (isTimer) clearTimeout(frameId);
        else cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            isTimer = true;
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            isTimer = true;
            frameId = window.setTimeout(cb, 80);
          }
        };
        isTimer = true;
        frameId = window.setTimeout(poll, 5);
      } else {
        isTimer = true;
        frameId = window.setTimeout(cb, 80);
      }
    };

    const scheduleNext = () => {
      if (!isInView || !isTabVisible || isLost) return;
      cancelLoop();
      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        isTimer = false;
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    const renderFrame = () => {
      if (!isInView || !isTabVisible || isLost) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!prefersReducedMotion) {
        elapsed += dt;
      }

      const activeTarget = CAMERA_TARGETS[presetRef.current];
      const inputX = mouseX || gyroX * 0.65;
      const inputY = mouseY || gyroY * 0.65;

      // Damped camera target tracking + parallax
      _targetPos.set(
        activeTarget.pos[0] + inputX * 1.15,
        activeTarget.pos[1] - inputY * 0.6 + scrollFactor * 0.9,
        activeTarget.pos[2] - scrollFactor * 0.5,
      );
      _targetLook.set(activeTarget.look[0], activeTarget.look[1], activeTarget.look[2]);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 3.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 3.2, dt);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, 4.0, dt);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, 4.0, dt);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, 4.0, dt);
      camera.lookAt(_currentLook);

      // Gentle architectural turntable drift + scroll rotation
      const targetRotY =
        (prefersReducedMotion ? 0 : Math.sin(elapsed * 0.22) * 0.16) +
        scrollFactor * 0.34 -
        inputX * 0.08;
      archGroup.rotation.y = THREE.MathUtils.damp(archGroup.rotation.y, targetRotY, 2.8, dt);

      // Subtle breathing lift on floating mezzanine & glass accents
      const lift = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.65) * 0.065;
      floatPlaneGroup.position.y = lift;
      frontGlass.position.y = 1.56 + lift * 0.2;
      sideGlass.position.y = 1.56 - lift * 0.15;

      // Drift survey nodes smoothly
      if (!prefersReducedMotion) {
        for (let i = 0; i < nodeCount; i++) {
          const s = nodeSeeds[i];
          _dummy.position.set(
            s.x,
            s.y + Math.sin(elapsed * s.speed + s.phase) * 0.14,
            s.z,
          );
          _dummy.rotation.y = elapsed * 0.45 + s.phase;
          _dummy.scale.setScalar(0.75 + (i % 3) * 0.25);
          _dummy.updateMatrix();
          nodeInstances.setMatrixAt(i, _dummy.matrix);
        }
        nodeInstances.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
      scheduleNext();
    };

    // Draw first frame immediately and kick off loop
    renderer.render(scene, camera);
    scheduleNext();

    return () => {
      cancelLoop();
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('deviceorientation', onDeviceOrientation);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      travertineTex.dispose();
      walnutTex.dispose();
      graniteTex.dispose();
      glowTex.dispose();
      gridTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className="absolute inset-0 arch-grid-bg bg-[#0A0B0D] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 68% 46%, rgba(201,164,110,0.18) 0%, rgba(75,47,34,0.14) 28%, rgba(10,11,13,0) 64%)',
          }}
        />
        <div className="hidden lg:block absolute right-[12%] top-1/2 -translate-y-1/2 w-[380px] h-[300px] border border-[#C9A46E]/35 rotate-[-6deg] bg-gradient-to-br from-[#1B1D22]/80 to-[#0E0F12]/80">
          <div className="absolute -top-6 -left-6 w-full h-full border border-[#F4F1EC]/15 bg-[#C9A46E]/5" />
          <div className="absolute bottom-8 left-8 w-44 h-24 border border-[#C9A46E]/45 bg-[#17191D]/90" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full overflow-hidden"
      aria-hidden="true"
    />
  );
}
