import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';

/** Elements the inspector will snap to — the nearest match under the pointer wins. */
const TARGETS = 'h1, h2, h3, .btn, .chip, .pill, .word-pill, .stack-icon, .mk-link, .tile, img';

/**
 * Designer-tool cursor layer, shown on fine pointers only:
 * - an "inspect" box (like a design tool's selection) that glides onto
 *   whatever element is under the pointer, with corner handles and a
 *   `tag.class  W × H` label;
 * - a trailing ring that follows the cursor and swells over links/buttons.
 *
 * Purely decorative and pointer-events: none, so it never blocks clicks.
 * Everything is written straight to the DOM inside one rAF loop — no change
 * detection runs per frame. Disabled under prefers-reduced-motion.
 */
@Component({
  selector: 'app-inspect-overlay',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #box class="box">
      <i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>
      <span #label class="label"></span>
    </div>
    <div #ring class="ring"></div>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 45;
      pointer-events: none;
      display: none;
    }
    :host(.on) {
      display: block;
    }
    .box {
      position: absolute;
      left: 0;
      top: 0;
      border: 1px solid var(--inspect);
      background: color-mix(in srgb, var(--inspect) 6%, transparent);
      opacity: 0;
      transition: opacity 200ms ease;
      will-change: transform, width, height;
    }
    .box.show {
      opacity: 1;
    }
    .h {
      position: absolute;
      width: 7px;
      height: 7px;
      background: #fff;
      border: 1px solid var(--inspect);
    }
    .tl { left: -4px; top: -4px; }
    .tr { right: -4px; top: -4px; }
    .bl { left: -4px; bottom: -4px; }
    .br { right: -4px; bottom: -4px; }
    .label {
      position: absolute;
      left: -1px;
      top: -24px;
      padding: 2px 6px;
      border-radius: 3px;
      background: var(--inspect);
      color: #fff;
      font-family: var(--font-mono);
      font-size: 10.5px;
      line-height: 16px;
      white-space: nowrap;
    }
    .label.below {
      top: auto;
      bottom: -24px;
    }
    .ring {
      position: absolute;
      left: 0;
      top: 0;
      width: 34px;
      height: 34px;
      margin: -17px 0 0 -17px;
      border-radius: 50%;
      border: 1.5px solid var(--accent);
      opacity: 0;
      transition:
        width 300ms cubic-bezier(0.16, 1, 0.3, 1),
        height 300ms cubic-bezier(0.16, 1, 0.3, 1),
        margin 300ms cubic-bezier(0.16, 1, 0.3, 1),
        background-color 300ms ease,
        opacity 300ms ease;
    }
    .ring.show {
      opacity: 0.9;
    }
    .ring.hot {
      width: 64px;
      height: 64px;
      margin: -32px 0 0 -32px;
      background: rgba(var(--accent-rgb), 0.14);
    }
  `,
})
export class InspectOverlay {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private readonly label = viewChild.required<ElementRef<HTMLElement>>('label');
  private readonly ring = viewChild.required<ElementRef<HTMLElement>>('ring');

  constructor() {
    afterNextRender(() => this.start());
  }

  private start(): void {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    this.host.nativeElement.classList.add('on');

    const box = this.box().nativeElement;
    const label = this.label().nativeElement;
    const ring = this.ring().nativeElement;

    const mouse = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    // Animated box geometry, eased toward the target's rect each frame.
    const cur = { x: 0, y: 0, w: 0, h: 0 };
    let target: Element | null = null;
    let lastLabelFor: Element | null = null;
    let moved = false;
    let raf = 0;

    const pick = () => {
      const el = document.elementFromPoint(mouse.x, mouse.y);
      const hit = el?.closest(TARGETS) ?? null;
      // Leave the floating nav alone — it would fight with the page beneath.
      target = hit && !hit.closest('app-nav') ? hit : null;
      ring.classList.toggle('hot', !!el?.closest('a, button'));
    };

    const describe = (el: Element, w: number, h: number) => {
      const cls = [...el.classList].find((c) => !['reveal', 'is-visible', 'tile', 'is-tilting', 'seq'].includes(c));
      return `${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}  ${Math.round(w)} × ${Math.round(h)}`;
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);

      ringPos.x += (mouse.x - ringPos.x) * 0.2;
      ringPos.y += (mouse.y - ringPos.y) * 0.2;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;

      if (moved) {
        pick();
        moved = false;
      }

      if (!target) {
        box.classList.remove('show');
        return;
      }
      const r = target.getBoundingClientRect();
      const k = 0.25;
      cur.x += (r.left - cur.x) * k;
      cur.y += (r.top - cur.y) * k;
      cur.w += (r.width - cur.w) * k;
      cur.h += (r.height - cur.h) * k;
      box.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
      box.style.width = `${cur.w}px`;
      box.style.height = `${cur.h}px`;
      box.classList.add('show');

      if (target !== lastLabelFor) {
        lastLabelFor = target;
        label.textContent = describe(target, r.width, r.height);
        label.classList.toggle('below', r.top < 90);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (mouse.x < 0) {
        // First move: jump straight there instead of sliding in from the corner.
        ringPos.x = e.clientX;
        ringPos.y = e.clientY;
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      moved = true;
      ring.classList.add('show');
    };
    const onScroll = () => (moved = true);
    const onLeave = () => {
      target = null;
      ring.classList.remove('show');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    frame();

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    });
  }
}
