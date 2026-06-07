import { TestBed } from '@angular/core/testing';
import { MarketDataService } from './market-data';
import { provideHttpClient } from '@angular/common/http';

// Mock global localStorage for testing environment
if (typeof global !== 'undefined') {
  const store: Record<string, string> = {};
  const mockStorage = {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { for (const k in store) { delete store[k]; } },
    length: 0,
    key: (index: number) => null
  };
  Object.defineProperty(global, 'localStorage', { value: mockStorage, writable: true, configurable: true });
  if (typeof window !== 'undefined') {
    Object.defineProperty(window, 'localStorage', { value: mockStorage, writable: true, configurable: true });
  }
}

describe('MarketData', () => {
  let service: MarketDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()]
    });
    service = TestBed.inject(MarketDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
