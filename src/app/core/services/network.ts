import { Injectable, NgZone, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Network as CapacitorNetwork, NetworkStatus } from '@capacitor/network';
import { BehaviorSubject, Observable } from 'rxjs';

import { HeliBandNative } from './heliband-native';

const INTERNET_PROBE_URL = 'https://www.gstatic.com/generate_204';
const INTERNET_PROBE_TIMEOUT_MS = 5000;

@Injectable({
  providedIn: 'root',
})
export class Network {
  private readonly zone = inject(NgZone);
  private readonly native = inject(HeliBandNative);
  private readonly onlineSubject = new BehaviorSubject<boolean>(
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );

  readonly online$: Observable<boolean> = this.onlineSubject.asObservable();

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.update(true));
      window.addEventListener('offline', () => this.update(false));
    }
    if (Capacitor.isNativePlatform()) {
      void this.initializeNativeListener();
    }
  }

  get isOnline(): boolean {
    return this.onlineSubject.value;
  }

  async refreshStatus(forceNativeRefresh = false): Promise<boolean> {
    if (forceNativeRefresh) {
      try {
        await this.native.refreshNetworkBinding();
      } catch (error: unknown) {
        console.warn('No pudimos renovar la ruta de red del telÃ©fono:', error);
      }
    }

    if (Capacitor.isNativePlatform()) {
      const status = await CapacitorNetwork.getStatus();
      return this.handleNativeStatus(status);
    }

    const online = typeof navigator === 'undefined' ? true : navigator.onLine;
    this.update(online);
    return online;
  }

  private async initializeNativeListener(): Promise<void> {
    await this.refreshStatus(true);
    await CapacitorNetwork.addListener('networkStatusChange', (status) => {
      void this.zone.run(() => this.handleNetworkChange(status));
    });
  }

  private async handleNetworkChange(status: NetworkStatus): Promise<void> {
    try {
      await this.native.refreshNetworkBinding();
    } catch (error: unknown) {
      console.warn('No pudimos renovar la conexiÃ³n despuÃ©s del cambio de red:', error);
    }
    await this.handleNativeStatus(status);
  }

  private async handleNativeStatus(status: NetworkStatus): Promise<boolean> {
    if (!status.connected) {
      this.update(false);
      return false;
    }

    const reachable = await this.verifyInternetAccess();
    this.update(reachable);
    return reachable;
  }

  private async verifyInternetAccess(): Promise<boolean> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), INTERNET_PROBE_TIMEOUT_MS);
    try {
      await fetch(`${INTERNET_PROBE_URL}?t=${Date.now()}`, {
        cache: 'no-store',
        mode: 'no-cors',
        signal: controller.signal,
      });
      return true;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  private update(value: boolean): void {
    if (this.onlineSubject.value === value) return;
    this.zone.run(() => this.onlineSubject.next(value));
  }
}
