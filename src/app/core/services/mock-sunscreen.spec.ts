import { TestBed } from '@angular/core/testing';

import { MockSunscreen } from './mock-sunscreen';

describe('MockSunscreen', () => {
  let service: MockSunscreen;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MockSunscreen);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
