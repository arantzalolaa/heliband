import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonContent, IonIcon, IonModal } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  bulbOutline,
  calendarOutline,
  chevronBackOutline,
  chevronForwardOutline,
  cloudUploadOutline,
  informationCircleOutline,
  shieldCheckmarkOutline,
  sunnyOutline,
  timeOutline,
} from 'ionicons/icons';

import {
  HistoryChartKind,
  HistoryPeakMoment,
  HistoryPeriod,
  HistoryPeriodData,
} from '../../../core/models/history';
import { UvLevel } from '../../../core/models/uv-level';
import { HistoryData } from '../../../core/services/history-data';
import { DatePickerSheetComponent } from '../../../shared/components/date-picker-sheet/date-picker-sheet.component';
import { HistoryChartComponent } from '../../../shared/components/history-chart/history-chart.component';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonIcon,
    IonModal,
    DatePickerSheetComponent,
    HistoryChartComponent,
  ],
})
export class HistoryPage {
  private readonly historyData = inject(HistoryData);
  private readonly destroyRef = inject(DestroyRef);

  availableDates = this.historyData.availableDates;
  minimumDate = this.historyData.minimumDate;
  maximumDate = this.historyData.maximumDate;
  selectedPeriod: HistoryPeriod = 'day';
  selectedChart: HistoryChartKind = 'uv-variation';
  selectedDate = this.historyData.defaultDate;
  data: HistoryPeriodData = this.historyData.getPeriod(
    this.selectedPeriod,
    this.selectedDate,
  );
  isCalendarOpen = false;
  isChartHelpOpen = false;

  constructor() {
    addIcons({
      bulbOutline,
      calendarOutline,
      chevronBackOutline,
      chevronForwardOutline,
      cloudUploadOutline,
      informationCircleOutline,
      shieldCheckmarkOutline,
      sunnyOutline,
      timeOutline,
    });

    this.historyData.changes$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.availableDates = this.historyData.availableDates;
        this.minimumDate = this.historyData.minimumDate;
        this.maximumDate = this.historyData.maximumDate;
        if (
          this.availableDates.length > 0 &&
          !this.historyData.hasRecords(this.selectedDate)
        ) {
          this.selectedDate = this.historyData.defaultDate;
        }
        this.refreshData();
      });
  }

  get chartTitle(): string {
    if (this.selectedChart === 'exposure-levels') return 'Nivel de exposición';
    const periodLabel: Readonly<Record<HistoryPeriod, string>> = {
      day: 'día',
      week: 'semana',
      month: 'mes',
    };
    return `Variación UV del ${periodLabel[this.selectedPeriod]}`;
  }

  get chartHelpText(): string {
    return this.selectedChart === 'uv-variation'
      ? 'Mira cómo cambió tu exposición al sol durante el periodo. Toca un punto para conocer el nivel UV de ese momento.'
      : 'Descubre cuánto tiempo permaneciste en cada nivel y en cuál se concentró la mayor parte de tu exposición.';
  }

  get periodSummaryTitle(): string {
    const titles: Readonly<Record<HistoryPeriod, string>> = {
      day: 'Resumen del día',
      week: 'Resumen de la semana',
      month: 'Resumen del mes',
    };
    return titles[this.selectedPeriod];
  }

  get suggestionTitle(): string {
    const titles: Readonly<Record<HistoryPeriod, string>> = {
      day: 'Una idea para tu próximo día',
      week: 'Una idea para tu próxima semana',
      month: 'Una idea para tu próximo mes',
    };
    return titles[this.selectedPeriod];
  }

  selectPeriod(period: HistoryPeriod): void {
    if (this.selectedPeriod === period) return;
    this.selectedPeriod = period;
    this.refreshData();
  }

  selectChart(chart: HistoryChartKind): void {
    this.selectedChart = chart;
    this.isChartHelpOpen = false;
  }

  showOtherChart(): void {
    this.selectChart(
      this.selectedChart === 'uv-variation' ? 'exposure-levels' : 'uv-variation',
    );
  }

  openCalendar(): void {
    this.isCalendarOpen = true;
  }

  closeCalendar(): void {
    this.isCalendarOpen = false;
  }

  selectDate(dateKey: string): void {
    if (!this.historyData.hasRecords(dateKey)) return;
    this.selectedDate = dateKey;
    this.closeCalendar();
    this.refreshData();
  }

  getLevelLabel(level: UvLevel | null): string {
    if (!level) return 'Aún sin datos';
    return this.historyData.getLevelLabel(level);
  }

  getLevelClass(level: UvLevel): string {
    return `uv-level--${level}`;
  }

  formatMinutes(minutes: number): string {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;
    return remaining > 0 ? `${hours} h ${remaining} min` : `${hours} h`;
  }

  formatHighestWindow(): string {
    const window = this.data.highestExposureWindow;
    if (!window) return 'Sin periodo alto';
    const start = this.formatMoment(window.start);
    const end = this.formatMoment(window.end);
    return `${start} a ${end}`;
  }

  formatPeakMoment(moment: HistoryPeakMoment): string {
    return this.formatMoment(moment.measuredAt);
  }

  sunscreenSummary(): string {
    const count = this.data.sunscreenApplicationCount;
    if (count === 0) return 'No registrado';
    return count === 1 ? '1 aplicación' : `${count} aplicaciones`;
  }

  private refreshData(): void {
    this.data = this.historyData.getPeriod(this.selectedPeriod, this.selectedDate);
  }

  private formatMoment(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      day: this.selectedPeriod === 'day' ? undefined : 'numeric',
      month: this.selectedPeriod === 'day' ? undefined : 'short',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  }
}
