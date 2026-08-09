import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';
import { Router } from '@angular/router';

import { ToastController } from '@ionic/angular/standalone';

import {
  UserProfileService,
} from '../../../core/services/user-profile';
import { AuthService } from '../../../core/services/auth';
import { LocalStorage } from '../../../core/services/local-storage';
import {
  SkinAnalysisAiService,
} from '../../../core/services/skin-analysis-ai';
import { SkinAnalysisPage } from './skin-analysis.page';

describe('SkinAnalysisPage', () => {
  let component: SkinAnalysisPage;
  let fixture: ComponentFixture<SkinAnalysisPage>;
  let userProfileService: jasmine.SpyObj<UserProfileService>;

  beforeEach(async () => {
    userProfileService =
      jasmine.createSpyObj<UserProfileService>(
        'UserProfileService',
        [
          'saveSkinAnalysisResult',
          'saveSkinTypeOverride',
        ],
      );

    await TestBed.configureTestingModule({
      imports: [SkinAnalysisPage],
      providers: [
        {
          provide: Router,
          useValue: {
            navigateByUrl:
              jasmine
                .createSpy('navigateByUrl')
                .and.resolveTo(true),
          },
        },
        {
          provide: ToastController,
          useValue: {
            create: jasmine
              .createSpy('create')
              .and.resolveTo({
                present: () =>
                  Promise.resolve(),
              }),
          },
        },
        {
          provide: UserProfileService,
          useValue: userProfileService,
        },
        {
          provide: AuthService,
          useValue: {
            currentUser: { uid: 'test-user' },
          },
        },
        {
          provide: LocalStorage,
          useValue: {
            get: () => null,
            set: jasmine.createSpy('set'),
            remove: jasmine.createSpy('remove'),
          },
        },
        {
          provide: SkinAnalysisAiService,
          useValue: {
            analyze: jasmine.createSpy('analyze'),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(
      SkinAnalysisPage,
    );
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should prevent advancing without an answer', () => {
    component.startAnalysis();
    component.goToNextQuestion();

    expect(component.currentQuestionIndex).toBe(0);
    expect(component.questionError).toBeTruthy();
  });

  it('should preserve answers when navigating back', () => {
    component.startAnalysis();
    const firstQuestion = component.currentQuestion;
    const firstOption = firstQuestion.options[0];

    component.selectOption(firstOption.id);
    component.goToNextQuestion();
    component.goToPreviousQuestion();

    expect(
      component.answers[firstQuestion.id],
    ).toBe(firstOption.id);
  });

  it('should continue to camera after the questionnaire', () => {
    component.startAnalysis();

    component.questions.forEach(
      (question, index) => {
        component.selectOption(
          question.options[0].id,
        );

        if (
          index <
          component.questions.length - 1
        ) {
          component.goToNextQuestion();
        }
      },
    );

    component.goToNextQuestion();

    expect(component.flowState).toBe('camera');
    expect(
      userProfileService.saveSkinAnalysisResult,
    ).not.toHaveBeenCalled();
  });
});
