import { Directive, ElementRef, OnDestroy, inject, input, output } from '@angular/core';

@Directive({
  selector: '[appDashboardOrder]',
  host: {
    '(touchstart)': 'touchStart($event)',
    '(touchmove)': 'touchMove($event)',
    '(touchend)': 'touchEnd($event)',
    '(touchcancel)': 'finish(false)',
    '(mousedown)': 'mouseStart($event)',
    '(window:mousemove)': 'mouseMove($event)',
    '(window:mouseup)': 'finish(true)',
    '(window:blur)': 'finish(false)',
    '(keydown)': 'key($event)',
    '(dragstart)': 'preventNative($event)',
    '(contextmenu)': 'preventNative($event)',
  },
})
export class DashboardOrder implements OnDestroy {
  readonly disabled = input(false);
  readonly reordered = output<{ from: number; to: number }>();
  private readonly grid = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private hold?: ReturnType<typeof setTimeout>;
  private frame = 0;
  private active = false;
  private mouse = false;
  private cards: HTMLElement[] = [];
  private bounds: DOMRect[] = [];
  private from = -1;
  private to = -1;
  private startX = 0;
  private startY = 0;
  private scroll = 0;
  private x = 0;
  private y = 0;

  private index(target: EventTarget | null): number {
    if (
      this.disabled() ||
      !(target instanceof Element) ||
      target.closest('button,app-button,input,form')
    )
      return -1;
    return Array.from(this.grid.children).indexOf(target.closest('app-card')!);
  }

  protected key(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.finish(false);
    if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    const from = this.index(event.target);
    if (from < 0) return;
    event.preventDefault();
    const to = from + (event.key === 'ArrowUp' ? -1 : 1);
    if (this.grid.children[to]) this.reordered.emit({ from, to });
  }

  protected preventNative(event: Event): void {
    if (this.from >= 0) event.preventDefault();
  }

  protected touchStart(event: TouchEvent): void {
    if (event.touches.length !== 1) {
      this.finish(false);
      return;
    }
    const point = event.touches[0]!;
    if (this.prepare(event.target, point.clientX, point.clientY)) {
      this.hold = setTimeout(() => this.activate(), 350);
    }
  }

  protected touchMove(event: TouchEvent): void {
    if (this.from < 0 || this.mouse) return;
    const point = event.touches[0]!;
    if (!this.active) {
      if (this.distance(point.clientX, point.clientY) > 7) this.finish(false);
      return;
    }
    if (!event.cancelable) {
      this.finish(false);
      return;
    }
    event.preventDefault();
    this.move(point.clientX, point.clientY);
  }

  protected touchEnd(event: TouchEvent): void {
    if (this.active && event.cancelable) event.preventDefault();
    this.finish(true);
  }

  protected mouseStart(event: MouseEvent): void {
    if (event.button === 0 && this.prepare(event.target, event.clientX, event.clientY))
      this.mouse = true;
  }

  protected mouseMove(event: MouseEvent): void {
    if (!this.mouse) return;
    if (!this.active && this.distance(event.clientX, event.clientY) > 6) this.activate();
    if (this.active) this.move(event.clientX, event.clientY);
  }

  private prepare(target: EventTarget | null, x: number, y: number): boolean {
    this.from = this.index(target);
    if (this.from < 0) return false;
    this.to = this.from;
    this.startX = this.x = x;
    this.startY = this.y = y;
    this.scroll = window.scrollY;
    return true;
  }

  private distance(x: number, y: number): number {
    return Math.hypot(x - this.startX, y - this.startY);
  }

  private activate(): void {
    this.cards = Array.from(this.grid.querySelectorAll<HTMLElement>(':scope > app-card'));
    const card = this.cards[this.from];
    if (!card || this.disabled() || Math.abs(window.scrollY - this.scroll) > 7) {
      this.finish(false);
      return;
    }
    this.active = true;
    this.bounds = this.cards.map((item) => item.getBoundingClientRect());
    card.classList.add('moving');
  }

  private move(x: number, y: number): void {
    this.x = x;
    this.y = y;
    if (!this.frame) this.frame = requestAnimationFrame(() => this.draw());
  }

  private draw(): void {
    const speed = this.y < 64 ? -9 : this.y > window.innerHeight - 105 ? 9 : 0;
    if (speed) window.scrollBy(0, speed);
    const y = this.y + window.scrollY - this.scroll;
    const over = this.bounds.findIndex(
      (rect) => this.x >= rect.left && this.x <= rect.right && y >= rect.top && y <= rect.bottom,
    );
    if (over >= 0 && over !== this.to) {
      this.to = over;
      this.preview();
    }
    this.cards[this.from]!.style.translate =
      this.x - this.startX + 'px ' + (y - this.startY) + 'px';
    this.frame = speed ? requestAnimationFrame(() => this.draw()) : 0;
  }

  private preview(): void {
    this.cards.forEach((card, i) => {
      if (i === this.from) return;
      let slot = i;
      if (i > this.from && i <= this.to) slot--;
      if (i < this.from && i >= this.to) slot++;
      const origin = this.bounds[i]!,
        dest = this.bounds[slot]!;
      card.style.translate = dest.x - origin.x + 'px ' + (dest.y - origin.y) + 'px';
    });
  }

  protected finish(commit: boolean): void {
    if (this.from < 0) return;
    clearTimeout(this.hold);
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (this.active) {
      const card = this.cards[this.from]!;
      card.classList.remove('moving');
      for (const item of this.cards) item.style.removeProperty('translate');
      if (this.mouse) this.blockClick();
      if (commit && !this.disabled() && this.from !== this.to)
        this.reordered.emit({ from: this.from, to: this.to });
    }
    this.cards = [];
    this.bounds = [];
    this.from = -1;
    this.active = this.mouse = false;
  }

  private blockClick(): void {
    const stop = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    this.grid.addEventListener('click', stop, true);
    setTimeout(() => this.grid.removeEventListener('click', stop, true), 0);
  }

  ngOnDestroy(): void {
    this.finish(false);
  }
}
