import { TestBed } from '@angular/core/testing';

import { SkinAnalysis } from './skin-analysis';

describe('SkinAnalysis', () => {
  let service: SkinAnalysis;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SkinAnalysis);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
