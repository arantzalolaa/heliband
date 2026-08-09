import { Injectable, inject } from '@angular/core';
import { Functions, httpsCallable } from '@angular/fire/functions';
import { Capacitor } from '@capacitor/core';
import { Geolocation, PermissionStatus } from '@capacitor/geolocation';
import { BehaviorSubject, Observable } from 'rxjs';

import {
  CurrentWeather,
  LocationWeatherSnapshot,
} from '../models/location-weather';
import { Network } from './network';

interface WeatherRequest {
  latitude: number;
  longitude: number;
}

interface WeatherResponse {
  conditionCode: number;
  conditionText: string;
  isDay: boolean;
  temperatureC: number;
  feelsLikeC: number;
  cloudPercent: number;
  precipitationMm: number;
  observedAt: string;
}

const WEATHER_CACHE_MS = 10 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class LocationWeatherService {
  private readonly functions = inject(Functions);
  private readonly network = inject(Network);
  private readonly snapshotSubject = new BehaviorSubject<LocationWeatherSnapshot>({
    status: 'idle',
    weather: null,
  });
  private refreshInProgress: Promise<void> | null = null;
  private lastFetchedAt = 0;

  readonly snapshot$: Observable<LocationWeatherSnapshot> =
    this.snapshotSubject.asObservable();

  constructor() {
    this.network.online$.subscribe((isOnline) => {
      if (
        isOnline &&
        ['offline', 'error'].includes(this.snapshot.status)
      ) {
        void this.refreshCurrent(true);
      }
    });
  }

  get snapshot(): LocationWeatherSnapshot {
    return this.snapshotSubject.value;
  }

  refreshCurrent(force = false): Promise<void> {
    if (this.refreshInProgress) return this.refreshInProgress;
    if (!force && this.hasFreshWeather()) return Promise.resolve();

    this.refreshInProgress = this.loadCurrentWeather();
    return this.refreshInProgress.finally(() => {
      this.refreshInProgress = null;
    });
  }

  private async loadCurrentWeather(): Promise<void> {
    if (!this.network.isOnline) {
      this.snapshotSubject.next({
        status: 'offline',
        weather: this.snapshot.weather,
      });
      return;
    }

    this.snapshotSubject.next({
      status: 'loading',
      weather: this.snapshot.weather,
    });

    try {
      const hasPermission = await this.ensureLocationPermission();
      if (!hasPermission) {
        this.snapshotSubject.next({
          status: 'permissionDenied',
          weather: this.snapshot.weather,
        });
        return;
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 10_000,
        maximumAge: WEATHER_CACHE_MS,
      });
      const getCurrentWeather = httpsCallable<WeatherRequest, WeatherResponse>(
        this.functions,
        'getCurrentWeather',
      );
      const response = await getCurrentWeather({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      const weather = this.parseWeather(response.data);

      this.lastFetchedAt = Date.now();
      this.snapshotSubject.next({ status: 'ready', weather });
    } catch (error: unknown) {
      console.error('No pudimos obtener el clima actual:', error);
      this.snapshotSubject.next({
        status: this.network.isOnline ? 'error' : 'offline',
        weather: this.snapshot.weather,
      });
    }
  }

  private async ensureLocationPermission(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return true;
    }

    const current = await Geolocation.checkPermissions();
    if (
      !this.isLocationGranted(current) &&
      (current.location === 'prompt' || current.coarseLocation === 'prompt')
    ) {
      const requested = await Geolocation.requestPermissions({
        permissions: ['location'],
      });
      return this.isLocationGranted(requested);
    }
    return this.isLocationGranted(current);
  }

  private isLocationGranted(permission: PermissionStatus): boolean {
    return permission.location === 'granted' || permission.coarseLocation === 'granted';
  }

  private hasFreshWeather(): boolean {
    return Boolean(
      this.snapshot.weather && Date.now() - this.lastFetchedAt < WEATHER_CACHE_MS,
    );
  }

  private parseWeather(response: WeatherResponse): CurrentWeather {
    const observedAt = new Date(response.observedAt);
    if (
      !Number.isFinite(response.conditionCode) ||
      typeof response.conditionText !== 'string' ||
      typeof response.isDay !== 'boolean' ||
      !Number.isFinite(response.temperatureC) ||
      !Number.isFinite(response.feelsLikeC) ||
      !Number.isFinite(response.cloudPercent) ||
      !Number.isFinite(response.precipitationMm) ||
      Number.isNaN(observedAt.getTime())
    ) {
      throw new Error('weather/invalid-response');
    }

    return { ...response, observedAt };
  }
}
