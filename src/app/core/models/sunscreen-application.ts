export interface SunscreenApplication {
  readonly id: string;
  readonly appliedAt: Date;
  readonly nextReminderAt: Date;
  readonly spf: 15 | 30 | 50 | 70 | 100 | null;
  readonly source: 'app' | 'wristband';
  readonly deviceEventId: string | null;
  readonly syncedWithBand: boolean;
}

export interface SunscreenTimerState {
  readonly active: boolean;
  readonly remainingSeconds: number;
  readonly anchoredAt: Date;
  readonly expiresAt: Date | null;
}
