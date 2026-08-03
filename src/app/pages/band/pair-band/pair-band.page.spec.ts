import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PairBandPage } from './pair-band.page';

describe('PairBandPage', () => {
  let component: PairBandPage;
  let fixture: ComponentFixture<PairBandPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PairBandPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
