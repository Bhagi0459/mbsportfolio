import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';
import { LaptopScreen } from './laptop-screen';

type Three = typeof import('three');
type Vec3 = InstanceType<Three['Vector3']>;

/**
 * Interactive WebGL desk scene for the hero: a laptop that opens on load and
 * types out Angular + GenAI code on its screen, a desk lamp throwing warm
 * light and soft shadows, a steaming mug and a small plant.
 *
 * - Three.js (and two of its addons) load with dynamic imports, so they land
 *   in a lazy chunk and never block first paint.
 * - Eases toward the pointer, drag to turn it, click the lamp to switch it.
 * - Pauses when off-screen or when the tab is hidden; a single still frame
 *   with the code fully typed under prefers-reduced-motion.
 * - Re-reads the accent colours whenever the theme changes.
 */
@Component({
  selector: 'app-hero-scene',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host {
      display: block;
      position: relative;
      opacity: 0;
      transition: opacity 1.4s cubic-bezier(0.16, 1, 0.3, 1);
    }
    :host(.live) {
      opacity: 1;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      cursor: grab;
      touch-action: pan-y;
    }
    canvas.over-lamp {
      cursor: pointer;
    }
    canvas:active {
      cursor: grabbing;
    }
  `,
  host: { '[class.live]': 'live()' },
})
export class HeroScene {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService);
  private readonly destroyRef = inject(DestroyRef);

  /** Flips true once the first frame is drawn, fading the canvas in. */
  readonly live = signal(false);

  private applyTheme: (() => void) | null = null;
  private destroyed = false;

  constructor() {
    this.destroyRef.onDestroy(() => (this.destroyed = true));
    afterNextRender(() => {
      this.init().catch(() => {
        // No WebGL (old device, blocked GPU): the hero still works without the scene.
      });
    });
    effect(() => {
      this.theme.theme();
      this.applyTheme?.();
    });
  }

  private async init(): Promise<void> {
    const [THREE, { RoundedBoxGeometry }, { RoomEnvironment }] = await Promise.all([
      import('three'),
      import('three/addons/geometries/RoundedBoxGeometry.js'),
      import('three/addons/environments/RoomEnvironment.js'),
    ]);
    if (this.destroyed) return;

    const canvas = this.canvas().nativeElement;
    const host = canvas.parentElement as HTMLElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- Renderer, scene, camera ---------------------------------------------
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    // Variance shadow maps blur nicely, so the desk shadows fall off softly
    // instead of ending in hard dark edges.
    renderer.shadowMap.type = THREE.VSMShadowMap;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const lookAt = new THREE.Vector3(0, 0.95, 0);

    const world = new THREE.Group();
    scene.add(world);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x1a1712, 0.35);
    scene.add(hemi);

    // A rod (cylinder) between two points — used for the lamp arms.
    const up = new THREE.Vector3(0, 1, 0);
    const rod = (a: Vec3, b: Vec3, r: number, mat: InstanceType<Three['Material']>) => {
      const dir = b.clone().sub(a);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), 16), mat);
      mesh.position.copy(a).add(b).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(up, dir.normalize());
      mesh.castShadow = true;
      return mesh;
    };

    // Soft round sprite shared by glows, dust and steam.
    const dot = document.createElement('canvas');
    dot.width = dot.height = 64;
    const dctx = dot.getContext('2d')!;
    const grad = dctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.5)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    dctx.fillStyle = grad;
    dctx.fillRect(0, 0, 64, 64);
    const dotTex = new THREE.CanvasTexture(dot);

    // ---- Laptop ----------------------------------------------------------------
    const alu = new THREE.MeshStandardMaterial({ color: 0x2b2b30, metalness: 0.85, roughness: 0.32 });
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x101012, metalness: 0.2, roughness: 0.65 });
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x060607, metalness: 0.3, roughness: 0.35 });
    const padMat = new THREE.MeshStandardMaterial({ color: 0x232328, metalness: 0.6, roughness: 0.25 });

    const laptop = new THREE.Group();
    world.add(laptop);

    const base = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.12, 2.2, 4, 0.05), alu);
    base.position.y = 0.06;
    base.castShadow = true;
    base.receiveShadow = true;
    laptop.add(base);

    const COLS = 14;
    const ROWS = 5;
    const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.165, 0.03, 0.165), keyMat, COLS * ROWS);
    const m4 = new THREE.Matrix4();
    for (let r = 0; r < ROWS; r++) {
      for (let col = 0; col < COLS; col++) {
        m4.makeTranslation(-1.3 + col * 0.2, 0.128, -0.88 + r * 0.2);
        keys.setMatrixAt(r * COLS + col, m4);
      }
    }
    keys.receiveShadow = true;
    laptop.add(keys);

    const pad = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.62), padMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, 0.122, 0.6);
    laptop.add(pad);

    // Lid hinges on the back edge of the base.
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.12, -1.07);
    laptop.add(lidPivot);

    const lid = new THREE.Mesh(new RoundedBoxGeometry(3.2, 2.1, 0.08, 4, 0.04), alu);
    lid.position.y = 1.05;
    lid.castShadow = true;
    lidPivot.add(lid);

    const bezel = new THREE.Mesh(new THREE.PlaneGeometry(3.08, 1.98), bezelMat);
    bezel.position.set(0, 1.05, 0.041);
    lidPivot.add(bezel);

    const screen = new LaptopScreen();
    const screenTex = new THREE.CanvasTexture(screen.canvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.92, 1.825), screenMat);
    screenMesh.position.set(0, 1.07, 0.043);
    lidPivot.add(screenMesh);

    // Cool spill from the screen onto the keyboard.
    const screenGlow = new THREE.PointLight(0x9fb4ff, 1.6, 4, 2);
    screenGlow.position.set(0, 0.9, 0.7);
    lidPivot.add(screenGlow);

    laptop.rotation.y = -0.3;
    laptop.position.set(-0.25, 0, 0.2);

    // ---- Desk lamp ----------------------------------------------------------------
    const lamp = new THREE.Group();
    lamp.position.set(2.45, 0, -1.05);
    world.add(lamp);

    const lampMetal = new THREE.MeshStandardMaterial({ color: 0x1b1b1e, metalness: 0.7, roughness: 0.35 });
    const shadeMat = new THREE.MeshStandardMaterial({ color: 0xf2c14e, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide });

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 40), lampMetal);
    lampBase.position.y = 0.04;
    lampBase.castShadow = true;
    lamp.add(lampBase);

    const p0 = new THREE.Vector3(0, 0.08, 0);
    const p1 = new THREE.Vector3(-0.2, 1.75, -0.05);
    const head = new THREE.Vector3(-1.05, 2.35, 0.3);
    lamp.add(rod(p0, p1, 0.035, lampMetal), rod(p1, head, 0.03, lampMetal));
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 20), shadeMat);
    joint.position.copy(p1);
    lamp.add(joint);

    // Aim the shade's open end at the laptop.
    const aim = laptop.position.clone().sub(lamp.position).add(new THREE.Vector3(0, 0.4, 0));
    const shadeDir = aim.clone().sub(head).normalize();
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.55, 40, 1, true), shadeMat);
    shade.position.copy(head);
    shade.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), shadeDir);
    shade.castShadow = true;
    lamp.add(shade);

    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 20), bulbMat);
    bulb.position.copy(head).addScaledVector(shadeDir, 0.12);
    lamp.add(bulb);

    const glowMat = new THREE.SpriteMaterial({
      map: dotTex,
      color: 0xffc46b,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(1.6);
    glow.position.copy(bulb.position).addScaledVector(shadeDir, 0.15);
    lamp.add(glow);

    const spot = new THREE.SpotLight(0xffc477, 60, 0, 0.62, 0.65, 2);
    spot.position.copy(bulb.position);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    spot.shadow.bias = -0.0006;
    spot.shadow.radius = 14;
    spot.shadow.blurSamples = 20;
    lamp.add(spot);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.copy(aim);
    lamp.add(spotTarget);
    spot.target = spotTarget;

    // ---- Mug with steam ---------------------------------------------------------------
    const mugMat = new THREE.MeshStandardMaterial({ color: 0xff5a36, roughness: 0.45, metalness: 0.05 });
    const mug = new THREE.Group();
    mug.position.set(2.05, 0, 1.15);
    world.add(mug);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.5, 32), mugMat);
    cup.position.y = 0.25;
    cup.castShadow = true;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 12, 24, Math.PI), mugMat);
    handle.position.set(0.24, 0.27, 0);
    handle.rotation.z = -Math.PI / 2;
    handle.castShadow = true;
    const coffee = new THREE.Mesh(
      new THREE.CircleGeometry(0.215, 32),
      new THREE.MeshStandardMaterial({ color: 0x2a1608, roughness: 0.2 }),
    );
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.47;
    mug.add(cup, handle, coffee);

    const steam = Array.from({ length: 6 }, (_, i) => {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: dotTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }),
      );
      s.userData['phase'] = i / 6;
      mug.add(s);
      return s;
    });

    // ---- Plant ----------------------------------------------------------------
    const plant = new THREE.Group();
    plant.position.set(-2.3, 0, -1.2);
    world.add(plant);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.22, 0.5, 32),
      new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.8 }),
    );
    pot.position.y = 0.25;
    pot.castShadow = true;
    plant.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.55 });
    const leafGeo = new THREE.SphereGeometry(1, 16, 12);
    for (let i = 0; i < 9; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      const a = (i / 9) * Math.PI * 2;
      const tilt = 0.35 + (i % 3) * 0.18;
      leaf.scale.set(0.09, 0.42 + (i % 2) * 0.12, 0.035);
      leaf.position.set(Math.cos(a) * 0.12, 0.75 + (i % 3) * 0.05, Math.sin(a) * 0.12);
      leaf.rotation.set(Math.sin(a) * tilt, -a, -Math.cos(a) * tilt);
      leaf.castShadow = true;
      plant.add(leaf);
    }

    // ---- Floor: shadows only, plus a fake warm pool of lamplight ----------------------
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.32 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    world.add(floor);

    const poolMat = new THREE.MeshBasicMaterial({
      map: dotTex,
      color: 0xffb347,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.5), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0.2, 0.005, 0.1);
    world.add(pool);

    // ---- Dust drifting in the lamp light ----------------------------------------------
    const DUST = 220;
    const dustPos = new Float32Array(DUST * 3);
    const dustSeed = new Float32Array(DUST);
    const headWorld = head.clone().add(lamp.position);
    const dustEnd = new THREE.Vector3(-0.3, 0.3, 0.2);
    for (let i = 0; i < DUST; i++) {
      const t = Math.random();
      const spread = 0.3 + t * 1.2;
      const p = headWorld.clone().lerp(dustEnd, t);
      dustPos[i * 3] = p.x + (Math.random() - 0.5) * spread;
      dustPos[i * 3 + 1] = p.y + (Math.random() - 0.5) * spread;
      dustPos[i * 3 + 2] = p.z + (Math.random() - 0.5) * spread;
      dustSeed[i] = Math.random() * 10;
    }
    const dustGeo = new THREE.BufferGeometry();
    const dustAttr = new THREE.BufferAttribute(dustPos, 3);
    dustGeo.setAttribute('position', dustAttr);
    const dustMat = new THREE.PointsMaterial({
      size: 0.035,
      map: dotTex,
      color: 0xffd9a0,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    world.add(new THREE.Points(dustGeo, dustMat));

    // ---- Loop state ---------------------------------------------------------------------
    const clock = new THREE.Clock();
    let raf = 0;
    let running = false;
    let visible = true;
    let rotY = 0;
    let openT = 0;
    const LID_OPEN = -0.24;
    const LID_CLOSED = Math.PI / 2 - 0.04;
    const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
    const render = () => renderer.render(scene, camera);

    // ---- Theme ----------------------------------------------------------------------
    this.applyTheme = () => {
      const css = getComputedStyle(document.documentElement);
      const light = document.documentElement.getAttribute('data-theme') === 'light';
      shadeMat.color.set(css.getPropertyValue('--accent').trim() || '#f2c14e');
      mugMat.color.set(css.getPropertyValue('--accent-2').trim() || '#ff5a36');
      hemi.intensity = light ? 1.1 : 0.35;
      scene.environmentIntensity = light ? 0.9 : 0.35;
      floorMat.opacity = light ? 0.13 : 0.32;
      poolMat.opacity = light ? 0.12 : 0.35;
      renderer.toneMappingExposure = light ? 1.05 : 1.15;
      if (!running) render();
    };

    // ---- Lamp switch ------------------------------------------------------------------
    let lampOn = true;
    let lampLevel = 1;
    const applyLamp = () => {
      spot.intensity = 60 * lampLevel;
      bulbMat.color.setRGB(0.25 + 0.75 * lampLevel, 0.22 + 0.72 * lampLevel, 0.18 + 0.6 * lampLevel);
      glowMat.opacity = lampLevel;
      dustMat.opacity = 0.6 * lampLevel;
      pool.visible = lampLevel > 0.02;
    };

    // ---- Interaction ------------------------------------------------------------------
    const pointer = { x: 0, y: 0 };
    const ndc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const drag = { active: false, lastX: 0, spin: 0, moved: 0 };

    const hitsLamp = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObject(lamp, true).length > 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (drag.active) {
        drag.spin += (e.clientX - drag.lastX) * 0.006;
        drag.moved += Math.abs(e.clientX - drag.lastX);
        drag.lastX = e.clientX;
      }
    };
    const onCanvasMove = (e: PointerEvent) => {
      if (!drag.active) canvas.classList.toggle('over-lamp', hitsLamp(e));
    };
    const onPointerDown = (e: PointerEvent) => {
      drag.active = true;
      drag.lastX = e.clientX;
      drag.moved = 0;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (drag.active && drag.moved < 4 && e.target === canvas && hitsLamp(e)) {
        lampOn = !lampOn;
        if (!running) {
          lampLevel = lampOn ? 1 : 0;
          applyLamp();
          render();
        }
      }
      drag.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointermove', onCanvasMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    // ---- Sizing --------------------------------------------------------------------
    // Fit the camera to the props themselves (not the big shadow floor), so
    // the lamp, laptop, mug and plant always sit fully inside the canvas.
    const props = new THREE.Box3();
    for (const g of [laptop, lamp, mug, plant]) props.expandByObject(g);
    const size = props.getSize(new THREE.Vector3());
    const center = props.getCenter(new THREE.Vector3());
    lookAt.copy(center);
    const viewDir = new THREE.Vector3(0.1, 0.42, 1).normalize();
    const tilt = Math.asin(viewDir.y);
    // Room for the pointer/drag swing: use the footprint's radius, not its width.
    const halfW = Math.hypot(size.x, size.z) / 2;
    const halfH = (size.y * Math.cos(tilt) + size.z * Math.sin(tilt)) / 2;

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const tanH = tanV * camera.aspect;
      const dist = Math.max(halfW / tanH, halfH / tanV) * 1.04;
      camera.position.copy(center).addScaledVector(viewDir, dist);
      camera.lookAt(lookAt);
      camera.updateProjectionMatrix();
      if (!running) render();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // ---- Loop ----------------------------------------------------------------------
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const scroll = Math.min(window.scrollY / window.innerHeight, 1.5);

      // Lid opens once on load, then the code starts typing.
      openT = Math.min(1, openT + dt / 1.8);
      lidPivot.rotation.x = LID_CLOSED + (LID_OPEN - LID_CLOSED) * easeOut(openT);
      if (openT > 0.7 && screen.advance(dt)) screenTex.needsUpdate = true;

      lampLevel += ((lampOn ? 1 : 0) - lampLevel) * 0.12;
      applyLamp();

      drag.spin *= 0.92;
      rotY += drag.spin * 0.1;
      world.rotation.y += (rotY + pointer.x * 0.3 + scroll * 0.5 - world.rotation.y) * 0.06;
      world.rotation.x += (pointer.y * 0.06 - world.rotation.x) * 0.06;

      // Dust drifts slowly; steam rises and fades.
      for (let i = 0; i < DUST; i++) {
        dustPos[i * 3] += Math.cos(t * 0.4 + dustSeed[i]) * 0.0012;
        dustPos[i * 3 + 1] += Math.sin(t * 0.6 + dustSeed[i]) * 0.0015;
      }
      dustAttr.needsUpdate = true;

      for (const s of steam) {
        const phase = s.userData['phase'] as number;
        const p = (t * 0.35 + phase) % 1;
        s.position.set(Math.sin(p * 6 + phase * 10) * 0.08, 0.55 + p * 1.1, 0);
        s.scale.setScalar(0.25 + p * 0.5);
        s.material.opacity = Math.sin(p * Math.PI) * 0.14;
      }

      render();
    };

    const start = () => {
      if (running || reduceMotion || !visible || document.hidden) return;
      running = true;
      clock.getDelta();
      tick();
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(host);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    // Redraw the screen once web fonts are ready so the code uses Geist Mono.
    document.fonts?.ready.then(() => {
      screen.draw();
      screenTex.needsUpdate = true;
      if (!running) render();
    });

    if (reduceMotion) {
      openT = 1;
      lidPivot.rotation.x = LID_OPEN;
      screen.finish();
    } else {
      lidPivot.rotation.x = LID_CLOSED;
      screen.draw();
    }
    screenTex.needsUpdate = true;
    applyLamp();
    this.applyTheme();
    resize();
    render();
    this.live.set(true);
    start();

    // ---- Cleanup ---------------------------------------------------------------------
    this.destroyRef.onDestroy(() => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointermove', onCanvasMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      scene.traverse((obj) => {
        const o = obj as InstanceType<Three['Mesh']>;
        o.geometry?.dispose();
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        mats.forEach((m) => m.dispose());
      });
      dotTex.dispose();
      screenTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      this.applyTheme = null;
    });
  }
}
