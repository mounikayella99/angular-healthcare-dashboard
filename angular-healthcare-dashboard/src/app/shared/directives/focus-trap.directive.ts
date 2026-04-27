import { Directive, ElementRef, HostListener, OnInit, OnDestroy } from '@angular/core';

/**
 * FocusTrapDirective — WCAG 2.1 compliant focus trap for modals and drawers.
 * Traps Tab and Shift+Tab within the host element.
 * Usage: <div focusTrap role="dialog" aria-modal="true">
 */
@Directive({ selector: '[focusTrap]', standalone: true })
export class FocusTrapDirective implements OnInit, OnDestroy {
  private focusableSelectors = [
    'a[href]', 'button:not([disabled])', 'input:not([disabled])',
    'select:not([disabled])', 'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');

  private previousFocus: HTMLElement | null = null;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnInit(): void {
    this.previousFocus = document.activeElement as HTMLElement;
    setTimeout(() => this.focusFirst(), 0);
  }

  ngOnDestroy(): void {
    this.previousFocus?.focus();
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'Tab') return;

    const focusable = Array.from(
      this.el.nativeElement.querySelectorAll<HTMLElement>(this.focusableSelectors)
    ).filter(el => el.offsetParent !== null);

    if (focusable.length === 0) { event.preventDefault(); return; }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first) { event.preventDefault(); last.focus(); }
    } else {
      if (active === last) { event.preventDefault(); first.focus(); }
    }
  }

  private focusFirst(): void {
    const first = this.el.nativeElement.querySelector<HTMLElement>(this.focusableSelectors);
    first?.focus();
  }
}
