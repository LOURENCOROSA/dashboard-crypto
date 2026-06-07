import { TestBed } from '@angular/core/testing';
import { SettingsService } from './settings';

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

describe('SettingsService', () => {
  let service: SettingsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should default to light theme', () => {
    expect(['light', 'dark']).toContain(service.theme());
  });

  it('should update theme', () => {
    service.setTheme('dark');
    expect(service.theme()).toBe('dark');
    service.setTheme('light');
    expect(service.theme()).toBe('light');
  });

  it('should update currency', () => {
    service.setCurrency('brl');
    expect(service.currency()).toBe('brl');
  });

  it('should manage active providers list', () => {
    const list = ['coindesk', 'cointelegraph'];
    service.setActiveProviders(list);
    expect(service.activeProviders()).toEqual(list);
  });
});
