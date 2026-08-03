import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { RegisterSunscreenSheetComponent } from './register-sunscreen-sheet.component';

describe('RegisterSunscreenSheetComponent', () => {
  let component: RegisterSunscreenSheetComponent;
  let fixture: ComponentFixture<RegisterSunscreenSheetComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RegisterSunscreenSheetComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterSunscreenSheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
