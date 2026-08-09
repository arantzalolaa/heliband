import { TestBed } from '@angular/core/testing';
import { firstValueFrom, take, toArray } from 'rxjs';

import { SimulatedHeliBandDataSource } from './simulated-heliband-data-source';

describe('SimulatedHeliBandDataSource', () => {
  let service: SimulatedHeliBandDataSource;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SimulatedHeliBandDataSource);
  });

  it('uses the same status and reading stream as the production source', async () => {
    const payloadsPromise = firstValueFrom(service.data$.pipe(take(3), toArray()));

    await service.connectReady();

    const payloads = await payloadsPromise;
    expect(service.isReady).toBeTrue();
    expect(payloads.map((payload) => payload.type)).toEqual([
      'status',
      'battery',
      'uv',
    ]);
  });
});
