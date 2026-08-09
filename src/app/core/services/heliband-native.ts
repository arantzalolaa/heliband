import { Injectable } from '@angular/core';
import { Capacitor, registerPlugin } from '@capacitor/core';

interface HeliBandNativePlugin {
  startForegroundMonitoring(): Promise<void>;
  stopForegroundMonitoring(): Promise<void>;
  refreshNetworkBinding(): Promise<void>;
}

const nativePlugin = registerPlugin<HeliBandNativePlugin>('HeliBandNative');

@Injectable({ providedIn: 'root' })
export class HeliBandNative {
  async startForegroundMonitoring(): Promise<void> {
    if (Capacitor.getPlatform() !== 'android') return;
    await nativePlugin.startForegroundMonitoring();
  }

  async stopForegroundMonitoring(): Promise<void> {
    if (Capacitor.getPlatform() !== 'android') return;
    await nativePlugin.stopForegroundMonitoring();
  }

  async refreshNetworkBinding(): Promise<void> {
    if (Capacitor.getPlatform() !== 'android') return;
    await nativePlugin.refreshNetworkBinding();
  }
}
