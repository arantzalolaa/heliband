import { TestBed } from '@angular/core/testing';

import { Sunscreen } from './sunscreen';

describe('Sunscreen', () => {
  let service: Sunscreen;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Sunscreen);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
