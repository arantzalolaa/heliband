import {
  booleanAttribute,
  Component,
  HostBinding,
  input,
} from '@angular/core';

export type HeliButtonVariant =
  | 'primary'
  | 'secondary'
  | 'teal'
  | 'neutral'
  | 'ghost'
  | 'danger';

export type HeliButtonType =
  | 'button'
  | 'submit'
  | 'reset';

@Component({
  selector: 'app-heli-button',
  templateUrl: './heli-button.component.html',
  styleUrls: ['./heli-button.component.scss'],
  standalone: true,
})
export class HeliButtonComponent {
  /**
   * Apariencia visual del botón.
   */
  variant = input<HeliButtonVariant>('primary');

  /**
   * Tipo nativo del botón.
   */
  type = input<HeliButtonType>('button');

  /**
   * Indica que una acción está en proceso.
   */
  loading = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Texto que aparece durante la carga.
   */
  loadingText = input('Procesando...');

  /**
   * Deshabilita el botón.
   */
  disabled = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Hace que el botón ocupe todo el ancho disponible.
   */
  fullWidth = input(true, {
    transform: booleanAttribute,
  });

  /**
   * Reduce la altura y el padding del botón.
   */
  small = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Etiqueta accesible opcional.
   */
  ariaLabel = input<string | null>(null);

  /**
   * Ajusta también el ancho del elemento host
   * cuando fullWidth es false.
   */
  @HostBinding('class.heli-button-host--fit')
  get fitHost(): boolean {
    return !this.fullWidth();
  }

  /**
   * El botón queda deshabilitado durante una carga.
   */
  get isDisabled(): boolean {
    return this.disabled() || this.loading();
  }
}