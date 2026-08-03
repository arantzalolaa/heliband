import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExposureDetailPage } from './exposure-detail.page';

describe('ExposureDetailPage', () => {
  let component: ExposureDetailPage;
  let fixture: ComponentFixture<ExposureDetailPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ExposureDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
