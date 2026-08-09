import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';

const EDITABLE_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, ion-input, ion-textarea, [contenteditable="true"]';

@Injectable({ providedIn: 'root' })
export class KeyboardUxService {
  private initialized = false;

  initialize(): void {
    if (this.initialized || typeof document === 'undefined') return;
    this.initialized = true;

    document.addEventListener('pointerdown', (event) => this.handleOutsideTouch(event), true);
    document.addEventListener('focusin', (event) => this.keepFocusedFieldVisible(event));
    document.addEventListener('keydown', (event) => this.handleKeyboardAction(event));
    document.addEventListener('submit', (event) => this.revealFirstInvalidField(event));
  }

  async dismiss(): Promise<void> {
    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement) activeElement.blur();
    if (Capacitor.isNativePlatform()) {
      try {
        await Keyboard.hide();
      } catch (error: unknown) {
        console.warn('No pudimos ocultar el teclado:', error);
      }
    }
  }

  private handleOutsideTouch(event: PointerEvent): void {
    const path = event.composedPath();
    if (path.some((item) => item instanceof Element && item.matches(EDITABLE_SELECTOR))) return;

    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement && this.isEditable(activeElement)) {
      void this.dismiss();
    }
  }

  private keepFocusedFieldVisible(event: FocusEvent): void {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !this.isEditable(target)) return;

    window.setTimeout(() => {
      const bounds = target.getBoundingClientRect();
      const visibleHeight = window.visualViewport?.height ?? window.innerHeight;
      const topMargin = this.readSafeAreaTop() + 16;
      const bottomMargin = 24;
      if (bounds.top < topMargin || bounds.bottom > visibleHeight - bottomMargin) {
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }, 260);
  }

  private handleKeyboardAction(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey) return;
    const target = event.target;
    if (!(target instanceof HTMLElement) || target instanceof HTMLTextAreaElement) return;

    const currentField = this.resolveEditableField(target);
    if (!currentField) return;
    const form = currentField?.closest('form') ?? this.resolveForm(event);
    if (!form) return;
    const fields = Array.from(form.querySelectorAll<HTMLElement>(EDITABLE_SELECTOR))
      .filter((field) => !this.isUnavailable(field));
    const currentIndex = fields.indexOf(currentField);
    if (currentIndex < 0) return;

    const hint = currentField.getAttribute('enterkeyhint') ?? target.getAttribute('enterkeyhint');
    if (currentIndex < fields.length - 1 && !['done', 'send', 'go'].includes(hint ?? '')) {
      event.preventDefault();
      this.focus(fields[currentIndex + 1]);
      return;
    }

    if (hint === 'send' || hint === 'go') {
      event.preventDefault();
      form.requestSubmit();
      return;
    }

    if (hint === 'done') {
      event.preventDefault();
      void this.dismiss();
    }
  }

  private revealFirstInvalidField(event: SubmitEvent): void {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    window.setTimeout(() => {
      const invalid = form.querySelector<HTMLElement>(
        '[aria-invalid="true"], .heli-input-wrapper--error input, .input-shell--error input, .input-shell--error ion-input, .form-field__control--error input',
      );
      if (!invalid) return;
      invalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      this.focus(invalid);
    });
  }

  private focus(element: HTMLElement): void {
    const ionicInput = element as HTMLElement & { setFocus?: () => Promise<void> };
    if (ionicInput.setFocus) void ionicInput.setFocus();
    else element.focus({ preventScroll: true });
  }

  private isEditable(element: Element): boolean {
    return element.matches(EDITABLE_SELECTOR);
  }

  private isUnavailable(element: HTMLElement): boolean {
    return element.hasAttribute('disabled') || element.getAttribute('aria-hidden') === 'true' || element.offsetParent === null;
  }

  private resolveEditableField(target: HTMLElement): HTMLElement | null {
    if (target.matches(EDITABLE_SELECTOR)) {
      const root = target.getRootNode();
      if (
        root instanceof ShadowRoot &&
        root.host instanceof HTMLElement &&
        root.host.matches(EDITABLE_SELECTOR)
      ) {
        return root.host;
      }
      return target;
    }
    return target.closest<HTMLElement>(EDITABLE_SELECTOR);
  }

  private resolveForm(event: KeyboardEvent): HTMLFormElement | null {
    return event.composedPath().find(
      (item): item is HTMLFormElement => item instanceof HTMLFormElement,
    ) ?? null;
  }

  private readSafeAreaTop(): number {
    const value = getComputedStyle(document.documentElement)
      .getPropertyValue('--safe-area-inset-top');
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
}
