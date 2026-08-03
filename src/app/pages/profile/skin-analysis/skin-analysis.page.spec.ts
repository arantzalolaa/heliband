import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkinAnalysisPage } from './skin-analysis.page';

describe('SkinAnalysisPage', () => {
  let component: SkinAnalysisPage;
  let fixture: ComponentFixture<SkinAnalysisPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SkinAnalysisPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
