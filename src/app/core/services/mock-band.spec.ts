import { TestBed } from '@angular/core/testing';

import { MockBand } from './mock-band';

describe('MockBand', () => {
  let service: MockBand;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MockBand);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
