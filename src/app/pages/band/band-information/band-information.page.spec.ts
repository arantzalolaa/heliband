import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BandInformationPage } from './band-information.page';

describe('BandInformationPage', () => {
  let component: BandInformationPage;
  let fixture: ComponentFixture<BandInformationPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(BandInformationPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
