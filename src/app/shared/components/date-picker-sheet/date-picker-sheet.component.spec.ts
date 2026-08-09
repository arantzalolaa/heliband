import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatePickerSheetComponent } from './date-picker-sheet.component';

describe('DatePickerSheetComponent', () => {
  let component: DatePickerSheetComponent;
  let fixture: ComponentFixture<DatePickerSheetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DatePickerSheetComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DatePickerSheetComponent);
    component = fixture.componentInstance;
    component.selectedDate = '2026-08-05';
    component.minimumDate = '2026-07-01';
    component.maximumDate = '2026-08-05';
    component.enabledDates = ['2026-08-04', '2026-08-05'];
    component.ngOnChanges();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should only confirm a date with records', () => {
    spyOn(component.dateConfirmed, 'emit');
    component.pendingDate = '2026-08-05';

    component.confirm();

    expect(component.dateConfirmed.emit).toHaveBeenCalledWith('2026-08-05');
  });
});
