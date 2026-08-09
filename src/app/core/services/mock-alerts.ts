import { Injectable } from '@angular/core';

import { Alert } from '../models/alert';
import { AlertType } from '../models/alert-type';

@Injectable({
  providedIn: 'root',
})
export class MockAlerts {
  getRecentAlerts(): readonly Alert[] {
    return [
      {
        id: 'mock-alert-uv',
        type: AlertType.ElevatedUv,
        title: 'Radiación UV alta',
        message: 'Refuerza tus medidas de protección al estar al aire libre.',
        createdAt: new Date(Date.now() - 12 * 60 * 1000),
      },
      {
        id: 'mock-alert-sunscreen',
        type: AlertType.SunscreenReminder,
        title: 'Protector registrado',
        message: 'Tu próximo recordatorio está programado.',
        createdAt: new Date(Date.now() - 42 * 60 * 1000),
      },
    ];
  }
}
