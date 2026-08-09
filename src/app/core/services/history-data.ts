import { Injectable, inject } from '@angular/core';
import { Observable, combineLatest, map } from 'rxjs';

import {
  HistoryAxisLabel,
  HistoryChartPoint,
  HistoryExposureBar,
  HistoryExposureLevel,
  HistoryExposureWindow,
  HistoryPeakMoment,
  HistoryPeriod,
  HistoryPeriodData,
  HistorySample,
} from '../models/history';
import { SunscreenApplication } from '../models/sunscreen-application';
import { UvLevel } from '../models/uv-level';
import { UvReading } from '../models/uv-reading';
import { Sunscreen } from './sunscreen';
import { UvData } from './uv-data';

const MAX_CONTINUOUS_INTERVAL_MINUTES = 5;
const DAY_CHART_BUCKET_MINUTES = 15;
const PEAK_BUCKET_MINUTES = 30;

interface ExposureMetrics {
  readonly totalMinutes: number;
  readonly highMinutes: number;
  readonly protectedMinutes: number;
  readonly unprotectedMinutes: number;
  readonly predominantLevel: UvLevel | null;
  readonly highestWindow: HistoryExposureWindow | null;
  readonly bars: readonly HistoryExposureBar[];
}

@Injectable({ providedIn: 'root' })
export class HistoryData {
  private readonly uvData = inject(UvData);
  private readonly sunscreen = inject(Sunscreen);

  readonly changes$: Observable<void> = combineLatest([
    this.uvData.readings$,
    this.sunscreen.applications$,
  ]).pipe(map(() => undefined));

  get availableDates(): readonly string[] {
    return [...new Set(this.uvData.readings.map((reading) => this.toDateKey(reading.measuredAt)))]
      .sort();
  }

  get minimumDate(): string {
    return this.availableDates[0] ?? this.todayKey();
  }

  get maximumDate(): string {
    return this.availableDates[this.availableDates.length - 1] ?? this.todayKey();
  }

  get defaultDate(): string {
    return this.maximumDate;
  }

  hasRecords(dateKey: string): boolean {
    return this.availableDates.includes(dateKey);
  }

  getPeriod(period: HistoryPeriod, selectedDateKey: string): HistoryPeriodData {
    const selectedDate = this.parseDateKey(selectedDateKey);
    const range = this.periodRange(period, selectedDate);
    const readings = this.filterReadings(range.start, range.end);
    const samples = readings
      .map((reading) => this.toSample(reading))
      .sort((left, right) => left.measuredAt.getTime() - right.measuredAt.getTime());
    const applications = this.filterApplications(range.start, range.end);
    const protectiveApplications = this.filterProtectiveApplications(range.start, range.end);
    const title = this.createPeriodTitle(period, selectedDate, readings);
    const metrics = this.createExposureMetrics(samples, protectiveApplications);

    return {
      period,
      title,
      hasData: samples.length > 0,
      averageUv: samples.length > 0
        ? this.round(samples.reduce((sum, sample) => sum + sample.value, 0) / samples.length)
        : 0,
      accumulatedHighExposureMinutes: metrics.highMinutes,
      predominantLevel: metrics.predominantLevel,
      totalExposureMinutes: metrics.totalMinutes,
      protectedMinutes: metrics.protectedMinutes,
      unprotectedMinutes: metrics.unprotectedMinutes,
      sunscreenApplicationCount: applications.length,
      highestExposureWindow: metrics.highestWindow,
      horizontalAxisTitle: period === 'day' ? 'Hora del día' : 'Día',
      chartPoints: this.createChartPoints(period, samples),
      axisLabels: this.createAxisLabels(period, samples),
      exposureBars: metrics.bars,
      peakMoments: this.createPeakMoments(samples),
      personalizedSuggestion: this.createPersonalizedSuggestion(
        period,
        samples,
        metrics,
        applications.length,
      ),
      hasPendingData: samples.some((sample) => sample.syncStatus !== 'synced'),
    };
  }

  getLevelLabel(level: UvLevel): string {
    const labels: Readonly<Record<UvLevel, string>> = {
      [UvLevel.Low]: 'Bajo',
      [UvLevel.Moderate]: 'Moderado',
      [UvLevel.High]: 'Alto',
      [UvLevel.VeryHigh]: 'Muy alto',
      [UvLevel.Extreme]: 'Extremo',
    };
    return labels[level];
  }

