import { TestBed } from '@angular/core/testing';

import { MarketDataService } from './market-data';

describe('MarketData', () => {
  let service: MarketDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MarketDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
