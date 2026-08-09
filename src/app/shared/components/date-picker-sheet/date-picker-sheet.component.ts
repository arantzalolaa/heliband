import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { DatetimeCustomEvent } from '@ionic/angular';
import { IonButton, IonDatetime } from '@ionic/angular/standalone';

interface HighlightedDate {
  readonly date: string;
  readonly backgroundColor: string;
  readonly textColor: string;
  readonly border: string;
}

@Component({
  selector: 'app-date-picker-sheet',
  templateUrl: './date-picker-sheet.component.html',
  styleUrls: ['./date-picker-sheet.component.scss'],
  standalone: true,
  imports: [CommonModule, IonButton, IonDatetime],
})
export class DatePickerSheetComponent implements OnChanges {
  @Input({ required: true }) selectedDate = '';
  @Input({ required: true }) minimumDate = '';
  @Input({ required: true }) maximumDate = '';
  @Input() enabledDates: readonly string[] = [];

  @Output() readonly cancelled = new EventEmitter<void>();
  @Output() readonly dateConfirmed = new EventEmitter<string>();

  pendingDate = '';

  readonly isDateEnabled = (dateIsoString: string): boolean =>
    this.enabledDates.includes(dateIsoString.slice(0, 10));

  get highlightedDates(): readonly HighlightedDate[] {
    return this.enabledDates.map((date) => ({
      date,
      backgroundColor: 'var(--heli-teal-100)',
      textColor: 'var(--heli-teal-700)',
      border: '1px solid var(--heli-teal-400)',
    }));
  }

  ngOnChanges(): void {
    this.pendingDate = this.selectedDate;
  }

  onDateChange(event: DatetimeCustomEvent): void {
    const value = event.detail.value;
    if (typeof value === 'string') {
      this.pendingDate = value.slice(0, 10);
    }
  }

  confirm(): void {
    if (this.isDateEnabled(this.pendingDate)) {
      this.dateConfirmed.emit(this.pendingDate);
    }
  }
}
