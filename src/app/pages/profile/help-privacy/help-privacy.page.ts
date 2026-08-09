import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { KeyboardUxService } from '../../../core/services/keyboard-ux';
import {
  arrowBackOutline,
  bluetoothOutline,
  cameraOutline,
  informationCircleOutline,
  lockClosedOutline,
  mailOutline,
  notificationsOutline,
  sendOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-help-privacy',
  templateUrl: './help-privacy.page.html',
  styleUrls: ['./help-privacy.page.scss'],
  standalone: true,
  imports: [FormsModule, IonContent, IonIcon],
})
export class HelpPrivacyPage {
  private readonly router = inject(Router);
  private readonly keyboardUx = inject(KeyboardUxService);

  private readonly supportEmail = 'arantzals@outlook.com';

  supportSubject = '';
  supportMessage = '';
  supportSubjectError = '';
  supportMessageError = '';

  constructor() {
    addIcons({
      arrowBackOutline,
      bluetoothOutline,
      cameraOutline,
      informationCircleOutline,
      lockClosedOutline,
      mailOutline,
      notificationsOutline,
      sendOutline,
      shieldCheckmarkOutline,
    });
  }

  async sendSupportMessage(): Promise<void> {
    const subject = this.supportSubject.trim();
    const message = this.supportMessage.trim();
    this.supportSubjectError = subject ? '' : 'Escribe el asunto del mensaje.';
    this.supportMessageError = message ? '' : 'Cuéntanos cómo podemos ayudarte.';

    if (!subject || !message) {
      return;
    }

    const mailUrl =
      `mailto:${this.supportEmail}` +
      `?subject=${encodeURIComponent(`Soporte HeliBand: ${subject}`)}` +
      `&body=${encodeURIComponent(message)}`;

    await this.keyboardUx.dismiss();
    window.location.assign(mailUrl);
  }

  clearSupportSubjectError(): void {
    this.supportSubjectError = '';
  }

  clearSupportMessageError(): void {
    this.supportMessageError = '';
  }

  goBack(): void {
    void this.router.navigateByUrl('/tabs/profile');
  }
}
