import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, Input, OnChanges, inject } from '@angular/core';

import {
  HistoryChartKind,
  HistoryChartPoint,
  HistoryPeriodData,
} from '../../../core/models/history';
import { UvLevel } from '../../../core/models/uv-level';

@Component({
  selector: 'app-history-chart',
  templateUrl: './history-chart.component.html',
  styleUrls: ['./history-chart.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class HistoryChartComponent implements OnChanges {
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  @Input({ required: true }) data!: HistoryPeriodData;
  @Input({ required: true }) chartKind!: HistoryChartKind;

  selectedPoint: HistoryChartPoint | undefined;

  get chartPolyline(): string {
    return this.data.chartPoints
      .map((point) => `${this.getPointX(point)},${this.getPointY(point)}`)
      .join(' ');
  }

  get chartArea(): string {
    return `20,154 ${this.chartPolyline} 320,154`;
  }

  get visibleChartPoints(): readonly HistoryChartPoint[] {
    const points = this.data.chartPoints;
    const maximumMarkers = 12;
    if (points.length <= maximumMarkers) return points;

    const selectedIndexes = new Set<number>();
    for (let index = 0; index < maximumMarkers; index += 1) {
      selectedIndexes.add(Math.round((index / (maximumMarkers - 1)) * (points.length - 1)));
    }
    return Array.from(selectedIndexes).map((index) => points[index]);
  }

  ngOnChanges(): void {
    this.selectedPoint = undefined;
  }

  selectPoint(point: HistoryChartPoint, event?: Event): void {
    event?.stopPropagation();
    this.selectedPoint = point;
  }

  clearSelection(): void {
    this.selectedPoint = undefined;
  }

  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: PointerEvent): void {
    const target = event.target;
    if (
      this.selectedPoint &&
      target instanceof Node &&
      !this.elementRef.nativeElement.contains(target)
    ) {
      this.clearSelection();
    }
  }

  getPointX(point: HistoryChartPoint): number {
    return 20 + (point.position / 100) * 300;
  }

  getPointY(point: HistoryChartPoint): number {
    return 154 - (Math.min(Math.max(point.value, 0), 12) / 12) * 136;
  }

  getPointLeft(position: number): number {
    return 5.88 + (position / 100) * 88.24;
  }

  getTooltipLeft(point: HistoryChartPoint): number {
    return Math.min(Math.max(this.getPointLeft(point.position), 23), 77);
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
}
