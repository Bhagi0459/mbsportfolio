import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  viewChildren,
} from '@angular/core';
import { TechIcon } from '../../shared/components/tech-icon/tech-icon';

interface Point3 {
  x: number;
  y: number;
  z: number;
}

/**
 * A 3D sphere of skill tags, built with plain CSS transforms (no WebGL).
 * Tags sit on a Fibonacci sphere; each frame the sphere is rotated and every
 * tag gets a translate3d plus depth-based scale/opacity/blur, so the back of
 * the sphere recedes. It drifts on its own, follows the pointer, and can be
 * dragged to spin. Pauses off-screen; static under reduced motion.
 */
@Component({
  selector: 'app-skill-globe',
  standalone: true,
  imports: [TechIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="globe" (pointerdown)="onDown($event)">
      @for (item of items(); track item) {
        <span #tag class="tag"><app-tech-icon [name]="item" />{{ item }}</span>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 340px;
      touch-action: pan-y;
    }
    .globe {
      position: absolute;
      inset: 0;
      cursor: grab;
      user-select: none;
    }
    .globe:active {
      cursor: grabbing;
    }
    .tag {
      position: absolute;
      left: 50%;
      top: 50%;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.35rem 0.7rem;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: color-mix(in srgb, var(--surface-2) 85%, transparent);
      font-size: 0.8rem;
      font-weight: 600;
      white-space: nowrap;
      color: var(--text);
      will-change: transform, opacity;
      pointer-events: none;
    }
  `,
})
export class SkillGlobe {
  readonly items = input.required<readonly string[]>();
  private readonly tags = viewChildren<ElementRef<HTMLElement>>('tag');
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  private spinX = 0.0016;
  private spinY = 0.004;
  private dragging = false;
  private last = { x: 0, y: 0 };

  constructor() {
    afterNextRender(() => this.start());
  }

  onDown(e: PointerEvent): void {
    this.dragging = true;
    this.last = { x: e.clientX, y: e.clientY };
  }

  private start(): void {
    const tags = this.tags().map((t) => t.nativeElement);
    const n = tags.length;
    if (!n) return;

    // Fibonacci sphere: evenly spread unit vectors.
    const points: Point3[] = tags.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = Math.PI * (3 - Math.sqrt(5)) * i;
      return { x: Math.cos(t) * r, y, z: Math.sin(t) * r };
    });

    const hostEl = this.host.nativeElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let radius = 150;
    const measure = () => {
      radius = Math.min(hostEl.clientWidth, hostEl.clientHeight) * 0.4;
    };
    measure();

    const draw = () => {
      for (let i = 0; i < n; i++) {
        const p = points[i];
        const depth = (p.z + 1) / 2; // 0 = back, 1 = front
        const scale = 0.6 + depth * 0.55;
        const el = tags[i];
        el.style.transform = `translate(-50%, -50%) translate3d(${(p.x * radius).toFixed(1)}px, ${(p.y * radius).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = (0.2 + depth * 0.8).toFixed(2);
        el.style.filter = depth < 0.35 ? `blur(${((0.35 - depth) * 5).toFixed(1)}px)` : 'none';
        el.style.zIndex = String(Math.round(depth * 100));
      }
    };

    const rotate = (ax: number, ay: number) => {
      const cx = Math.cos(ax);
      const sx = Math.sin(ax);
      const cy = Math.cos(ay);
      const sy = Math.sin(ay);
      for (const p of points) {
        // rotate around X
        const y1 = p.y * cx - p.z * sx;
        const z1 = p.y * sx + p.z * cx;
        // rotate around Y
        const x2 = p.x * cy + z1 * sy;
        const z2 = -p.x * sy + z1 * cy;
        p.x = x2;
        p.y = y1;
        p.z = z2;
      }
    };

    draw();
    if (reduceMotion) return;

    const onMove = (e: PointerEvent) => {
      if (this.dragging) {
        this.spinY = (e.clientX - this.last.x) * 0.006;
        this.spinX = -(e.clientY - this.last.y) * 0.006;
        this.last = { x: e.clientX, y: e.clientY };
        return;
      }
      // Hovering steers the drift toward the pointer.
      const rect = hostEl.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        return;
      }
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      this.spinY += (px * 0.03 - this.spinY) * 0.1;
      this.spinX += (-py * 0.03 - this.spinX) * 0.1;
    };
    const onUp = () => (this.dragging = false);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);

    let raf = 0;
    let running = false;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!this.dragging) {
        // Ease back toward a gentle idle drift.
        this.spinX += (0.0016 - this.spinX) * 0.02;
        this.spinY += (0.004 - this.spinY) * 0.02;
      }
      rotate(this.spinX, this.spinY);
      draw();
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        tick();
      } else if (!entry.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(hostEl);
    const ro = new ResizeObserver(measure);
    ro.observe(hostEl);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    });
  }
}
