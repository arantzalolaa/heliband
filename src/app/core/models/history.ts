import { SyncStatus } from './sync-status';
import { HeliBandReadingOrigin } from './heliband-ble';
import { UvLevel } from './uv-level';

export type HistoryPeriod = 'day' | 'week' | 'month';
export type HistoryChartKind = 'uv-variation' | 'exposure-levels';
export type HistoryExposureLevel = 'low' | 'moderate' | 'high' | 'very-high';

export interface HistorySample {
  readonly id: string;
  readonly value: number;
  readonly measuredAt: Date;
  readonly level: UvLevel;
  readonly recommendation: string;
  readonly context: string;
  readonly origin: HeliBandReadingOrigin;
  readonly timeValid: boolean;
  readonly syncStatus: SyncStatus;
}

export interface HistoryDayRecord {
  readonly dateKey: string;
  readonly samples: readonly HistorySample[];
  readonly sunscreenApplications: number;
}

export interface HistoryChartPoint {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly measuredAt: Date;
  readonly level: UvLevel;
  readonly recommendation: string;
  readonly position: number;
}

export interface HistoryAxisLabel {
  readonly label: string;
  readonly position: number;
}

export interface HistoryExposureBar {
  readonly id: HistoryExposureLevel;
  readonly label: string;
  readonly minutes: number;
  readonly percentage: number;
}

export interface HistoryPeakMoment {
  readonly id: string;
  readonly measuredAt: Date;
  readonly level: UvLevel;
  readonly value: number;
}

export interface HistoryExposureWindow {
  readonly start: Date;
  readonly end: Date;
}

// Tipos conservados para la herramienta de datos de diseño; no se muestran en producción.
export interface HistoryFeaturedRecord extends HistorySample {
  readonly dateLabel: string;
}

export interface HistoryHighlight {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly type: 'uv-peak' | 'sunscreen' | 'trend';
}

export interface HistoryPeriodData {
  readonly period: HistoryPeriod;
  readonly title: string;
  readonly hasData: boolean;
  readonly averageUv: number;
  readonly accumulatedHighExposureMinutes: number;
  readonly predominantLevel: UvLevel | null;
  readonly totalExposureMinutes: number;
  readonly protectedMinutes: number;
  readonly unprotectedMinutes: number;
  readonly sunscreenApplicationCount: number;
  readonly highestExposureWindow: HistoryExposureWindow | null;
  readonly horizontalAxisTitle: string;
  readonly chartPoints: readonly HistoryChartPoint[];
  readonly axisLabels: readonly HistoryAxisLabel[];
  readonly exposureBars: readonly HistoryExposureBar[];
  readonly peakMoments: readonly HistoryPeakMoment[];
  readonly personalizedSuggestion: string;
  readonly hasPendingData: boolean;
}
