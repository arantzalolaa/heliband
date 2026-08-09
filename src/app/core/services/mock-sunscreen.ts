import { Injectable } from '@angular/core';

import { SunscreenApplication } from '../models/sunscreen-application';

@Injectable({
  providedIn: 'root',
})
export class MockSunscreen {
  private applications: SunscreenApplication[] = this.createInitialApplications();

  getLatestApplication(): SunscreenApplication | null {
    return this.applications[0] ?? null;
  }

  getRecentApplications(limit = 5): readonly SunscreenApplication[] {
    return this.applications.slice(0, limit);
  }

  registerApplication(spf: SunscreenApplication['spf']): SunscreenApplication {
    const appliedAt = new Date();
    const application: SunscreenApplication = {
      id: `mock-sunscreen-${appliedAt.getTime()}`,
      appliedAt,
      nextReminderAt: new Date(appliedAt.getTime() + 2 * 60 * 60 * 1000),
      spf,
      source: 'app',
      deviceEventId: null,
      syncedWithBand: false,
    };

    this.applications = [application, ...this.applications].slice(0, 5);
    return application;
  }

  removeLatestApplication(): void {
    this.applications = this.applications.slice(1);
  }

  private createInitialApplications(): SunscreenApplication[] {
    const now = Date.now();
    const minutesAgo = [42, 185, 1440, 1680, 2880];

    return minutesAgo.map((minutes, index) => {
      const appliedAt = new Date(now - minutes * 60 * 1000);

      return {
        id: `mock-sunscreen-history-${index}`,
        appliedAt,
        nextReminderAt: new Date(appliedAt.getTime() + 2 * 60 * 60 * 1000),
        spf: 50,
        source: 'app',
        deviceEventId: null,
        syncedWithBand: false,
      };
    });
  }
}
