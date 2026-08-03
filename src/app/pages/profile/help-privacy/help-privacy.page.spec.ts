import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpPrivacyPage } from './help-privacy.page';

describe('HelpPrivacyPage', () => {
  let component: HelpPrivacyPage;
  let fixture: ComponentFixture<HelpPrivacyPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(HelpPrivacyPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