  getRecommendation(level: UvLevel): string {
    const recommendations: Readonly<Record<UvLevel, string>> = {
      [UvLevel.Low]: 'Mantén medidas básicas de protección al permanecer al aire libre.',
      [UvLevel.Moderate]: 'Usa protector solar y busca sombra durante exposiciones prolongadas.',
      [UvLevel.High]: 'Reduce la exposición directa, usa protector solar y busca sombra.',
      [UvLevel.VeryHigh]: 'Evita permanecer bajo el sol y refuerza tus medidas de protección.',
      [UvLevel.Extreme]: 'Busca sombra y evita la exposición directa mientras el nivel siga elevado.',
    };
    return recommendations[level];
  }

  private filterReadings(start: Date, end: Date): readonly UvReading[] {
    return this.uvData.readings.filter((reading) =>
      reading.measuredAt >= start && reading.measuredAt <= end,
    );
  }

  private filterApplications(start: Date, end: Date): readonly SunscreenApplication[] {
    return this.sunscreen.applications.filter((application) =>
      application.appliedAt >= start && application.appliedAt <= end,
    );
  }

  private filterProtectiveApplications(
    start: Date,
    end: Date,
  ): readonly SunscreenApplication[] {
    return this.sunscreen.applications.filter((application) =>
      application.appliedAt <= end && application.nextReminderAt >= start,
    );
  }

