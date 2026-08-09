import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertController, ToastController } from '@ionic/angular/standalone';
import { of } from 'rxjs';

import { Band } from '../../../core/services/band';
import { NotificationService } from '../../../core/services/notification';
import { LocationWeatherService } from '../../../core/services/location-weather';
import { Sunscreen } from '../../../core/services/sunscreen';
import { Sync } from '../../../core/services/sync';
import { UserProfileService } from '../../../core/services/user-profile';
import { SyncStatus } from '../../../core/models/sync-status';
import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [
        {
          provide: UserProfileService,
          useValue: {
            profile$: of({
              uid: 'test-user',
              fullName: 'Ari Test',
              email: 'ari@example.com',
              emailVerified: true,
              photoUrl: null,
              photoStoragePath: null,
              onboardingCompleted: true,
              skinType: null,
              skinAnalysisCompleted: false,
              habitualSpf: 50,
              notificationPreferences: {
                enabled: true,
                uvLevelAlerts: true,
                sunscreenReminders: true,
                bandConnectionAlerts: true,
                syncAlerts: true,
              },
              themePreference: 'system',
            }),
          },
        },
        {
          provide: Band,
          useValue: {
            connection: {
              state: 'disconnected', platformSupported: true,
              bluetoothEnabled: true, device: null,
              confirmationSubscribed: false, dataSubscribed: false,
              mtu: null, status: null, battery: null, lastReadingAt: null,
              lastConnectedAt: null, reconnectAttempt: 0, errorMessage: null,
            },
            connection$: of({
              state: 'disconnected', platformSupported: true,
              bluetoothEnabled: true, device: null,
              confirmationSubscribed: false, dataSubscribed: false,
              mtu: null, status: null, battery: null, lastReadingAt: null,
              lastConnectedAt: null, reconnectAttempt: 0, errorMessage: null,
            }),
            currentUv$: of(null),
            activeAlerts$: of({ uv: false, reapply: false }),
          },
        },
        {
          provide: Sunscreen,
          useValue: {
            getLatestApplication: () => null,
            getRecentApplications: () => [],
            applications$: of([]),
            timer: { active: false, remainingSeconds: 0, anchoredAt: new Date(0), expiresAt: null },
            timer$: of({ active: false, remainingSeconds: 0, anchoredAt: new Date(0), expiresAt: null }),
          },
        },
        {
          provide: Sync,
          useValue: {
            record: {
              status: SyncStatus.Synced, isOnline: true,
              cloudSyncConfigured: false, pendingReadings: 0,
              lastSuccessfulSyncAt: null,
            },
            record$: of({
              status: SyncStatus.Synced, isOnline: true,
              cloudSyncConfigured: false, pendingReadings: 0,
              lastSuccessfulSyncAt: null,
            }),
          },
        },
        {
          provide: NotificationService,
          useValue: {
            getRecentAlerts: () => [],
            alerts$: of([]),
            hasUnreadAlerts: false,
            markAllAsRead: jasmine.createSpy('markAllAsRead'),
          },
        },
        {
          provide: LocationWeatherService,
          useValue: {
            snapshot: { status: 'idle', weather: null },
            snapshot$: of({ status: 'idle', weather: null }),
            refreshCurrent: jasmine.createSpy('refreshCurrent').and.resolveTo(),
          },
        },
        {
          provide: AlertController,
          useValue: { create: jasmine.createSpy('create') },
        },
        {
          provide: ToastController,
          useValue: { create: jasmine.createSpy('create') },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not show a fake countdown while HeliBand is disconnected', () => {
    expect(component.sunscreenCountdown).toBe('Sin conexión');
  });

  it('uses real weather conditions without changing the home layout', () => {
    component.weather = {
      status: 'ready',
      weather: {
        conditionCode: 1183,
        conditionText: 'Lluvia ligera',
        isDay: true,
        temperatureC: 24,
        feelsLikeC: 25,
        cloudPercent: 90,
        precipitationMm: 0.6,
        observedAt: new Date(),
      },
    };

    expect(component.environmentIcon).toBe('rainy-outline');
    expect(component.environmentIconLabel).toBe('Lluvia ligera');
  });

  it('shows synchronization progress without exposing record counts', () => {
    component.sync = {
      status: SyncStatus.Syncing,
      isOnline: true,
      cloudSyncConfigured: true,
      pendingReadings: 12,
      progressPercentage: 50,
      lastSuccessfulSyncAt: null,
    };

    expect(component.syncMessage).toBe('Sincronizando... 50%');
    expect(component.syncMessage).not.toContain('12');
  });
});
