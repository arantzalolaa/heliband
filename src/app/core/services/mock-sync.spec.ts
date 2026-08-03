import { TestBed } from '@angular/core/testing';

import { MockSync } from './mock-sync';

describe('MockSync', () => {
  let service: MockSync;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MockSync);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
