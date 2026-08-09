import { Injectable } from '@angular/core';

import {
  HistoryAxisLabel,
  HistoryChartPoint,
  HistoryDayRecord,
  HistoryFeaturedRecord,
  HistoryHighlight,
  HistoryPeriod,
  HistoryPeriodData,
  HistorySample,
} from '../models/history';
import { SyncStatus } from '../models/sync-status';
import { UvLevel } from '../models/uv-level';

const FIRST_DATE = '2026-07-01';
const LAST_DATE = '2026-08-05';
const DAY_IN_MS = 24 * 60 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class MockHistory {
  private readonly records = this.createRecords();
  private readonly recordsByDate = new Map(
    this.records.map((record) => [record.dateKey, record]),
  );

  readonly minimumDate = FIRST_DATE;
  readonly maximumDate = LAST_DATE;
  readonly defaultDate = LAST_DATE;

  get availableDates(): readonly string[] {
    return this.records.map((record) => record.dateKey);
  }

  hasRecords(dateKey: string): boolean {
    return this.recordsByDate.has(dateKey);
  }

  getPeriod(period: HistoryPeriod, selectedDateKey: string): HistoryPeriodData {
    const selectedDate = this.parseDateKey(selectedDateKey);
    const periodRecords = this.getRecordsForPeriod(period, selectedDate);
    const samples = this.collectSamples(periodRecords);
    const chartPoints = this.createChartPoints(period, periodRecords);
    const averageUv = this.round(this.average(samples.map((sample) => sample.value)));
    const predominantLevel = samples[0]?.level ?? null;

    return {
      period,
      title: this.createPeriodTitle(period, selectedDate, periodRecords),
      hasData: samples.length > 0,
      averageUv,
      accumulatedHighExposureMinutes: 0,
      predominantLevel,
      totalExposureMinutes: 0,
      protectedMinutes: 0,
      unprotectedMinutes: 0,
      sunscreenApplicationCount: periodRecords.reduce(
        (sum, record) => sum + record.sunscreenApplications,
        0,
      ),
      highestExposureWindow: null,
      horizontalAxisTitle: period === 'day' ? 'Hora del día' : 'Día',
      chartPoints,
      axisLabels: this.createAxisLabels(period, periodRecords),
      exposureBars: [
        { id: 'low', label: 'Bajo', minutes: 0, percentage: 0 },
        { id: 'moderate', label: 'Moderado', minutes: 0, percentage: 0 },
        { id: 'high', label: 'Alto', minutes: 0, percentage: 0 },
        { id: 'very-high', label: 'Muy alto', minutes: 0, percentage: 0 },
      ],
      peakMoments: [...samples]
        .sort((left, right) => right.value - left.value)
        .slice(0, 5)
        .map((sample) => ({
          id: `peak-${sample.id}`,
          measuredAt: sample.measuredAt,
          level: sample.level,
          value: sample.value,
        })),
      personalizedSuggestion: samples.length > 0
        ? 'Datos de diseño disponibles.'
        : 'Aún no hay información.',
      hasPendingData: samples.some((sample) => sample.syncStatus === SyncStatus.Pending),
    };
  }

  getLevel(value: number): UvLevel {
    if (value >= 11) return UvLevel.Extreme;
    if (value >= 8) return UvLevel.VeryHigh;
    if (value >= 6) return UvLevel.High;
    if (value >= 3) return UvLevel.Moderate;
    return UvLevel.Low;
  }

  getRecommendation(level: UvLevel): string {
    const recommendations: Readonly<Record<UvLevel, string>> = {
      [UvLevel.Low]: 'Puedes permanecer al aire libre con protección básica.',
      [UvLevel.Moderate]: 'Usa protector solar y procura permanecer en sombra durante periodos prolongados.',
      [UvLevel.High]: 'Reduce la exposición directa, usa protector solar y busca sombra.',
      [UvLevel.VeryHigh]: 'Evita permanecer bajo el sol y vuelve a aplicar protector solar.',
      [UvLevel.Extreme]: 'Busca sombra de inmediato y evita la exposición directa.',
    };

    return recommendations[level];
  }

  private createRecords(): readonly HistoryDayRecord[] {
    const start = this.parseDateKey(FIRST_DATE);
    const end = this.parseDateKey(LAST_DATE);
    const records: HistoryDayRecord[] = [];

    for (let timestamp = start.getTime(); timestamp <= end.getTime(); timestamp += DAY_IN_MS) {
      const date = new Date(timestamp);
      const dateKey = this.toDateKey(date);
      records.push({
        dateKey,
        samples: this.createSamples(date, dateKey),
        sunscreenApplications: 1 + ((date.getDate() + date.getMonth()) % 3),
      });
    }

    return records;
  }

  private createSamples(date: Date, dateKey: string): readonly HistorySample[] {
    const daySeed = date.getDate() * 7 + (date.getMonth() + 1) * 5;
    const peakValue = this.round(7.4 + (daySeed % 40) / 10);
    const peakHour = 12 + (daySeed % 3);
    const hours = [...Array.from({ length: 24 }, (_, hour) => hour), 23 + 59 / 60];

    return hours.map((hour, index) => {
      const daylightValue = peakValue * Math.exp(-Math.pow(hour - peakHour, 2) / 15.5);
      const value = this.round(hour < 6 || hour >= 21 || daylightValue < 0.15 ? 0 : daylightValue);
      const measuredAt = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        Math.floor(hour),
        index === hours.length - 1 ? 59 : 0,
      );
      const level = this.getLevel(value);

      return {
        id: `${dateKey}-${index}`,
        value,
        measuredAt,
        level,
        recommendation: this.getRecommendation(level),
        context: this.getContext(hour),
        origin: 'PERIODIC',
        timeValid: true,
        syncStatus:
          dateKey === LAST_DATE && hour >= 18
            ? SyncStatus.Pending
            : SyncStatus.Synced,
      };
    });
  }

  private getRecordsForPeriod(
    period: HistoryPeriod,
    selectedDate: Date,
  ): readonly HistoryDayRecord[] {
    if (period === 'day') {
      const record = this.recordsByDate.get(this.toDateKey(selectedDate));
      return record ? [record] : [];
    }

    if (period === 'week') {
      const start = new Date(selectedDate);
      start.setDate(start.getDate() - 6);
      return this.records.filter((record) => {
        const date = this.parseDateKey(record.dateKey);
        return date >= start && date <= selectedDate;
      });
    }

    return this.records.filter((record) => {
      const date = this.parseDateKey(record.dateKey);
      return date.getFullYear() === selectedDate.getFullYear()
        && date.getMonth() === selectedDate.getMonth()
        && date <= selectedDate;
    });
  }

  private createChartPoints(
    period: HistoryPeriod,
    records: readonly HistoryDayRecord[],
  ): readonly HistoryChartPoint[] {
    if (period === 'day') {
      const samples = records[0]?.samples ?? [];
      const peak = this.getPeakSample(samples);
      return samples
        .filter((sample, index) =>
          index % 3 === 0 || sample.id === peak.id || index === samples.length - 1,
        )
        .map((sample) => {
          const isEndOfDay = sample.id === samples[samples.length - 1]?.id;
          const minutes = sample.measuredAt.getHours() * 60 + sample.measuredAt.getMinutes();
          return this.toChartPoint(
            sample,
            isEndOfDay ? '24:00' : this.formatTime(sample.measuredAt),
            isEndOfDay ? 100 : (minutes / (24 * 60)) * 100,
          );
        });
    }

    if (period === 'week') {
      return records.map((record, index) => {
        const peak = this.getPeakSample(record.samples);
        return this.toChartPoint(
          peak,
          this.formatWeekday(peak.measuredAt),
          records.length <= 1 ? 0 : (index / (records.length - 1)) * 100,
        );
      });
    }

    const groups = this.getMonthGroups(records);
    return groups.map((group, index) => {
      const peak = this.getPeakSample(this.collectSamples(group));
      const firstDay = this.parseDateKey(group[0].dateKey).getDate();
      const lastDay = this.parseDateKey(group[group.length - 1].dateKey).getDate();
      return this.toChartPoint(
        peak,
        firstDay === lastDay ? `${firstDay}` : `${firstDay}–${lastDay}`,
        groups.length <= 1 ? 0 : (index / (groups.length - 1)) * 100,
      );
    });
  }

  private createAxisLabels(
    period: HistoryPeriod,
    records: readonly HistoryDayRecord[],
  ): readonly HistoryAxisLabel[] {
    if (period === 'day') {
      return Array.from({ length: 9 }, (_, index) => ({
        label: `${String(index * 3).padStart(2, '0')}:00`,
        position: (index / 8) * 100,
      }));
    }

    if (period === 'week') {
      return records.map((record, index) => ({
        label: this.formatWeekday(this.parseDateKey(record.dateKey)),
        position: records.length <= 1 ? 0 : (index / (records.length - 1)) * 100,
      }));
    }

    const groups = this.getMonthGroups(records);
    return groups.map((group, index) => ({
      label: `${this.parseDateKey(group[0].dateKey).getDate()}`,
      position: groups.length <= 1 ? 0 : (index / (groups.length - 1)) * 100,
    }));
  }

  private createFeaturedRecords(
    period: HistoryPeriod,
    samples: readonly HistorySample[],
  ): readonly HistoryFeaturedRecord[] {
    return [...samples]
      .sort((left, right) => right.value - left.value)
      .slice(0, 3)
      .map((sample) => ({
        ...sample,
        dateLabel: period === 'day' ? '' : this.formatShortDate(sample.measuredAt),
      }));
  }

  private createHighlights(
    period: HistoryPeriod,
    records: readonly HistoryDayRecord[],
    samples: readonly HistorySample[],
    maximumUv: number,
  ): readonly HistoryHighlight[] {
    const peak = this.getPeakSample(samples);
    const applications = records.reduce(
      (total, record) => total + record.sunscreenApplications,
      0,
    );
    const highDays = records.filter((record) =>
      record.samples.some((sample) => sample.value >= 6),
    ).length;
    const peakContext = period === 'day'
      ? `a las ${this.formatTime(peak.measuredAt)}`
      : `el ${this.formatShortDate(peak.measuredAt)} a las ${this.formatTime(peak.measuredAt)}`;

    return [
      {
        id: `${period}-peak`,
        title: period === 'day' ? 'Pico UV del día' : 'Mayor índice UV del periodo',
        description: `Índice UV ${maximumUv.toFixed(1)} registrado ${peakContext}.`,
        type: 'uv-peak',
      },
      {
        id: `${period}-sunscreen`,
        title: 'Aplicaciones de protector solar',
        description: `Se registraron ${applications} ${applications === 1 ? 'aplicación' : 'aplicaciones'} durante el periodo.`,
        type: 'sunscreen',
      },
      {
        id: `${period}-high-level`,
        title: period === 'day' ? 'Intervalo de mayor atención' : 'Días con nivel alto',
        description: period === 'day'
          ? this.createDayRiskDescription(samples)
          : `${highDays} ${highDays === 1 ? 'día presentó' : 'días presentaron'} un índice UV alto o superior.`,
        type: 'trend',
      },
    ];
  }

  private createDayRiskDescription(samples: readonly HistorySample[]): string {
    const elevated = samples.filter((sample) => sample.value >= 6);
    if (elevated.length === 0) return 'No se registraron intervalos con índice UV alto.';

    const first = elevated[0];
    const last = elevated[elevated.length - 1];
    return `El nivel UV alto se concentró entre ${this.formatTime(first.measuredAt)} y ${this.formatTime(last.measuredAt)}.`;
  }

  private toChartPoint(
    sample: HistorySample,
    label: string,
    position: number,
  ): HistoryChartPoint {
    return {
      id: `chart-${sample.id}`,
      label,
      value: sample.value,
      measuredAt: sample.measuredAt,
      level: sample.level,
      recommendation: sample.recommendation,
      position,
    };
  }

  private getChartTitle(period: HistoryPeriod): string {
    if (period === 'day') return 'Variación durante el día';
    if (period === 'week') return 'Comparación de los últimos 7 días';
    return 'Tendencia del mes';
  }

  private getChartLegend(period: HistoryPeriod): string {
    if (period === 'day') return 'Índice UV por hora';
    if (period === 'week') return 'Máximo diario';
    return 'Máximo por intervalo';
  }

  private createPeriodTitle(
    period: HistoryPeriod,
    selectedDate: Date,
    records: readonly HistoryDayRecord[],
  ): string {
    if (period === 'day') {
      const prefix = this.toDateKey(selectedDate) === LAST_DATE ? 'Hoy, ' : '';
      return `${prefix}${this.formatLongDate(selectedDate)}`;
    }

    if (period === 'week') {
      const firstDate = records.length > 0
        ? this.parseDateKey(records[0].dateKey)
        : selectedDate;
      return `${this.formatRangeDate(firstDate)} al ${this.formatLongDate(selectedDate)}`;
    }

    return new Intl.DateTimeFormat('es-MX', {
      month: 'long',
      year: 'numeric',
    }).format(selectedDate).replace(/^./, (letter) => letter.toUpperCase());
  }

  private getPeakSample(samples: readonly HistorySample[]): HistorySample {
    const peak = samples.reduce<HistorySample | undefined>(
      (current, sample) => !current || sample.value > current.value ? sample : current,
      undefined,
    );

    if (!peak) {
      throw new Error('No hay lecturas para construir el historial.');
    }

    return peak;
  }

  private getContext(hour: number): string {
    if (hour >= 10 && hour <= 16) return 'Parque · Exterior';
    if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) return 'Trayecto · Exterior';
    return 'Interior';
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

  private formatShortDate(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'short',
    }).format(date).replace('.', '');
  }

  private formatLongDate(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'long',
    }).format(date);
  }

  private formatRangeDate(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      day: 'numeric',
      month: 'long',
    }).format(date);
  }

  private average(values: readonly number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((total, value) => total + value, 0) / values.length;
  }

  private collectSamples(records: readonly HistoryDayRecord[]): HistorySample[] {
    return records.reduce<HistorySample[]>(
      (samples, record) => [...samples, ...record.samples],
      [],
    );
  }

  private maximum(values: readonly number[]): number {
    return values.length > 0 ? Math.max(...values) : 0;
  }

  private round(value: number): number {
    return Math.round(value * 10) / 10;
  }

  private chunk<T>(items: readonly T[], size: number): readonly (readonly T[])[] {
    const groups: T[][] = [];
    for (let index = 0; index < items.length; index += size) {
      groups.push(items.slice(index, index + size));
    }
    return groups;
  }

  private getMonthGroups(
    records: readonly HistoryDayRecord[],
  ): readonly (readonly HistoryDayRecord[])[] {
    return records.length <= 10
      ? records.map((record) => [record])
      : this.chunk(records, 5);
  }

  private parseDateKey(dateKey: string): Date {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day, 12);
  }

  private toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
