import {
  booleanAttribute,
  Component,
  input,
} from '@angular/core';

export type HeliCardVariant =
  | 'default'
  | 'compact'
  | 'small'
  | 'gradient';

@Component({
  selector: 'app-heli-card',
  templateUrl: './heli-card.component.html',
  styleUrls: ['./heli-card.component.scss'],
  standalone: true,
})
export class HeliCardComponent {
  variant = input<HeliCardVariant>('default');

  elevated = input(false, {
    transform: booleanAttribute,
  });

  interactive = input(false, {
    transform: booleanAttribute,
  });
}