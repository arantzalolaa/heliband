import { TestBed } from '@angular/core/testing';

import { SkinAnalysisAnswers } from '../models/skin-profile';
import { SkinAnalysisService } from './skin-analysis';

describe('SkinAnalysisService', () => {
  let service: SkinAnalysisService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(
      SkinAnalysisService,
    );
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose five proposed questions', () => {
    expect(service.questions.length).toBe(5);
  });

  it('should detect an incomplete questionnaire', () => {
    expect(service.isComplete({})).toBeFalse();
  });

  it('should detect a complete questionnaire', () => {
    const answers = service.questions.reduce(
      (result, question) => ({
        ...result,
        [question.id]: question.options[0].id,
      }),
      {} as SkinAnalysisAnswers,
    );

    expect(service.isComplete(answers)).toBeTrue();
  });
});
