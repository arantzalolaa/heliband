import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BandPage } from './band.page';

describe('BandPage', () => {
  let component: BandPage;
  let fixture: ComponentFixture<BandPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BandPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
