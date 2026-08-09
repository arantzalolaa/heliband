import {
  Component,
  forwardRef,
  input,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  eyeOffOutline,
  eyeOutline,
  lockClosedOutline,
  mailOutline,
  personOutline,
} from 'ionicons/icons';

export type HeliInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'search';

@Component({
  selector: 'app-heli-input',
  templateUrl: './heli-input.component.html',
  styleUrls: ['./heli-input.component.scss'],
  standalone: true,
  imports: [IonIcon],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(
        () => HeliInputComponent
      ),
      multi: true,
    },
  ],
})
export class HeliInputComponent
  implements ControlValueAccessor
{
  label = input('');

  placeholder = input('');

  type = input<HeliInputType>('text');

  leadingIcon = input('');

  helperText = input('');

  errorMessage = input('');

  autocomplete = input('off');

  inputMode = input<
    | 'text'
    | 'email'
    | 'numeric'
    | 'tel'
    | 'search'
    | 'decimal'
    | 'none'
  >('text');

  name = input('');

  enterKeyHint = input<'next' | 'done' | 'send' | 'go' | 'search' | 'enter'>('enter');

  value = '';

  isDisabled = false;

  passwordVisible = false;

  private onChange: (
    value: string
  ) => void = () => {};

  private onTouched: () => void = () => {};

  constructor() {
    addIcons({
      eyeOffOutline,
      eyeOutline,
      lockClosedOutline,
      mailOutline,
      personOutline,
    });
  }

  get resolvedType(): HeliInputType {
    if (
      this.type() === 'password' &&
      this.passwordVisible
    ) {
      return 'text';
    }

    return this.type();
  }

  get hasError(): boolean {
    return Boolean(this.errorMessage());
  }

  get showPasswordAction(): boolean {
    return this.type() === 'password';
  }

  writeValue(value: string | null): void {
    this.value = value ?? '';
  }

  registerOnChange(
    fn: (value: string) => void
  ): void {
    this.onChange = fn;
  }

  registerOnTouched(
    fn: () => void
  ): void {
    this.onTouched = fn;
  }

  setDisabledState(
    isDisabled: boolean
  ): void {
    this.isDisabled = isDisabled;
  }

  handleInput(
    event: Event
  ): void {
    const inputElement =
      event.target as HTMLInputElement;

    this.value = inputElement.value;
    this.onChange(this.value);
  }

  handleBlur(): void {
    this.onTouched();
  }

  togglePasswordVisibility(): void {
    this.passwordVisible =
      !this.passwordVisible;
  }

  focus(): void {
    const element = document.getElementById(this.name());
    if (element instanceof HTMLInputElement) element.focus();
  }
}
