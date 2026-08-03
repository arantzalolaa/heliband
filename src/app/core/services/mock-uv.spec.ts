import { TestBed } from '@angular/core/testing';

import { MockUv } from './mock-uv';

describe('MockUv', () => {
  let service: MockUv;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MockUv);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
