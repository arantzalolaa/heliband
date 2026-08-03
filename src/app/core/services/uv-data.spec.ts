import { TestBed } from '@angular/core/testing';

import { UvData } from './uv-data';

describe('UvData', () => {
  let service: UvData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UvData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
