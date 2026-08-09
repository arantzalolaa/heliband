import { TestBed } from '@angular/core/testing';

import { Alert } from '../models/alert';
import { AlertType } from '../models/alert-type';
import { NotificationService } from './notification';

interface NotificationPresenter {
  presentSystemNotification(alert: Alert): Promise<void>;
}

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    localStorage.removeItem('heliband:alerts:v1');
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  it('stores each HeliBand event only once', async () => {
    const alert = {
      id: 'boot:event:1',
      type: AlertType.ElevatedUv,
      title: 'Radiación UV elevada',
      message: 'Busca sombra.',
      createdAt: new Date(),
    };

    await service.addAlert(alert);
    await service.addAlert(alert);

    expect(service.getRecentAlerts().length).toBe(1);
  });

  it('uses the same enabled event for the native notification', async () => {
    const presenter = service as unknown as NotificationPresenter;
    const present = spyOn(presenter, 'presentSystemNotification').and.resolveTo();
    service.setPreferences({
      enabled: true,
      uvLevelAlerts: true,
      sunscreenReminders: false,
      bandConnectionAlerts: false,
      syncAlerts: false,
    });

    const alert: Alert = {
      id: 'boot:uv:2',
      type: AlertType.ElevatedUv,
      title: 'Radiación UV elevada',
      message: 'Refuerza tu protección.',
      createdAt: new Date(),
    };
    await service.addAlert(alert);
    await service.addAlert(alert);

    expect(present).toHaveBeenCalledOnceWith(alert);
  });

  it('persists the read state instead of marking old alerts as pending again', async () => {
    await service.addAlert({
      id: 'boot:uv:read',
      type: AlertType.ElevatedUv,
      title: 'Índice UV alto',
      message: 'Busca sombra.',
      createdAt: new Date(),
    });

    expect(service.hasUnreadAlerts).toBeTrue();
    service.markAllAsRead();

    const stored = JSON.parse(
      localStorage.getItem('heliband:alerts:v1') ?? '[]',
    ) as Array<{ readAt?: string | null }>;
    expect(service.hasUnreadAlerts).toBeFalse();
    expect(stored[0].readAt).toBeTruthy();
  });
});
