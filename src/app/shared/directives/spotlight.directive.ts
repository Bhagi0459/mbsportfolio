import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/**
 * Turns the host into an interactive bento tile:
 * - a cursor-following spotlight (`--mx` / `--my`, painted by `.tile::before`)
 * - a 3D tilt toward the pointer (`--rx` / `--ry`, used by `.tile`'s transform)
 *
 * Tilt strength scales down with tile width, so a full-width tile leans a
 * few degrees while a small one leans more. Touch devices and
 * prefers-reduced-motion get the static tile.
 */
@Directive({
  selector: '[appSpotlight]',
  standalone: true,
  host: {
    class: 'tile',
  },
})
export class SpotlightDirective {
  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly enabled =
    typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
  private readonly canTilt =
    this.enabled && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  private static readonly MAX_DEG = 9;

  @HostListener('pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (!this.enabled) return;
    const host = this.el.nativeElement;
    const rect = host.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    host.style.setProperty('--mx', `${x}px`);
    host.style.setProperty('--my', `${y}px`);

    if (!this.canTilt) return;
    const strength = SpotlightDirective.MAX_DEG * Math.min(1, 360 / rect.width);
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    host.classList.add('is-tilting');
    host.style.setProperty('--rx', `${(-py * strength).toFixed(2)}deg`);
    host.style.setProperty('--ry', `${(px * strength).toFixed(2)}deg`);
    host.style.setProperty('--gx', `${(100 - (px + 0.5) * 100).toFixed(1)}%`);
  }

  @HostListener('pointerleave')
  onPointerLeave(): void {
    const host = this.el.nativeElement;
    host.classList.remove('is-tilting');
    host.style.setProperty('--rx', '0deg');
    host.style.setProperty('--ry', '0deg');
  }
}
