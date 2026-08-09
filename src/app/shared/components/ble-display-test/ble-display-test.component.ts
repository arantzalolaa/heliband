import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  checkmarkCircleOutline,
  sendOutline,
  warningOutline,
} from 'ionicons/icons';

import {
  BleDisplayTestSnapshot,
  BleDisplayTestState,
  TEMPORARY_MAX_DISPLAY_MESSAGE_LENGTH,
} from '../../../core/models/ble-display-test';
import { Bluetooth } from '../../../core/services/bluetooth';
import { KeyboardUxService } from '../../../core/services/keyboard-ux';

@Component({
  selector: 'app-ble-display-test',
  templateUrl: './ble-display-test.component.html',
  styleUrls: ['./ble-display-test.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonIcon],
})
export class BleDisplayTestComponent {
  private readonly bluetooth = inject(Bluetooth);
  private readonly keyboardUx = inject(KeyboardUxService);

  readonly snapshot$ = this.bluetooth.snapshot$;
  readonly maximumMessageLength = TEMPORARY_MAX_DISPLAY_MESSAGE_LENGTH;
  message = '';

  constructor() {
    addIcons({
      checkmarkCircleOutline,
      sendOutline,
      warningOutline,
    });
  }

  get messageLength(): number {
    return Array.from(this.message).length;
  }

  async send(): Promise<void> {
    const snapshot = this.bluetooth.snapshot;
    if (!this.canSend(snapshot)) return;

    try {
      await this.bluetooth.sendDisplayMessage(this.message);
      await this.keyboardUx.dismiss();
    } catch (error: unknown) {
      console.error('Error técnico al enviar el mensaje BLE:', error);
    }
  }

  onMessageChange(value: string): void {
    this.message = Array.from(value).slice(0, this.maximumMessageLength).join('');
  }

  canSend(snapshot: BleDisplayTestSnapshot): boolean {
    return (
      snapshot.notificationSubscribed &&
      !this.isBusy(snapshot.state) &&
      this.bluetooth.normalizeMessage(this.message).length > 0 &&
      this.messageLength <= this.maximumMessageLength
    );
  }

  isBusy(state: BleDisplayTestState): boolean {
    return [
      'requestingPermissions',
      'scanning',
      'connecting',
      'subscribing',
      'sending',
      'waitingForConfirmation',
    ].includes(state);
  }

}
