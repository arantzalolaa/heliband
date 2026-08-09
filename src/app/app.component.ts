import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';
import { ThemeService } from './core/services/theme';
import { KeyboardUxService } from './core/services/keyboard-ux';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  private readonly themeService =
    inject(ThemeService);
  private readonly keyboardUx = inject(KeyboardUxService);

  constructor() {
    addIcons({ closeOutline });
    this.themeService.initialize();
    this.keyboardUx.initialize();
  }
}
