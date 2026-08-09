import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoryPage } from './history.page';

describe('HistoryPage', () => {
  let component: HistoryPage;
  let fixture: ComponentFixture<HistoryPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistoryPage],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoryPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should switch between day, week and month summaries', () => {
    expect(component.selectedPeriod).toBe('day');

    component.selectPeriod('week');

    expect(component.selectedPeriod).toBe('week');
    expect(component.data.period).toBe('week');

    component.selectPeriod('month');

    expect(component.selectedPeriod).toBe('month');
    expect(component.data.period).toBe('month');
  });

  it('should not invent records when an unavailable date is selected', () => {
    component.selectDate('2026-07-15');

    expect(component.selectedDate).not.toBe('2026-07-15');
    expect(component.data.hasData).toBeFalse();
  });
});