  private periodRange(
    period: HistoryPeriod,
    selectedDate: Date,
  ): { readonly start: Date; readonly end: Date } {
    const end = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      23,
      59,
      59,
      999,
    );
    const start = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      period === 'month' ? 1 : selectedDate.getDate(),
    );
    if (period === 'week') start.setDate(start.getDate() - 6);
    return { start, end };
  }

  private toSample(reading: UvReading): HistorySample {
    return {
      id: reading.id,
      value: reading.uvIndex,
      measuredAt: reading.measuredAt,
      level: reading.level,
      recommendation: this.getRecommendation(reading.level),
      context: 'Dato recibido de HeliBand',
      origin: reading.origin,
      timeValid: reading.timeValid,
      syncStatus: reading.syncStatus,
    };
  }

  private createChartPoints(
    period: HistoryPeriod,
    samples: readonly HistorySample[],
  ): readonly HistoryChartPoint[] {
    const groups = new Map<string, HistorySample[]>();
    for (const sample of samples) {
      const key = period === 'day'
        ? String(Math.floor(
          (sample.measuredAt.getHours() * 60 + sample.measuredAt.getMinutes()) /
          DAY_CHART_BUCKET_MINUTES,
        ))
        : this.toDateKey(sample.measuredAt);
      groups.set(key, [...(groups.get(key) ?? []), sample]);
    }

    const grouped = [...groups.values()];
    return grouped.map((group, index) => {
      const average = this.round(
        group.reduce((sum, sample) => sum + sample.value, 0) / group.length,
      );
      const measuredAt = new Date(
        group.reduce((sum, sample) => sum + sample.measuredAt.getTime(), 0) / group.length,
      );
      const level = this.levelForValue(average);
      const minutes = measuredAt.getHours() * 60 + measuredAt.getMinutes();
      return {
        id: `chart-${period}-${group[0].id}`,
        label: period === 'day'
          ? this.formatTime(measuredAt)
          : period === 'week'
            ? this.formatWeekday(measuredAt)
            : String(measuredAt.getDate()),
        value: average,
        measuredAt,
        level,
        recommendation: this.getRecommendation(level),
        position: period === 'day'
          ? (minutes / (24 * 60)) * 100
          : grouped.length <= 1
            ? 50
            : (index / (grouped.length - 1)) * 100,
      };
    });
  }

  private createAxisLabels(
    period: HistoryPeriod,
    samples: readonly HistorySample[],
  ): readonly HistoryAxisLabel[] {
    if (period === 'day') {
      return [0, 6, 12, 18, 24].map((hour, index) => ({
        label: `${String(hour).padStart(2, '0')}:00`,
        position: (index / 4) * 100,
      }));
    }

    return this.createChartPoints(period, samples).map((point) => ({
      label: point.label,
      position: point.position,
    }));
  }

  private createExposureMetrics(
    samples: readonly HistorySample[],
    applications: readonly SunscreenApplication[],
  ): ExposureMetrics {
    const minutesByLevel = new Map<UvLevel, number>();
    let totalMinutes = 0;
    let protectedMinutes = 0;
    let unprotectedMinutes = 0;
    let currentHighStart: Date | null = null;
    let currentHighEnd: Date | null = null;
    let highestWindow: HistoryExposureWindow | null = null;

    for (let index = 0; index < samples.length - 1; index += 1) {
      const sample = samples[index];
      const next = samples[index + 1];
      const minutes = (next.measuredAt.getTime() - sample.measuredAt.getTime()) / 60000;
      if (minutes <= 0 || minutes > MAX_CONTINUOUS_INTERVAL_MINUTES) {
        ({ currentHighStart, currentHighEnd, highestWindow } = this.closeHighWindow(
          currentHighStart,
          currentHighEnd,
          highestWindow,
        ));
        continue;
      }

      totalMinutes += minutes;
      minutesByLevel.set(sample.level, (minutesByLevel.get(sample.level) ?? 0) + minutes);
      if (this.isProtectedAt(sample.measuredAt, applications)) protectedMinutes += minutes;
      else unprotectedMinutes += minutes;

      if (this.isHighExposure(sample.level)) {
        currentHighStart ??= sample.measuredAt;
        currentHighEnd = next.measuredAt;
      } else {
        ({ currentHighStart, currentHighEnd, highestWindow } = this.closeHighWindow(
          currentHighStart,
          currentHighEnd,
          highestWindow,
        ));
      }
    }
    ({ highestWindow } = this.closeHighWindow(
      currentHighStart,
      currentHighEnd,
      highestWindow,
    ));

    const predominantLevel = this.findPredominantLevel(samples, minutesByLevel);
    const highMinutes = [...minutesByLevel.entries()]
      .filter(([level]) => this.isHighExposure(level))
      .reduce((sum, [, minutes]) => sum + minutes, 0);

    return {
      totalMinutes: this.roundMinutes(totalMinutes),
      highMinutes: this.roundMinutes(highMinutes),
      protectedMinutes: this.roundMinutes(protectedMinutes),
      unprotectedMinutes: this.roundMinutes(unprotectedMinutes),
      predominantLevel,
      highestWindow,
      bars: this.createExposureBars(minutesByLevel, totalMinutes),
    };
  }

  private closeHighWindow(
    currentStart: Date | null,
    currentEnd: Date | null,
    highestWindow: HistoryExposureWindow | null,
  ): {
    readonly currentHighStart: null;
    readonly currentHighEnd: null;
    readonly highestWindow: HistoryExposureWindow | null;
  } {
    let nextHighest = highestWindow;
    if (currentStart && currentEnd) {
      const currentDuration = currentEnd.getTime() - currentStart.getTime();
      const highestDuration = nextHighest
        ? nextHighest.end.getTime() - nextHighest.start.getTime()
        : -1;
      if (currentDuration > highestDuration) {
        nextHighest = { start: currentStart, end: currentEnd };
      }
    }
    return { currentHighStart: null, currentHighEnd: null, highestWindow: nextHighest };
  }

  private createExposureBars(
    minutesByLevel: ReadonlyMap<UvLevel, number>,
    totalMinutes: number,
  ): readonly HistoryExposureBar[] {
    const definitions: readonly {
      id: HistoryExposureLevel;
      label: string;
      levels: readonly UvLevel[];
    }[] = [
      { id: 'low', label: 'Bajo', levels: [UvLevel.Low] },
      { id: 'moderate', label: 'Moderado', levels: [UvLevel.Moderate] },
      { id: 'high', label: 'Alto', levels: [UvLevel.High] },
      { id: 'very-high', label: 'Muy alto', levels: [UvLevel.VeryHigh, UvLevel.Extreme] },
    ];

    return definitions.map(({ id, label, levels }) => {
      const minutes = levels.reduce(
        (sum, level) => sum + (minutesByLevel.get(level) ?? 0),
        0,
      );
      return {
        id,
        label,
        minutes: this.roundMinutes(minutes),
        percentage: totalMinutes > 0 ? Math.round((minutes / totalMinutes) * 100) : 0,
      };
    });
  }

  private createPeakMoments(samples: readonly HistorySample[]): readonly HistoryPeakMoment[] {
    const buckets = new Map<number, HistorySample>();
    for (const sample of samples) {
      const key = Math.floor(sample.measuredAt.getTime() / (PEAK_BUCKET_MINUTES * 60000));
      const current = buckets.get(key);
      if (!current || sample.value > current.value) buckets.set(key, sample);
    }

    return [...buckets.values()]
      .filter((sample) => sample.value >= 6)
      .sort((left, right) => right.value - left.value)
      .slice(0, 5)
      .map((sample) => ({
        id: `peak-${sample.id}`,
        measuredAt: sample.measuredAt,
        level: sample.level,
        value: sample.value,
      }));
  }

  private createPersonalizedSuggestion(
    period: HistoryPeriod,
    samples: readonly HistorySample[],
    metrics: ExposureMetrics,
    applicationCount: number,
  ): string {
    const periodLead = period === 'day'
      ? 'Hoy'
      : period === 'week'
        ? 'Esta semana'
        : 'Durante este mes';
    if (samples.length === 0) {
      return `${periodLead} aún no hay datos suficientes para crear una sugerencia personalizada.`;
    }
    if (metrics.totalMinutes === 0) {
      return `${periodLead} aún faltan momentos de exposición continuos para reconocer un hábito.`;
    }
    if (metrics.highMinutes > 0 && metrics.unprotectedMinutes > 0) {
      return `${periodLead} hubo exposición alta sin protección activa registrada. Procura buscar sombra y registrar tu protector cuando lo uses.`;
    }
    if (applicationCount === 0 && metrics.highMinutes > 0) {
      return `${periodLead} los niveles aumentaron y no registraste protector. Considera reducir el tiempo bajo el sol directo.`;
    }
    if (metrics.protectedMinutes >= metrics.unprotectedMinutes) {
      return `${periodLead} la mayor parte del tiempo observado coincidió con protección registrada. Mantén el hábito y reaplica a tu consideración.`;
    }
    return `${periodLead} alterna la exposición con sombra y registra el protector para comprender mejor tus hábitos de cuidado.`;
  }

  private findPredominantLevel(
    samples: readonly HistorySample[],
    minutesByLevel: ReadonlyMap<UvLevel, number>,
  ): UvLevel | null {
    const durationEntries = [...minutesByLevel.entries()];
    if (durationEntries.length > 0) {
      return durationEntries.reduce((current, entry) =>
        entry[1] > current[1] ? entry : current,
      )[0];
    }
    if (samples.length === 0) return null;

    const counts = new Map<UvLevel, number>();
    for (const sample of samples) {
      counts.set(sample.level, (counts.get(sample.level) ?? 0) + 1);
    }
    return [...counts.entries()].reduce((current, entry) =>
      entry[1] > current[1] ? entry : current,
    )[0];
  }

  private isProtectedAt(
    measuredAt: Date,
    applications: readonly SunscreenApplication[],
  ): boolean {
    return applications.some((application) =>
      application.appliedAt <= measuredAt && application.nextReminderAt > measuredAt,
    );
  }

  private isHighExposure(level: UvLevel): boolean {
    return [UvLevel.High, UvLevel.VeryHigh, UvLevel.Extreme].includes(level);
  }

  private levelForValue(value: number): UvLevel {
    if (value >= 11) return UvLevel.Extreme;
    if (value >= 8) return UvLevel.VeryHigh;
    if (value >= 6) return UvLevel.High;
    if (value >= 3) return UvLevel.Moderate;
    return UvLevel.Low;
  }

  private createPeriodTitle(
    period: HistoryPeriod,
    selectedDate: Date,
    readings: readonly UvReading[],
  ): string {
    if (period === 'day') {
      const prefix = this.toDateKey(selectedDate) === this.todayKey() ? 'Hoy, ' : '';
      return `${prefix}${this.formatLongDate(selectedDate)}`;
    }
    if (period === 'week') {
      const first = new Date(selectedDate);
      first.setDate(first.getDate() - 6);
      return `${this.formatLongDate(first)} al ${this.formatLongDate(selectedDate)}`;
    }
    const anchor = readings[readings.length - 1]?.measuredAt ?? selectedDate;
    return new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' })
      .format(anchor)
      .replace(/^./, (letter) => letter.toUpperCase());
  }

  private parseDateKey(dateKey: string): Date {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day, 12);
  }

  private toDateKey(date: Date): string {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
  }

  private todayKey(): string {
    return this.toDateKey(new Date());
  }

  private formatTime(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  }

  private formatWeekday(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', { weekday: 'short' })
      .format(date)
      .replace('.', '')
      .replace(/^./, (letter) => letter.toUpperCase());
  }

  private formatLongDate(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long' })
      .format(date);
  }

  private round(value: number): number {
    return Math.round(value * 10) / 10;
  }

  private roundMinutes(value: number): number {
    return Math.round(value);
  }
}
